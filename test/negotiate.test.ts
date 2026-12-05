import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accepts, markdownPath, negotiate, parseAccept } from "../src/lib/negotiate.ts";

describe("negotiate", () => {
  const cases: [string | null, "html" | "markdown" | null][] = [
    // Defaults: no preference means HTML.
    [null, "html"],
    ["", "html"],
    ["*/*", "html"],
    ["text/*", "html"],
    // Browsers.
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "html"],
    // Agents asking for Markdown.
    ["text/markdown", "markdown"],
    ["text/markdown, */*;q=0.1", "markdown"],
    ["text/markdown;q=0.9, text/html;q=0.5", "markdown"],
    // A tie at q=1 goes to Markdown when the client names it.
    ["text/markdown, text/html", "markdown"],
    ["text/html, text/markdown", "markdown"],
    // ... but not when Markdown only matches through a wildcard.
    ["text/html, */*", "html"],
    // q-values decide.
    ["text/markdown;q=0.5, text/html", "html"],
    ["text/html;q=0.4, */*;q=0.5", "markdown"],
    // The most specific range wins: text/markdown;q=0 overrides */*.
    ["text/markdown;q=0, */*", "html"],
    ["text/html;q=0, */*", "markdown"],
    // Media-type parameters still match.
    ["text/markdown;charset=utf-8", "markdown"],
    ["text/markdown;variant=GFM;q=0.8, text/html;q=0.7", "markdown"],
    // Case-insensitive.
    ["TEXT/MARKDOWN", "markdown"],
    // Nothing acceptable.
    ["application/json", null],
    ["text/html;q=0, text/markdown;q=0", null],
    ["image/*", null],
    // Garbage falls back to HTML rather than failing.
    ["not a media type", "html"],
  ];
  for (const [accept, expected] of cases) {
    it(`${JSON.stringify(accept)} → ${expected}`, () => assert.equal(negotiate(accept), expected));
  }
});

describe("parseAccept", () => {
  it("drops ranges with malformed q-values", () => {
    assert.deepEqual(parseAccept("text/markdown;q=2, text/html;q=0.5"), [
      { type: "text", subtype: "html", params: 0, q: 0.5 },
    ]);
  });

  it("rejects */subtype", () => {
    assert.deepEqual(parseAccept("*/markdown"), []);
  });

  it("ignores accept-extensions after q", () => {
    assert.deepEqual(parseAccept("text/markdown;q=0.8;level=1"), [
      { type: "text", subtype: "markdown", params: 0, q: 0.8 },
    ]);
  });
});

describe("accepts", () => {
  it("is true for anything without a header", () => assert.equal(accepts(null, "html"), true));
  it("follows q=0", () => {
    assert.equal(accepts("text/markdown", "html"), false);
    assert.equal(accepts("text/markdown, text/html;q=0.1", "html"), true);
  });
});

describe("markdownPath", () => {
  const cases: [string, string | null][] = [
    ["/", "/index.md"],
    ["/index.html", "/index.md"],
    ["/research", "/research.md"],
    ["/research/", "/research.md"],
    ["/research/index.html", "/research.md"],
    ["/about.html", "/about.md"],
    ["/a/b/", "/a/b.md"],
    ["/me.jpg", null],
    ["/llms.txt", null],
    ["/sitemap-index.xml", null],
    ["/about.md", null],
  ];
  for (const [path, expected] of cases) {
    it(`${path} → ${expected}`, () => assert.equal(markdownPath(path), expected));
  }
});
