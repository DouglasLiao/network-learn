import type { NextConfig } from "next"

/** Milliseconds. */
const pollInterval = Number(process.env.WATCHPACK_POLLING ?? 0)

const isDev = process.env.NODE_ENV === "development"

/**
 * SECURITY: the browser only loads what this site serves, and no other site can frame it.
 * Next.js writes inline scripts into the pages. Without 'unsafe-inline' they would need a nonce, which static pages
 * cannot have. No `upgrade-insecure-requests`: the production image is also served over plain HTTP, for the tests.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // React uses eval in development only, for its error messages.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Same as frame-ancestors, for browsers that do not know it.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
]

const nextConfig: NextConfig = {
  // The Docker runtime image needs the standalone server; Vercel does its own packaging.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  // Set by compose.yaml: folders mounted from Windows or macOS send no change events, so the dev server checks them.
  watchOptions: pollInterval > 0 ? { pollIntervalMs: pollInterval } : undefined,
  // SECURITY: do not announce the framework.
  poweredByHeader: false,
  headers: () => [{ source: "/(.*)", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // The lessons show these files, so they are imported as text.
      "*.{py,sh}": { type: "text" },
    },
  },
}

export default nextConfig
