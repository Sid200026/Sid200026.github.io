// Proactive content negotiation between HTML and Markdown (RFC 9110 §12.5.1).
// Pure and dependency-free: used by the edge worker in edge/worker.ts and by
// the tests, so it must not import anything.

export type Representation = "html" | "markdown";

/** RFC 7763 requires the charset parameter on text/markdown. */
export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";

const MEDIA_TYPES: Record<Representation, [string, string]> = {
  html: ["text", "html"],
  markdown: ["text", "markdown"],
};

interface MediaRange {
  type: string;
  subtype: string;
  /** Media-type parameters other than q, which make a range more specific. */
  params: number;
  q: number;
}

/** Parses an Accept header. Ranges with a malformed media type or q-value are dropped. */
export function parseAccept(header: string): MediaRange[] {
  const ranges: MediaRange[] = [];
  for (const part of header.split(",")) {
    const [range, ...rawParams] = part.split(";").map((piece) => piece.trim());
    const match = /^([a-z0-9!#$%&'*+.^_`|~-]+)\/([a-z0-9!#$%&'*+.^_`|~-]+)$/i.exec(range ?? "");
    if (!match) continue;
    const [, type, subtype] = match;
    if (type === "*" && subtype !== "*") continue;

    let q = 1;
    let params = 0;
    let valid = true;
    for (const param of rawParams) {
      const [name, value = ""] = param.split("=").map((piece) => piece.trim());
      if (name.toLowerCase() === "q") {
        // qvalue = ( "0" [ "." 0*3DIGIT ] ) / ( "1" [ "." 0*3("0") ] )
        if (!/^(0(\.\d{0,3})?|1(\.0{0,3})?)$/.test(value)) valid = false;
        q = Number(value);
        // Accept-extensions after q are not media-type parameters.
        break;
      }
      if (name) params++;
    }
    if (valid) ranges.push({ type: type.toLowerCase(), subtype: subtype.toLowerCase(), params, q });
  }
  return ranges;
}

/**
 * The weight the client gives a representation: the q of the most specific
 * matching range (RFC 9110 §12.5.1), 0 when none matches. `explicit` is true
 * when the match named the exact media type rather than a wildcard.
 */
function weigh(ranges: MediaRange[], representation: Representation) {
  const [type, subtype] = MEDIA_TYPES[representation];
  let best: { specificity: number; q: number; explicit: boolean } | undefined;
  for (const range of ranges) {
    let specificity: number;
    if (range.type === type && range.subtype === subtype) specificity = 3 + range.params;
    else if (range.type === type && range.subtype === "*") specificity = 2;
    else if (range.type === "*" && range.subtype === "*") specificity = 1;
    else continue;
    if (!best || specificity > best.specificity) {
      best = { specificity, q: range.q, explicit: specificity >= 3 };
    }
  }
  return best ?? { specificity: 0, q: 0, explicit: false };
}

/**
 * Which representation to send for an Accept header, or null when neither is
 * acceptable (the caller answers 406). No header, or an empty one, means HTML.
 * The higher q wins. On a tie, Markdown wins only when the client named
 * text/markdown itself, so `Accept: text/markdown, text/html` gets Markdown
 * and browsers (`text/html, …, *\/*;q=0.8`) and `*\/*` keep getting HTML.
 */
export function negotiate(accept: string | null | undefined): Representation | null {
  if (!accept || !accept.trim()) return "html";
  const ranges = parseAccept(accept);
  if (ranges.length === 0) return "html";
  const html = weigh(ranges, "html");
  const markdown = weigh(ranges, "markdown");
  if (html.q === 0 && markdown.q === 0) return null;
  if (markdown.q > html.q) return "markdown";
  if (markdown.q === html.q && markdown.explicit) return "markdown";
  return "html";
}

/** Whether the client accepts a representation at all (q > 0). */
export function accepts(accept: string | null | undefined, representation: Representation): boolean {
  if (!accept || !accept.trim()) return true;
  const ranges = parseAccept(accept);
  return ranges.length === 0 || weigh(ranges, representation).q > 0;
}

/**
 * The Markdown twin of a page path, or null for paths that aren't pages
 * (assets, feeds, .md files themselves). Follows the build output:
 * "/" → "/index.md", "/research" and "/research/" → "/research.md",
 * "/about/index.html" → "/about.md".
 */
export function markdownPath(pathname: string): string | null {
  let path = pathname.replace(/\/index\.html?$/i, "/").replace(/\.html?$/i, "");
  const last = path.slice(path.lastIndexOf("/") + 1);
  if (last.includes(".")) return null;
  path = path.replace(/\/+$/, "");
  return `${path || "/index"}.md`;
}
