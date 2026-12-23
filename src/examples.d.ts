/** Example files are imported as text, to be shown in the lessons (see turbopack.rules in next.config.ts). */
declare module "*.py" {
  const source: string
  export default source
}

declare module "*.sh" {
  const source: string
  export default source
}
