// Build time only: collects everything the 404 page can suggest.
// Don't import this from browser code; the glob below would pull every page in.
import { pageHints, shortLinks, subdomains, type RouteHint } from "@/data/routes";
import type { Destination } from "@/lib/router";

// Only the file names are used; the pages themselves are never loaded.
const pageFiles = Object.keys(
  import.meta.glob(["/src/pages/**/*.{astro,md,mdx}", "!/src/pages/404.astro"]),
);

/** The URL path a page file is served at, or null if it isn't a destination. */
function pagePath(file: string): string | null {
  const route = file.replace(/^\/src\/pages/, "").replace(/\.(astro|mdx?)$/, "");
  // Astro skips _-prefixed files; dynamic routes and error pages have no single URL.
  if (/\/_|\[|^\/(404|500)$/.test(route)) return null;
  return route.replace(/\/index$/, "") || "/";
}

const unique = (words: string[]) => [...new Set(words.map((word) => word.toLowerCase()))];

/**
 * Pages, subdomains and short links, merged by where they lead: /writing adds
 * its words to /research, and /blog to blog.sid200026.com, rather than
 * showing up as separate suggestions.
 */
export function siteDestinations(site: URL): Destination[] {
  const pages = pageFiles.map(pagePath).filter((path): path is string => path !== null);
  for (const path of Object.keys(pageHints)) {
    if (!pages.includes(path)) throw new Error(`pageHints: no page at "${path}" in src/pages`);
  }

  const byUrl = new Map<string, Destination>();
  const resolve = (href: string) => new URL(href, site).href;
  const add = (href: string, label: string, word: string, hint: RouteHint = {}) => {
    byUrl.set(resolve(href), {
      href,
      label,
      note: hint.note,
      keys: unique([word, ...(hint.aliases ?? [])]),
    });
  };

  for (const path of pages) add(path, path, path === "/" ? "home" : path.slice(1), pageHints[path]);

  for (const { name, ...hint } of subdomains) {
    // One label only: blog.sid200026.com, never a.blog.sid200026.com.
    if (!/^[a-z0-9-]+$/.test(name)) {
      throw new Error(`subdomains: "${name}" must be a single label, like "blog"`);
    }
    const host = `${name}.${site.hostname}`;
    add(`https://${host}`, host, name, hint);
  }

  for (const { path, to, ...hint } of shortLinks) {
    const target = byUrl.get(resolve(to));
    if (target) {
      target.keys = unique([...target.keys, path.slice(1), ...(hint.aliases ?? [])]);
    } else {
      add(to, path, path.slice(1), hint);
    }
  }

  return [...byUrl.values()];
}
