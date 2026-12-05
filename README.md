# sid200026.github.io

Personal site — [sid200026.com](https://sid200026.com)

Astro + React + Tailwind, statically rendered. React is used purely as a
build-time templating layer. The only JavaScript in the browser is a few inline
lines for the light/dark theme toggle and the 404 page's route suggestions.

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

## Pages, short links and subdomains

[`src/data/routes.ts`](src/data/routes.ts) lists every place a visitor can be
sent. The 404 page ranks all of them against a mistyped path and offers the
closest one (`/reserch` → `/research`):

- **Page:** add the file under `src/pages`; the 404 page finds it on its own.
  Optionally add a `pageHints` entry for a note and extra words to match
  (`"papers"` for `/research`).
- **Short link:** add an entry to `shortLinks`. `sid200026.com/github`, `/linkedin`,
  `/x`, `/fai`, `/hydra`, `/writing` and `/blog` are built from it as static
  redirect pages.
- **Subdomain:** add the first label to `subdomains` (`"blog"` for
  [blog.sid200026.com](https://blog.sid200026.com)). Only single-label
  subdomains are allowed, and the 404 page links to their home page.

## Pages for agents

- `/llms.txt` is built from `src/lib/markdown.ts` and says when an agent should use this site.
- Every page has a Markdown copy at `<path>.md` (`/index.md`, `/research.md`, …), also built in
  `src/lib/markdown.ts` from the same data, and linked from each page's `<head>`.
- `/about`, `/contact` and `/privacy` take their copy from [`src/data/pages.ts`](src/data/pages.ts).
- The homepage's JSON-LD (`src/lib/seo.ts`) starts with an `Organization` that has a `contactPoint`.
  Set `location` in `profile.ts` to add a `PostalAddress`.

## Commands

| Command         | Action                                 |
| --------------- | -------------------------------------- |
| `npm run dev`   | Dev server at `localhost:4321`         |
| `npm run build` | Static build to `dist/`                |
| `npm run check` | TypeScript and Astro diagnostics       |
| `npm test`      | Unit tests, then checks on `dist/`     |

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which typechecks, builds, and publishes to GitHub Pages.
