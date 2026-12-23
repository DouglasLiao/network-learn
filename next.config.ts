import type { NextConfig } from "next"

/** Milliseconds. */
const pollInterval = Number(process.env.WATCHPACK_POLLING ?? 0)

const nextConfig: NextConfig = {
  // The Docker runtime image needs the standalone server; Vercel does its own packaging.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  // Set by compose.yaml: folders mounted from Windows or macOS send no change events, so the dev server checks them.
  watchOptions: pollInterval > 0 ? { pollIntervalMs: pollInterval } : undefined,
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
