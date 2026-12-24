import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.ts"],
    // Some tests simulate a lot or read every source, which is slow on a busy machine or a folder mounted from Windows.
    testTimeout: 30_000,
  },
})
