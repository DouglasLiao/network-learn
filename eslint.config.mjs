import stylistic from "@stylistic/eslint-plugin"
import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { "@stylistic": stylistic },
    rules: {
      // No semicolons, except where a line would otherwise join the previous one.
      "@stylistic/semi": ["error", "never"],
      "@stylistic/member-delimiter-style": [
        "error",
        { multiline: { delimiter: "none" }, singleline: { delimiter: "comma", requireLast: false } },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
])

export default eslintConfig
