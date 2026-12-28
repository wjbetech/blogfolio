import { NextRequest, NextResponse } from "next/server";
import { getCanonicalRedirect } from "@/lib/canonicalRedirect";

function analyticsSource() {
  if (!process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) return "";
  const url = URL.parse(process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC ?? "https://plausible.io");
  return url?.protocol === "https:" ? ` ${url.origin}` : "";
}

/** Generate and enforce a fresh script nonce on every page response. */
export function proxy(request: NextRequest) {
  const canonical = getCanonicalRedirect(
    request.headers.get("host"),
    request.headers.get("x-forwarded-proto"),
    request.nextUrl.pathname,
    request.nextUrl.search
  );
  if (canonical) return NextResponse.redirect(canonical, 308);

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const analytics = analyticsSource();

  const cspHeader = [
    "default-src 'self'",
    "worker-src 'self'",
    // Host sources are ignored under 'strict-dynamic'; Plausible loads via
    // Next's own nonce'd loader. Listed for documentation and future flexibility.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}${analytics}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://images.unsplash.com https://search.pstatic.net",
    "font-src 'self'",
    `connect-src 'self'${analytics}`,
    "object-src 'none'",
    "base-uri 'none'",
    "script-src-attr 'none'",
    "frame-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders
    }
  });

  response.headers.set("Content-Security-Policy", cspHeader);
  if (process.env.DEPLOYMENT_ENV === "staging") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

// Apply the same page policy and canonical redirects to prefetch requests.
export const config = {
  matcher: ["/((?!api/|_next/static/|_next/image|favicon.ico).*)"]
};
