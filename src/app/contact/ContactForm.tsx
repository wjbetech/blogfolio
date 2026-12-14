"use client";

import { useState, FormEvent } from "react";
import { IconCheck, IconSend, IconX } from "@tabler/icons-react";

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "", website: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const remainingMessageCharacters = 500 - formData.message.length;
  const isValid = {
    name: formData.name.trim().length > 0,
    email: emailRegex.test(formData.email),
    message: formData.message.trim().length > 0
  };
  const emailHasError = emailTouched && formData.email.length > 0 && !isValid.email;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      let data: { error?: string } = {};
      try {
        data = await response.json();
      } catch {
        // non-JSON response from server
      }

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setStatus("success");
      setFormData({ name: "", email: "", message: "", website: "" });
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Failed to send message");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-lg bg-bg-200 border border-accent-100/20 p-8 text-center space-y-4">
        <h2 className="text-2xl font-semibold font-serif text-headline">Message Sent!</h2>
        <p className="text-paragraph">Thanks for reaching out. I&apos;ll get back to you as soon as I can.</p>
        <button
          onClick={() => setStatus("idle")}
          className="bg-button text-buttonText font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity cursor-pointer">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 mt-6">
      {/* Honeypot: hidden from humans, filled by bots. The API silently
          accepts these without sending email. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          type="text"
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website}
          onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
        />
      </div>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-headline mb-2">
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="w-full px-4 py-3 bg-bg-100 border border-paragraph/20 rounded-lg text-paragraph focus:outline-none focus:border-link focus:ring-2 focus:ring-link/30"
          placeholder="Your name"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-headline mb-2">
          Email
        </label>
        <p className="mb-2 text-sm text-paragraph/75">Your address is included with your message so I can reply.</p>
        <div className="relative">
          <input
            type="email"
            id="email"
            name="email"
            required
            aria-invalid={emailHasError}
            aria-describedby={emailHasError ? "email-error" : undefined}
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            onFocus={() => setEmailTouched(false)}
            onBlur={() => setEmailTouched(true)}
            className="peer w-full pl-4 pr-10 py-3 bg-bg-100 border border-paragraph/20 rounded-lg text-paragraph focus:outline-none focus:border-link focus:ring-2 focus:ring-link/30"
            placeholder="your@email.com"
          />
          {emailTouched &&
            formData.email.length > 0 &&
            (isValid.email ? (
              <IconCheck
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-100"
                stroke={2.5}
                aria-hidden="true"
              />
            ) : (
              <IconX
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400"
                stroke={2.5}
                aria-hidden="true"
              />
            ))}
        </div>
        {emailHasError && (
          <p id="email-error" className="mt-2 text-sm text-red-500">
            Enter an email address in the format name@example.com.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-headline mb-2">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          maxLength={500}
          value={formData.message}
          onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
          className="w-full px-4 py-3 bg-bg-100 border border-paragraph/20 rounded-lg text-paragraph focus:outline-none focus:border-link focus:ring-2 focus:ring-link/30 resize-none"
          placeholder="Hey! I wanted to know more about..."
        />
        <div className="mt-1.5 flex min-h-4 items-center justify-between gap-4 text-xs">
          <p className="text-paragraph/70">A short note is fine (up to 500 characters).</p>
          {remainingMessageCharacters <= 50 && (
            <p
              className={`shrink-0 text-right tabular-nums ${remainingMessageCharacters <= 20 ? "font-medium text-accent-200" : "text-paragraph/70"}`}>
              {remainingMessageCharacters} characters left
            </p>
          )}
        </div>
      </div>

      {status === "error" && (
        <div className="rounded-lg bg-bg-200 border border-red-500/30 p-4 text-red-400 text-sm">{errorMessage}</div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="group w-full bg-button text-buttonText font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2.5">
        {status === "loading" ? (
          <>
            <IconSend className="w-4 h-4 animate-pulse" stroke={2} />
            Sending...
          </>
        ) : (
          <>
            Send Message
            <IconSend
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
              stroke={2}
            />
          </>
        )}
      </button>
    </form>
  );
}
