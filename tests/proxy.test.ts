/**
 * @jest-environment node
 */
import { config, proxy } from "@/proxy";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";

function makeRequest(url = "https://wjbeast.com/"): NextRequest {
  return new NextRequest(url);
}

describe("proxy", () => {
  it("limits analytics to the configured HTTPS origin when enabled", () => {
    const env = jest.replaceProperty(process, "env", { ...process.env, NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "example.com" });
    try {
      const policy = () => proxy(makeRequest()).headers.get("Content-Security-Policy");
      delete process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC;
      expect(policy()).toContain("connect-src 'self' https://plausible.io;");
      process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC = "https://analytics.example.com/js/script.js";
      expect(policy()).toContain("connect-src 'self' https://analytics.example.com;");
      expect(policy()).not.toContain("plausible.io");
      delete process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
      expect(policy()).toContain("connect-src 'self';");
    } finally {
      env.restore();
    }
  });

  it("covers prefetched pages while leaving API responses to their own policy", () => {
    const headers = { purpose: "prefetch", "next-router-prefetch": "1" };
    expect(unstable_doesMiddlewareMatch({ config, headers, url: "/projects" })).toBe(true);
    expect(unstable_doesMiddlewareMatch({ config, headers, url: "/api/contact" })).toBe(false);
  });
  it("prevents staging pages from being indexed", () => {
    process.env.DEPLOYMENT_ENV = "staging";
    try {
      expect(proxy(makeRequest()).headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    } finally {
      delete process.env.DEPLOYMENT_ENV;
    }
  });

  it("ships the strict policy as enforced on the response", () => {
    const response = proxy(makeRequest());

    const policy = response.headers.get("Content-Security-Policy");
    expect(policy).toBeTruthy();
    expect(response.headers.get("Content-Security-Policy-Report-Only")).toBeNull();

    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("'strict-dynamic'");
    expect(policy).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("script-src-attr 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).not.toMatch(/script-src [^;]*'unsafe-(inline|eval)'/);
  });

  it("generates a fresh nonce per request", () => {
    const first = proxy(makeRequest()).headers.get("Content-Security-Policy") ?? "";
    const second = proxy(makeRequest()).headers.get("Content-Security-Policy") ?? "";

    const nonceOf = (policy: string) => policy.match(/'nonce-([^']+)'/)?.[1];
    expect(nonceOf(first)).toBeTruthy();
    expect(nonceOf(first)).not.toBe(nonceOf(second));
  });

  it("allows unsafe-eval in development only", () => {
    const env = process.env as { NODE_ENV?: string };
    const previous = env.NODE_ENV;
    env.NODE_ENV = "development";

    try {
      const devPolicy = proxy(makeRequest()).headers.get("Content-Security-Policy") ?? "";
      expect(devPolicy).toContain("'unsafe-eval'");
    } finally {
      if (previous === undefined) delete env.NODE_ENV;
      else env.NODE_ENV = previous;
    }
  });
});
