/**
 * @jest-environment node
 */
import type { NextRequest } from "next/server";

const mockSend = jest.fn();

jest.mock("resend", () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: mockSend }
  }))
}));

import { POST } from "@/app/api/contact/route";
import { resetRateLimits } from "@/lib/rateLimit";

function makeRequest(body: unknown, ip = "203.0.113.10"): NextRequest {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "cf-connecting-ip": ip
    },
    body: JSON.stringify(body)
  }) as unknown as NextRequest;
}

describe("contact API route", () => {
  beforeEach(() => {
    resetRateLimits();
    mockSend.mockReset();
    delete process.env.DEPLOYMENT_ENV;
    process.env.CONTACT_TO_EMAIL = "to@example.com";
    process.env.RESEND_API_KEY = "test-key";
  });

  it("does not send contact mail from staging", async () => {
    process.env.DEPLOYMENT_ENV = "staging";
    try {
      const response = await POST(makeRequest({ name: "Will", email: "will@example.com", message: "Hello" }));

      expect(response.status).toBe(503);
      expect(mockSend).not.toHaveBeenCalled();
    } finally {
      delete process.env.DEPLOYMENT_ENV;
    }
  });

  it("sends a valid submission", async () => {
    mockSend.mockResolvedValue({ data: { id: "email-1" }, error: null });

    const request = makeRequest({ name: " Will ", email: " will@example.com ", message: "Hello\n<test>" });
    request.headers.set("origin", "http://localhost");
    request.headers.set("sec-fetch-site", "same-origin");
    request.headers.set("content-type", "application/json; charset=utf-8");
    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual({ success: true });
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend.mock.calls[0][0].replyTo).toBe("will@example.com");
    expect(mockSend.mock.calls[0][0].subject).toBe("New message from Will via BlogFolio");
    expect(mockSend.mock.calls[0][0].html).toContain("Hello<br/>&lt;test&gt;");
  });

  it.each([
    ["origin", "https://other.example", 403],
    ["origin", "null", 403],
    ["sec-fetch-site", "cross-site", 403],
    ["content-type", "text/plain", 415],
    ["content-length", "8193", 413]
  ] as const)("rejects %s = %s before reading the body", async (key, value, status) => {
    const request = makeRequest({ name: "Will", email: "will@example.com", message: "Hello" });
    request.headers.set(key, value);
    expect((await POST(request)).status).toBe(status);
    expect(request.bodyUsed).toBe(false);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it.each([
    { name: "Will\r\nAnother line" },
    { email: "will@example.com\n" },
    { email: "will@example.com,other@example.com" }
  ])("rejects invalid mail header fields", async fields => {
    const request = makeRequest({ name: "Will", email: "will@example.com", message: "Hi", ...fields });
    expect((await POST(request)).status).toBe(400);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("rejects malformed email addresses", async () => {
    const response = await POST(makeRequest({ name: "Will", email: "not-an-email", message: "Hello" }));

    expect(response.status).toBe(400);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("rejects oversized names", async () => {
    const response = await POST(
      makeRequest({ name: "a".repeat(101), email: "will@example.com", message: "Hello" })
    );

    expect(response.status).toBe(400);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("accepts honeypot submissions silently without sending", async () => {
    const response = await POST(
      makeRequest({ name: "Bot", email: "bot@example.com", message: "Spam", website: "http://spam.example" })
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("rate limits repeated submissions from one IP", async () => {
    mockSend.mockResolvedValue({ data: { id: "email" }, error: null });

    for (let i = 0; i < 5; i += 1) {
      const response = await POST(
        makeRequest({ name: "Will", email: "will@example.com", message: "Hello" }, "198.51.100.7")
      );
      expect(response.status).toBe(200);
    }

    const blocked = await POST(
      makeRequest({ name: "Will", email: "will@example.com", message: "Hello" }, "198.51.100.7")
    );
    expect(blocked.status).toBe(429);
    expect(mockSend).toHaveBeenCalledTimes(5);
  });
  it("rejects oversized JSON before sending email", async () => {
    const response = await POST(makeRequest({ name: "Will", email: "will@example.com", message: "x".repeat(9000) }));
    expect(response.status).toBe(413);
    expect(mockSend).not.toHaveBeenCalled();
  });
  it("does not trust a rotating forwarded header", async () => {
    for (let n = 0; n < 5; n++) {
      const request = makeRequest({ website: "bot" });
      request.headers.set("x-forwarded-for", `192.0.2.${n}`);
      expect((await POST(request)).status).toBe(200);
    }
    expect((await POST(makeRequest({ website: "bot" }))).status).toBe(429);
  });

});
