<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Architecture and code rules

Read `docs/arquitetura.md` before adding a file. ESLint and the tests enforce most of what follows.

- **Colors:** every color value lives in `src/styles/colors.css`, under a comment that says where it is used and why
  it is needed. To add one: check that no token already has the job, declare it there with the reason, add its name
  to `src/constants/colors.ts`, and tell the user which color was added and why. The DOM uses `cssColor(token)` or
  Tailwind classes; the 3D scenes use `PALETTE`. Never write hex, rgb or hsl anywhere else.
- **Constants:** plain values go to `src/constants/<theme>.ts`, with their unit when it is not obvious. What belongs
  to the layout of a 3D scene goes to its layout file. Only values derived at run time stay next to their use.
- **Hooks:** always in `src/hooks`, one per file.
- **3D:** only in `src/scenes`. Pictures go to `public/images`.
- **Protocol rules:** only in `src/engines`, without React or three.js, with tests beside them.
- **Examples shown in lessons:** real files in `src/content/<theme>/examples`, run before publishing.
- Code and comments in English, everything the reader sees in Portuguese, no semicolons.
