# sid200026.github.io

Personal site — [sid200026.com](https://sid200026.com)

Astro + React + Tailwind, statically rendered. React is used purely as a
build-time templating layer; the only JavaScript in the browser is a few inline
lines for the light/dark theme toggle.

## Theme

Colors are tokens in [`src/styles/global.css`](src/styles/global.css), each
written as `light-dark(<light>, <dark>)`. The site follows the visitor's system
setting (dark when there is none), and the toggle saves an override in
`localStorage`. Use the tokens (`text-ink-muted`, `border-hairline`, …) rather
than raw hex values so both themes stay in sync.

## Editing content

All copy lives in [`src/data/profile.ts`](src/data/profile.ts), typed by
[`src/data/types.ts`](src/data/types.ts). Adding a role or publication means
adding an object there — no component changes required.

Role summaries support inline links via ordered `{link}` placeholders:

```ts
{
  title: "Research Scientist 2",
  period: "Jul 2025 —",
  current: true,
  summary: "GitHub Copilot — {link} and {link}.",
  summaryLinks: [
    { text: "Copilot Fusion", href: "https://..." },
    { text: "auto-mode model routing", href: "https://..." },
  ],
}
```

Setting `current: true` marks the role with a green tick in the timeline.

## Short links

`sid200026.com/github`, `/linkedin`, `/x`, `/fai`, `/hydra` and `/blog` forward to the
matching profile, project or [blog](https://blog.sid200026.com). Add one by adding an entry to `redirects` in
[`astro.config.mjs`](astro.config.mjs); it is built as a static redirect page.

## Commands

| Command         | Action                                 |
| --------------- | -------------------------------------- |
| `npm run dev`   | Dev server at `localhost:4321`         |
| `npm run build` | Static build to `dist/`                |
| `npm run check` | TypeScript and Astro diagnostics       |

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which typechecks, builds, and publishes to GitHub Pages.
