// Ranks the site's destinations against a mistyped path, for the 404 page.
// Runs in the browser: keep it free of build-time imports.

export interface Destination {
  /** Link target: a path on this site or an absolute URL. */
  href: string;
  /** What the 404 page shows: "/research", "/github", "blog.sid200026.com". */
  label: string;
  note?: string;
  /** Lowercase words a mistyped path is compared against. */
  keys: string[];
}

export interface Suggestion extends Destination {
  /** Best similarity between the path and any key, 0 to 1. */
  score: number;
  /** Softmax of the scores across all destinations. */
  p: number;
}

/** Softmax temperature: lower gives the top guess more of the probability. */
export const TEMPERATURE = 0.2;
/** Below this score nothing counts as a close match, so nothing is suggested. */
export const CONFIDENCE_FLOOR = 0.5;

/** The path as typed: decoded, without query, hash, surrounding slashes or ".html". */
export function cleanPath(raw: string): string {
  let path = raw;
  try {
    path = decodeURIComponent(path);
  } catch {
    // Malformed escapes: keep the raw text.
  }
  return path
    .split(/[?#]/)[0]
    .replace(/^\/+|\/+$/g, "")
    .replace(/(\/index)?\.html?$/i, "");
}

/** Optimal-string-alignment distance: Levenshtein plus adjacent swaps ("gihtub"). */
function distance(a: string, b: string): number {
  a = a.slice(0, 64);
  b = b.slice(0, 64);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

const similarity = (a: string, b: string) => 1 - distance(a, b) / Math.max(a.length, b.length, 1);

function scoreKey(query: string, key: string): number {
  let score = similarity(query, key);
  // "res" or "hydra-routing" start with a key, or a key starts with them.
  const short = Math.min(query.length, key.length);
  if (short >= 3 && (query.startsWith(key) || key.startsWith(query))) {
    score = Math.max(score, 0.6 + (0.4 * short) / Math.max(query.length, key.length));
  }
  // Match each segment on its own, earlier segments slightly ahead:
  // /hydra-paper means HyDRA, not /research.
  const tokens = query.split(/[/\-_.\s]+/).filter(Boolean);
  if (tokens.length > 1) {
    tokens.forEach((token, i) => {
      score = Math.max(score, (0.85 - 0.03 * Math.min(i, 5)) * similarity(token, key));
    });
  }
  return score;
}

/** Destinations, best match first. `path` is the requested path as typed. */
export function rank(path: string, destinations: Destination[]): Suggestion[] {
  const query = cleanPath(path).toLowerCase();
  const scored = destinations.map((destination) => ({
    ...destination,
    score: query
      ? Math.max(0, ...destination.keys.map((key) => scoreKey(query, key)))
      : Number(destination.href === "/"),
    p: 0,
  }));
  const total = scored.reduce((sum, s) => sum + Math.exp(s.score / TEMPERATURE), 0);
  for (const s of scored) s.p = Math.exp(s.score / TEMPERATURE) / total;
  return scored.sort((a, b) => b.score - a.score);
}
