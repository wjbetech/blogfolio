import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Required for Docker standalone build (copies only necessary files into .next/standalone)
  output: "standalone",
  poweredByHeader: false,
  // Keep the webpack release build from bundling unrelated page styles
  // together. Development uses Turbopack's default chunking strategy.
  experimental: process.env.NODE_ENV === "production" ? { cssChunking: false } : {},
  async redirects() {
    return [{ source: "/blog/:path*", destination: "/writing/:path*", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" },
          { key: "X-Robots-Tag", value: "noindex, nosnippet" },
          { key: "Cache-Control", value: "no-store" }
        ]
      }
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      },
      {
        protocol: "https",
        hostname: "search.pstatic.net"
      }
    ]
  }
};

export default nextConfig;
