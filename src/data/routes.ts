// Every place a visitor can be sent: pages, short links and subdomains.
// The 404 page suggests from all of them, and astro.config.mjs builds the short
// links from here, so this file must not import anything.
//
// - Pages in src/pages are found automatically. `pageHints` only adds a note
//   and extra words for the 404 page to match a mistyped path against.
// - `shortLinks` become redirects: sid200026.com/<path> forwards to `to`.
// - `subdomains` are other sites at <name>.sid200026.com. The 404 page links
//   to their home page only.

export interface RouteHint {
  /** Shown next to the route on the 404 page. */
  note?: string;
  /** Other words a mistyped path might mean, e.g. "papers" for /research. Lowercase. */
  aliases?: string[];
}

export interface ShortLink extends RouteHint {
  path: `/${string}`;
  /** An absolute URL, or a path on this site. */
  to: string;
}

export interface Subdomain extends RouteHint {
  /** The first label only: "blog" for blog.sid200026.com. */
  name: string;
}

export const pageHints: Record<string, RouteHint> = {
  "/": { note: "home", aliases: ["home", "index", "cv", "resume", "me"] },
  "/research": { note: "papers & posts", aliases: ["papers", "paper", "publications", "pubs"] },
  "/projects": { note: "side projects", aliases: ["project", "portfolio", "apps", "side"] },
  "/about": { note: "about me", aliases: ["bio", "whoami"] },
  "/contact": { note: "email & socials", aliases: ["email", "mail", "reach", "hire"] },
  "/privacy": { note: "privacy policy", aliases: ["policy", "cookies", "gdpr", "data"] },
};

export const shortLinks: ShortLink[] = [
  { path: "/github", to: "https://github.com/Sid200026", note: "GitHub", aliases: ["gh", "code", "repos"] },
  { path: "/linkedin", to: "https://www.linkedin.com/in/sid200026", note: "LinkedIn", aliases: ["li"] },
  { path: "/x", to: "https://x.com/Sid200026", note: "X", aliases: ["twitter"] },
  {
    path: "/fai",
    to: "https://faibench.com",
    note: "F-AI racing benchmark",
    aliases: ["f-ai", "f1", "benchmark", "racing"],
  },
  {
    path: "/hydra",
    to: "https://aclanthology.org/2026.emnlp-industry.82/",
    note: "HyDRA · EMNLP 2026",
    aliases: ["hydrafusion", "fusion", "routing", "emnlp"],
  },
  { path: "/writing", to: "/research" },
  { path: "/blog", to: "https://blog.sid200026.com" },
];

export const subdomains: Subdomain[] = [
  { name: "blog", note: "the blog", aliases: ["posts", "articles", "notes"] },
  { name: "doomscroll", note: "Feedforward", aliases: ["feedforward", "feed", "scroll"] },
];
