# Markdown negotiation at the edge

GitHub Pages serves files as they are: it can't send a different body for
`Accept: text/markdown`, add `Vary: Accept`, or return a Markdown 404. The build
already writes every page's Markdown version (`/index.md`, `/research.md`,
`/about.md`, …) and `/404.md`. [`worker.ts`](worker.ts) is a Cloudflare Worker
that sits in front of GitHub Pages and picks between them per request:

| Request                                         | Response                                              |
| ----------------------------------------------- | ----------------------------------------------------- |
| page, `Accept: text/html` / browser / `*/*`     | origin HTML, `Vary: Accept`, `Link: <….md>; rel="alternate"` |
| page, `Accept: text/markdown`                   | the page's `.md`, `200`, `text/markdown; charset=utf-8`, `Vary: Accept` |
| unknown path, `Accept: text/markdown`           | `/404.md`, `404`, `text/markdown; charset=utf-8`      |
| unknown path, otherwise                         | origin HTML 404, `Vary: Accept`                       |
| page, `Accept: application/json` (nothing fits) | `406`                                                 |
| assets, `.md`, `llms.txt`, non-GET/HEAD         | passed through (`.md` gets its charset fixed)         |

The choice follows q-values and picks the most specific matching range (RFC 9110
§12.5.1). On a tie Markdown wins only when the client names `text/markdown`
itself, so browsers and `curl` keep getting HTML. The logic is in
[`src/lib/negotiate.ts`](../src/lib/negotiate.ts) and is covered by
`test/negotiate.test.ts` and `test/worker.test.ts`.

## Deploy

Needs the `sid200026.com` zone on Cloudflare (the DNS records proxied, orange
cloud) with GitHub Pages as the origin and SSL/TLS mode **Full**.

```sh
npx wrangler login
npx wrangler deploy --config edge/wrangler.toml
```

Then check:

```sh
curl -sS -i -H 'Accept: text/markdown' https://sid200026.com/                 # 200, text/markdown, Vary: Accept
curl -sS -i -H 'Accept: text/html' https://sid200026.com/                     # 200, text/html, Vary: Accept
curl -sS -i -H 'Accept: text/markdown' https://sid200026.com/does-not-exist   # 404, text/markdown
```

Other hosts work too: `handle(request, origin)` only needs a function that
fetches from the static files, so it ports to Netlify Edge Functions or Vercel
Middleware in a few lines.

## Using it for the blog

The worker reads from whichever host it runs on, so it can also serve
blog.sid200026.com once that site's build writes, for each page at `/<path>`,
a `/<path>.md` (and `/index.md` for the home page), plus a `/404.md`. Then
uncomment the blog route in `wrangler.toml` and redeploy.
