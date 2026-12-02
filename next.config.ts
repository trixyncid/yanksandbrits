import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { siteCsp } from "./src/lib/seo/csp";
import { legacyRedirects } from "./src/lib/seo/redirects";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return legacyRedirects;
  },
  async headers() {
    return [
      {
        // Uploaded files under /media set their own stricter headers (see src/app/media/[id]/route.ts).
        source: "/((?!admin|media/).*)",
        headers: [{ key: "Content-Security-Policy", value: siteCsp }, ...securityHeaders],
      },
      {
        source: "/admin/:path*",
        headers: [
          // The CMS's Content-Security-Policy carries a per-request nonce, so src/proxy.ts sets it.
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
          ...securityHeaders,
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
