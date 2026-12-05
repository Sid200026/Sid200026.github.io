// Checks the built site in dist/. Run after `npm run build`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname;
const read = (path: string) => readFileSync(join(dist, path), "utf8");
const textOf = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

test("dist exists", { skip: !existsSync(dist) && "run npm run build first" }, () => {});

if (existsSync(dist)) {
  test("every HTML page has a Markdown twin", () => {
    const pages: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(join(dist, dir))) {
        const path = join(dir, name);
        if (statSync(join(dist, path)).isDirectory()) walk(path);
        else if (name === "index.html" || name === "404.html") pages.push(path);
      }
    };
    walk("");
    for (const page of pages) {
      const html = read(page);
      if (/http-equiv="refresh"/.test(html)) continue; // short-link redirect pages
      const twin = page === "index.html" ? "index.md" : page === "404.html" ? "404.md" : `${page.replace(/\/index\.html$/, "")}.md`;
      assert.ok(existsSync(join(dist, twin)), `${page} has no ${twin}`);
      assert.ok(read(twin).trim().length > 20, `${twin} is empty`);
      assert.match(html, /<link rel="alternate" type="text\/markdown" href="\/[^"]*\.md">/);
    }
  });

  test("trust pages exist with 500+ characters of text", () => {
    for (const slug of ["about", "contact", "privacy"]) {
      const text = textOf(read(`${slug}/index.html`));
      assert.ok(text.length >= 500, `/${slug} has ${text.length} characters`);
    }
  });

  test("homepage HTML keeps its content and gains the Organization JSON-LD and footer", () => {
    const html = read("index.html");
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    assert.equal(ld["@graph"][0]["@type"], "Organization");
    assert.ok(ld["@graph"][0].contactPoint.email);
    assert.match(html, /href="\/about"/);
    assert.match(html, /href="\/llms.txt"/);
    assert.match(textOf(html), /Experience/);
  });

  test("llms.txt and the 404 Markdown are built", () => {
    assert.match(read("llms.txt"), /^## When to use this$/m);
    assert.match(read("404.md"), /llms\.txt/);
  });

  test("the sitemap lists the trust pages", () => {
    const sitemap = read("sitemap-0.xml");
    for (const slug of ["about", "contact", "privacy"]) assert.match(sitemap, new RegExp(`sid200026.com/${slug}/`));
  });
}
