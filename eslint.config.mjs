import stylistic from "@stylistic/eslint-plugin"
import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const COLOR = String.raw`/(^|[^&\w])#([\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(/i`
const COLOR_MESSAGE = "Declare the color in src/styles/colors.css, with the reason for it, and use its token."

const RENDERING = ["react", "react-dom", "next", "next/**", "three", "@react-three/**"]
const WEBGL = ["three", "@react-three/**"]

/** Forbids a folder of `src` from importing some modules. Types are free, since they vanish in the build. */
const layer = (folder, group, message) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  ignores: ["**/*.test.ts"],
  rules: {
    "@typescript-eslint/no-restricted-imports": ["error", { patterns: [{ group, message, allowTypeImports: true }] }],
  },
})
const folders = (...names) => names.map((name) => `@/${name}/**`)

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
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${COLOR}]`, message: COLOR_MESSAGE },
        { selector: `TemplateElement[value.raw=${COLOR}]`, message: COLOR_MESSAGE },
        {
          // `color` holds the name of a token almost everywhere, which CSS would ignore in silence.
          selector: 'JSXAttribute[name.name="style"] Property[shorthand=true][key.name=/color$/i]',
          message: "Turn the token into CSS with cssColor(token).",
        },
      ],
    },
  },
  // Layers, from the inside out. See docs/arquitetura.md.
  layer("constants", ["@/**", "./**", "../**", ...RENDERING], "Constants depend on nothing."),
  layer(
    "engines",
    [...RENDERING, ...folders("app", "components", "content", "hooks", "lib", "scenes")],
    "Engines are plain TypeScript: they only know constants and each other.",
  ),
  layer("lib", folders("app", "components", "hooks", "scenes"), "Utilities do not know who uses them."),
  layer("hooks", [...WEBGL, ...folders("app", "components", "scenes")], "Hooks do not know what is drawn."),
  layer("scenes", folders("app", "components", "hooks"), "Scenes get everything they draw through props."),
  layer("content", [...WEBGL, ...folders("app", "hooks", "scenes")], "Content is text and data."),
  layer("components", [...WEBGL, ...folders("app")], "3D belongs in src/scenes."),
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
