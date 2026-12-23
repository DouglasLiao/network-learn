import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Docker runtime image needs the standalone server; Vercel does its own packaging.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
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
};

export default nextConfig;
