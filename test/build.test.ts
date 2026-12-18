// Checks the built site in dist/. Run `npm run build` first; CI does. Skipped
// when there is no build, so `npm test` still runs the unit tests on its own.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { profile } from "../src/data/profile.ts";

const dist = new URL("../dist/", import.meta.url);
const built = existsSync(new URL("index.html", dist));
const read = (path: string) => readFileSync(new URL(path, dist), "utf8");

/** Text a crawler without JavaScript sees: no scripts, styles or tags. */
const visibleText = (html: string) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("build output", { skip: !built && "no dist/; run npm run build" }, () => {
  for (const name of ["index", "index.html", "research", "about", "contact", "privacy"]) {
    it(`writes /${name}.md`, () => {
      const body = read(`${name}.md`);
      assert.match(body, /^# \S/);
      assert.ok(body.length >= 20);
    });
  }

  it("writes /llms.txt with when-to-use guidance", () => {
    const text = read("llms.txt");
    assert.match(text, /^# Siddharth Singha Roy\n\n> /);
    assert.match(text, /^### When to use this$/m);
  });

  for (const page of ["about", "contact", "privacy"]) {
    it(`/${page} is a real page with at least 500 characters of text in the raw HTML`, () => {
      const html = read(`${page}/index.html`);
      assert.match(html, /<h1[^>]*>/);
      assert.ok(visibleText(html).length >= 500, `${visibleText(html).length} chars`);
      assert.ok(html.includes(`<link rel="alternate" type="text/markdown" href="https://sid200026.com/${page}.md">`));
    });
  }

  it("the homepage advertises its Markdown version and llms.txt", () => {
    const html = read("index.html");
    assert.ok(html.includes('<link rel="alternate" type="text/markdown" href="https://sid200026.com/index.md">'));
    assert.ok(html.includes('<link rel="describedby" href="https://sid200026.com/llms.txt">'));
    for (const href of ["/about/", "/contact/", "/privacy/", "/research/", "/llms.txt"]) {
      assert.ok(html.includes(`href="${href}"`), href);
    }
  });

  it("every page's footer shows the DNS easter egg, and index.md has it too", () => {
    const command = "dig +short TXT now.sid200026.com";
    for (const page of ["index.html", "research/index.html", "about/index.html", "404.html"]) {
      const footer = /<footer[\s\S]*?<\/footer>/.exec(read(page))?.[0] ?? "";
      assert.ok(visibleText(footer).includes(`$ ${command} # try it`), page);
    }
    assert.ok(read("index.md").includes(`\`${command}\``));
  });

  it("renders the profile and portfolio in order before any scripts run", () => {
    const html = read("index.html");
    assert.ok(visibleText(html).includes(profile.bio));
    const sections = Array.from(html.matchAll(/<section id="([^"]+)"/g), (match) => match[1]);
    assert.deepEqual(sections, ["blog", "projects", "work", "publications", "education"]);
    const labels = ["Blog", "Project", "Work", "Publications", "Education"];
    const headings = Array.from(html.matchAll(/<h2[^>]*>.*?<a [^>]*>([^<]+)<\/a>/g), (match) => match[1]);
    assert.deepEqual(headings, labels);
    const markdown = Array.from(read("index.md").matchAll(/^## (.+)$/gm), (match) => match[1]);
    assert.deepEqual(markdown, [...labels, "More"]);
    for (const id of ["lab-notes", "experience", "research"]) assert.ok(html.includes(`id="${id}"`));
    for (const id of sections) assert.ok(html.includes(`href="#${id}"`));
    for (const { href, image } of profile.projects) {
      assert.ok(html.includes(`href="${href}"`));
      for (const src of [image.light, image.dark]) {
        assert.ok(html.includes(`src="${src}"`));
        assert.ok(existsSync(new URL(src.slice(1), dist)));
      }
    }
    assert.match(html, /<ol data-feed=[^>]*>[\s\S]*?<time [^>]*datetime=/);
  });

  it("ships the desk fallback and keeps social links in the static profile", () => {
    const header = /<header id="profile"[\s\S]*?<\/header>/.exec(read("index.html"))?.[0];
    assert.ok(header);
    assert.ok(visibleText(header).includes(profile.bio));
    for (const { href } of profile.socials) assert.ok(header.includes(`href="${href}"`), href);
    assert.doesNotMatch(read("index.html"), /id="(?:commands|palette)"/);
    assert.doesNotMatch(header, /desk-controls|Drag to rotate|<button/);
    assert.ok(header.includes('data-status="Research @Github"'));
    assert.ok(header.includes('src="/workspace.webp"'));
    assert.ok(existsSync(new URL("workspace.webp", dist)));
  });

  it("keeps research and blog samples out of project previews", () => {
    const projects = /<section id="projects"[\s\S]*?<\/section>/.exec(read("index.html"))?.[0];
    assert.ok(projects);
    assert.ok(!projects.includes('data-preview="feed"'));
    for (const { title } of [...profile.publications, ...profile.posts]) {
      assert.ok(!visibleText(projects).includes(title));
    }
  });

  it("offers the paper, PDF and citation on both research surfaces", () => {
    const paper = profile.publications[0];
    for (const page of ["index.html", "research/index.html"]) {
      const html = read(page);
      assert.ok(html.includes(`href="${paper.href}"`));
      assert.ok(html.includes(`href="${paper.pdf}"`));
      assert.ok(html.includes('data-copy="@inproceedings{garg-etal-2026-hydra,'));
    }
  });

  it("renders the routing diagram on both pages and ships the Austrian replay", () => {
    for (const page of ["index.html", "research/index.html"]) {
      const html = read(page);
      assert.match(html, /aria-label="HyDRA routing demo/);
      assert.equal(html.match(/class="route"/g)?.length, 3);
      assert.equal(html.match(/class="route" data-selected/g)?.length, 1);
    }
    const home = read("index.html");
    assert.match(home, /Red Bull Ring, Austria/);
    assert.equal(home.match(/<circle data-car/g)?.length, 2);
    assert.match(read("red-bull-ring-LICENSE.txt"), /Tomislav Bacinger/);
  });

  it("the homepage JSON-LD has a contactPoint", () => {
    const [, json] = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(read("index.html")) ?? [];
    const data = JSON.parse(json);
    assert.equal(data.mainEntity.contactPoint["@type"], "ContactPoint");
    assert.ok(data.mainEntity.contactPoint.email);
    assert.ok(data.mainEntity.contactPoint.contactType);
  });

  it("lists the new pages in the sitemap", () => {
    const sitemap = read("sitemap-0.xml");
    for (const page of ["about", "contact", "privacy"]) {
      assert.ok(sitemap.includes(`https://sid200026.com/${page}/`), page);
    }
  });

  it("the 404 page points agents to llms.txt and the sitemap without JavaScript", () => {
    const html = read("404.html");
    assert.match(visibleText(html), /Page not found/);
    assert.ok(html.includes('href="/llms.txt"'));
    assert.ok(html.includes('href="/sitemap-index.xml"'));
  });
});
