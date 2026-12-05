// Cloudflare Worker that sits in front of the GitHub Pages origin and adds
// what static hosting can't: Markdown content negotiation on page URLs and
// Markdown 404s. See edge/README.md for deployment.
//
// For every page URL (no file extension):
// - Accept prefers text/html (browsers, `*/*`, no header): the origin's page,
//   plus `Vary: Accept` and a Link header to the Markdown version.
// - Accept prefers text/markdown: the page's .md twin from the build, as
//   `text/markdown; charset=utf-8` with `Vary: Accept`.
// - Accept allows neither: 406.
// - The page doesn't exist: the origin's HTML 404, or /404.md with status 404
//   when Markdown was asked for.
// Assets and other methods pass straight through.
//
// The worker reads everything from the same host it runs on, so one copy can
// serve any static site that builds <page>.md files and a /404.md.
import {
  MARKDOWN_CONTENT_TYPE,
  accepts,
  markdownPath,
  negotiate,
} from "../src/lib/negotiate.ts";

/** Fetches a request from the origin, bypassing this worker. */
export type Origin = (request: Request) => Promise<Response>;

const NOT_FOUND_MARKDOWN = "/404.md";

/** Adds a token to a Vary header without duplicating it. */
function addVary(headers: Headers, token: string) {
  const current = (headers.get("Vary") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (current.includes("*") || current.some((value) => value.toLowerCase() === token.toLowerCase())) return;
  headers.set("Vary", [...current, token].join(", "));
}

/** A copy of `response` with new status or headers; no body for HEAD. */
function rebuild(
  request: Request,
  response: Response,
  { status = response.status, headers = {} }: { status?: number; headers?: Record<string, string> } = {},
): Response {
  const merged = new Headers(response.headers);
  for (const [name, value] of Object.entries(headers)) merged.set(name, value);
  addVary(merged, "Accept");
  if (status !== response.status) merged.delete("Content-Length");
  return new Response(request.method === "HEAD" ? null : response.body, {
    status,
    statusText: status === response.status ? response.statusText : "",
    headers: merged,
  });
}

function notAcceptable(request: Request): Response {
  const headers = new Headers({
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  addVary(headers, "Accept");
  const body = "406 Not Acceptable. This page is available as text/html and text/markdown.\n";
  return new Response(request.method === "HEAD" ? null : body, { status: 406, headers });
}

/** The same request, for another path on the same host. */
function subrequest(request: Request, pathname: string): Request {
  const url = new URL(request.url);
  url.pathname = pathname;
  url.search = "";
  return new Request(url, { method: request.method, headers: request.headers, redirect: "follow" });
}

export async function handle(request: Request, origin: Origin): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return origin(request);

  const url = new URL(request.url);

  // .md files: make sure they carry the RFC 7763 media type and charset.
  if (url.pathname.endsWith(".md")) {
    const response = await origin(request);
    return response.ok
      ? rebuild(request, response, { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } })
      : response;
  }

  const twin = markdownPath(url.pathname);
  if (twin === null) return origin(request);

  const accept = request.headers.get("Accept");
  const choice = negotiate(accept);
  if (choice === null) return notAcceptable(request);

  const alternate = `<${new URL(twin, url).href}>; rel="alternate"; type="text/markdown"`;

  if (choice === "html") {
    const response = await origin(request);
    return rebuild(request, response, response.ok ? { headers: { Link: alternate } } : {});
  }

  const markdown = await origin(subrequest(request, twin));
  if (markdown.ok) {
    return rebuild(request, markdown, {
      status: 200,
      headers: { "Content-Type": MARKDOWN_CONTENT_TYPE, "Content-Location": twin },
    });
  }

  // No Markdown twin. Short links and other HTML-only pages still exist:
  // send them as HTML if the client takes HTML at all, otherwise 406.
  const html = await origin(request);
  if (html.status !== 404) {
    return accepts(accept, "html") ? rebuild(request, html) : notAcceptable(request);
  }

  const notFound = await origin(subrequest(request, NOT_FOUND_MARKDOWN));
  if (notFound.ok) {
    return rebuild(request, notFound, {
      status: 404,
      headers: { "Content-Type": MARKDOWN_CONTENT_TYPE, "Cache-Control": "no-store" },
    });
  }
  return rebuild(request, html);
}

export default {
  // A worker's fetch to its own hostname goes to the origin, not back here.
  fetch: (request: Request) => handle(request, (forward) => fetch(forward)),
};
