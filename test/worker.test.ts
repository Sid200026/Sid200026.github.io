import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handle, type Origin } from "../edge/worker.ts";

// A stand-in for GitHub Pages: fixed files, an HTML 404 for everything else,
// and `Vary: Accept-Encoding` on every response like the real origin.
const FILES: Record<string, { type: string; body: string; status?: number }> = {
  "/": { type: "text/html; charset=utf-8", body: "<h1>Home</h1>" },
  "/research": { type: "text/html; charset=utf-8", body: "<h1>Research</h1>" },
  "/github": { type: "text/html; charset=utf-8", body: '<meta http-equiv="refresh">' },
  "/index.md": { type: "text/markdown; charset=utf-8", body: "# Home\n" },
  "/research.md": { type: "text/markdown", body: "# Research\n" },
  "/404.md": { type: "text/markdown; charset=utf-8", body: "# Page not found\n\nSee [llms.txt](/llms.txt).\n" },
  "/me.jpg": { type: "image/jpeg", body: "jpeg" },
  "/api": { type: "text/plain", body: "posted", status: 201 },
};

const requests: string[] = [];
const origin: Origin = async (request) => {
  const { pathname } = new URL(request.url);
  requests.push(`${request.method} ${pathname}`);
  const file = FILES[pathname];
  const headers = { "Vary": "Accept-Encoding", "Content-Type": file?.type ?? "text/html; charset=utf-8" };
  const body = request.method === "HEAD" ? null : file?.body ?? "<h1>404</h1>";
  return new Response(body, { status: file ? file.status ?? 200 : 404, headers });
};

const get = (path: string, accept?: string, method = "GET") =>
  handle(
    new Request(`https://sid200026.com${path}`, { method, headers: accept ? { Accept: accept } : {} }),
    origin,
  );

describe("edge worker", () => {
  it("serves Markdown for Accept: text/markdown on the homepage", async () => {
    const response = await get("/", "text/markdown");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(response.headers.get("Vary"), "Accept-Encoding, Accept");
    assert.equal(await response.text(), "# Home\n");
  });

  it("keeps serving HTML for Accept: text/html, with Vary and a Link to the Markdown", async () => {
    const response = await get("/", "text/html");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("Content-Type")!, /^text\/html/);
    assert.equal(response.headers.get("Vary"), "Accept-Encoding, Accept");
    assert.equal(
      response.headers.get("Link"),
      '<https://sid200026.com/index.md>; rel="alternate"; type="text/markdown"',
    );
    assert.equal(await response.text(), "<h1>Home</h1>");
  });

  it("serves HTML to browsers and to clients without an Accept header", async () => {
    for (const accept of ["text/html,application/xhtml+xml,*/*;q=0.8", undefined, "*/*"]) {
      const response = await get("/research", accept);
      assert.equal(await response.text(), "<h1>Research</h1>", String(accept));
    }
  });

  it("serves Markdown for inner pages", async () => {
    const response = await get("/research/", "text/markdown, text/html;q=0.5");
    assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(response.headers.get("Content-Location"), "/research.md");
    assert.equal(await response.text(), "# Research\n");
  });

  it("answers 404 with a Markdown body for unknown paths when Markdown is asked for", async () => {
    const response = await get("/__ora-404-probe-0b7e2wu4", "text/markdown");
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.match(response.headers.get("Vary")!, /\bAccept\b/);
    const body = await response.text();
    assert.ok(body.length >= 20);
    assert.match(body, /llms\.txt/);
  });

  it("keeps the HTML 404 for browsers", async () => {
    const response = await get("/nope", "text/html");
    assert.equal(response.status, 404);
    assert.match(response.headers.get("Content-Type")!, /^text\/html/);
    assert.match(response.headers.get("Vary")!, /\bAccept\b/);
    assert.equal(response.headers.get("Link"), null);
  });

  it("answers 406 when neither HTML nor Markdown is acceptable", async () => {
    const response = await get("/", "application/json");
    assert.equal(response.status, 406);
    assert.match(response.headers.get("Vary")!, /\bAccept\b/);
    assert.match(await response.text(), /text\/markdown/);
  });

  it("falls back to HTML for HTML-only pages when the client takes HTML", async () => {
    const response = await get("/github", "text/markdown, text/html;q=0.5");
    assert.equal(response.status, 200);
    assert.match(await response.text(), /refresh/);
  });

  it("answers 406 for HTML-only pages when the client takes only Markdown", async () => {
    const response = await get("/github", "text/markdown");
    assert.equal(response.status, 406);
  });

  it("sends headers but no body for HEAD", async () => {
    const response = await get("/", "text/markdown", "HEAD");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(await response.text(), "");
  });

  it("fixes the media type of .md files", async () => {
    const response = await get("/research.md");
    assert.equal(response.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  });

  it("passes assets and other methods straight through", async () => {
    requests.length = 0;
    const image = await get("/me.jpg", "text/markdown");
    assert.equal(image.headers.get("Content-Type"), "image/jpeg");
    assert.equal(image.headers.get("Vary"), "Accept-Encoding");
    const post = await get("/api", "text/markdown", "POST");
    assert.equal(post.status, 201);
    assert.deepEqual(requests, ["GET /me.jpg", "POST /api"]);
  });
});
