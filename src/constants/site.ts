export const SITE_NAME = "Redes Interativas"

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
  alt: "Redes Interativas. Um computador, roteadores, um switch, um firewall e um servidor ligados em rede, em desenho isométrico.",
}

/** localStorage entry with the missions already completed. */
export const PROGRESS_STORAGE_KEY = "redes-interativas:missoes"

/** Who signs the site, in the footer. */
export const AUTHOR = {
  name: "Douglas Liao",
  href: "https://douglasliao.vercel.app",
  links: [
    { name: "LinkedIn", href: "https://www.linkedin.com/in/douglas-liao/" },
    { name: "Código no GitHub", href: "https://github.com/DouglasLiao/network-learn" },
  ],
}
