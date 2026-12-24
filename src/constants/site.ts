/** Address used when no public one is known, as in local builds. */
export const LOCAL_SITE_URL = "http://localhost:3000"

/** Browser chrome around the page. A meta tag cannot read CSS variables, so this repeats the color `night`. */
// eslint-disable-next-line no-restricted-syntax -- The one exception; colors.test.ts keeps it equal to `night`.
export const THEME_COLOR = "#13212c"

export const ICON = { url: "/images/icon.svg", type: "image/svg+xml" }

export const SHARE_IMAGE = {
  url: "/images/share.png",
  width: 1200,
  height: 630,
}

/** localStorage entry with the missions already completed. */
export const PROGRESS_STORAGE_KEY = "redes-interativas:missoes"

/** Who signs the site, in the footer. */
export const AUTHOR = {
  name: "Douglas Liao",
  href: "https://douglasliao.vercel.app",
  linkedIn: "https://www.linkedin.com/in/douglas-liao/",
  source: "https://github.com/DouglasLiao/network-learn",
}
