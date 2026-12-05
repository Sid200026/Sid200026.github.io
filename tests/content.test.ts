import { test } from "node:test";
import assert from "node:assert/strict";
import { profile } from "../src/data/profile.ts";
import { infoPages } from "../src/data/pages.ts";
import { homeMarkdown, infoPageMarkdown, llmsTxt, notFoundMarkdown } from "../src/lib/markdown.ts";
import { profilePageJsonLd } from "../src/lib/seo.ts";

const site = new URL("https://sid200026.com");
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

test("each trust page has at least 500 characters of copy", () => {
  const pages = infoPages(profile);
  assert.deepEqual(pages.map((page) => page.slug), ["about", "contact", "privacy"]);
  for (const page of pages) {
    const text = page.sections.flatMap((section) => section.paragraphs).map(plain).join(" ");
    assert.ok(text.length >= 500, `${page.slug} has ${text.length} characters`);
  }
});

test("trust page Markdown uses absolute links and a single H1", () => {
  for (const page of infoPages(profile)) {
    const md = infoPageMarkdown(page, site);
    assert.equal(md.match(/^# /gm)?.length, 1);
    assert.doesNotMatch(md, /\]\(\//, "no root-relative links");
  }
});

test("llms.txt follows llmstxt.org and has a when-to-use section", () => {
  const txt = llmsTxt(profile, site);
  const lines = txt.split("\n");
  assert.match(lines[0], /^# \S/, "starts with an H1");
  assert.equal(txt.match(/^# /gm)?.length, 1, "exactly one H1");
  assert.match(lines[2], /^> \S/, "summary blockquote after the H1");
  assert.match(txt, /^## When to use this$/m);
  const section = txt.split("## When to use this")[1].split("\n## ")[0];
  assert.ok((section.match(/^- /gm) ?? []).length >= 3, "names several concrete jobs");
  // Every item in an H2 file list is "- [name](url)" with optional ": notes".
  for (const block of txt.split("\n## ").slice(2)) {
    for (const item of block.split("\n").filter((line) => line.startsWith("- "))) {
      assert.match(item, /^- \[[^\]]+\]\(https:\/\/[^)]+\)(: .+)?$/, item);
    }
  }
  assert.doesNotMatch(txt, /\$\{/, "no unfilled template placeholders");
});

test("homepage Markdown carries the main content", () => {
  const md = homeMarkdown(profile, site);
  assert.match(md, new RegExp(`^# ${profile.name}$`, "m"));
  assert.ok(md.length > 1000);
  assert.match(md, /HyDRA/);
  assert.doesNotMatch(md, /\{link\}/);
});

test("404 Markdown explains the error and links to llms.txt and the sitemap", () => {
  const md = notFoundMarkdown(site);
  assert.ok(md.length >= 20);
  assert.match(md, /https:\/\/sid200026\.com\/llms\.txt/);
  assert.match(md, /sitemap-index\.xml/);
});

test("homepage JSON-LD puts a complete Organization first", () => {
  const ld = profilePageJsonLd(profile, site) as { "@graph": Record<string, any>[] };
  const org = ld["@graph"][0];
  assert.equal(org["@type"], "Organization");
  assert.equal(org.contactPoint["@type"], "ContactPoint");
  assert.ok(org.contactPoint.contactType);
  assert.ok(org.contactPoint.email || org.contactPoint.telephone);
  if (profile.location) {
    assert.equal(org.address["@type"], "PostalAddress");
    assert.ok(org.address.addressLocality && org.address.addressCountry);
  }
  const withAddress = profilePageJsonLd(
    { ...profile, location: { locality: "City", country: "IN" } },
    site,
  ) as { "@graph": Record<string, any>[] };
  assert.deepEqual(withAddress["@graph"][0].address, {
    "@type": "PostalAddress",
    addressLocality: "City",
    addressCountry: "IN",
  });
  assert.equal(ld["@graph"][1]["@type"], "ProfilePage");
});
