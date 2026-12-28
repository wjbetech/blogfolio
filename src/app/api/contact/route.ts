import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { isRateLimited } from "@/lib/rateLimit";
import { SITE_URL } from "@/lib/metadata";
import { z } from "zod";

const emailAddress = z.email();
const MAX_BODY_BYTES = 8192;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 500;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function getClientIp(request: NextRequest): string {
  // Public ingress must be restricted to Cloudflare Tunnel.
  const ip = request.headers.get("cf-connecting-ip")?.trim();
  return ip && isIP(ip) ? `ip:${ip}` : "ip:unknown";
}

export async function POST(request: NextRequest) {
  if (process.env.DEPLOYMENT_ENV === "staging") {
    return NextResponse.json({ error: "Contact is unavailable on the staging site." }, { status: 503 });
  }

  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(process.env.NODE_ENV === "production" ? SITE_URL : request.url).origin;
  const fetchSite = request.headers.get("sec-fetch-site");
  if ((origin !== null && origin !== expectedOrigin) || (fetchSite && fetchSite !== "same-origin")) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    return NextResponse.json({ error: "Expected application/json" }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }

  if (isRateLimited(getClientIp(request), RATE_LIMIT, RATE_WINDOW_MS)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  let body: unknown;

  try {
    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ error: "Missing body" }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "Request too large" }, { status: 413 });
      }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { name, email, message, website } = body as Record<string, unknown>;

  // Honeypot: the real form never fills this hidden field. Bots do, so accept
  // silently without sending anything.
  if (isNonEmptyString(website)) {
    return NextResponse.json({ success: true });
  }

  if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(message)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (name.length > MAX_NAME_LENGTH) {
    return NextResponse.json({ error: "Name must be 100 characters or less" }, { status: 400 });
  }

  if (/\p{Cc}|\p{Zl}|\p{Zp}/u.test(name + email)) {
    return NextResponse.json({ error: "Name and email must each fit on one line" }, { status: 400 });
  }

  if (email.length > MAX_EMAIL_LENGTH || !emailAddress.safeParse(email.trim()).success) {
    return NextResponse.json({ error: "A valid email address is required" }, { status: 400 });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Message must be 500 characters or less" }, { status: 400 });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;

  if (!toEmail || !apiKey) {
    console.error("[contact] Server misconfiguration: CONTACT_TO_EMAIL or RESEND_API_KEY missing");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  if (isRateLimited("global:contact-mail", 50, RATE_WINDOW_MS)) {
    return NextResponse.json({ error: "Contact limit reached. Please try again later." }, { status: 429 });
  }
  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from: "BlogFolio Contact <onboarding@resend.dev>",
      to: [toEmail],
      replyTo: email.trim(),
      subject: `New message from ${name.trim()} via BlogFolio`,
      html: `
        <h1>New Contact Form Submission</h1>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
      `
    });

    if (error) {
      console.error("[contact] Mail provider rejected the submission");
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    console.error("[contact] Mail delivery failed");
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
