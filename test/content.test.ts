import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { postDate, recentPosts, type BlogPost } from "../src/lib/labNotes.ts";
import { profile } from "../src/data/profile.ts";
import { email, prosePages } from "../src/data/pages.ts";
import { pageHints } from "../src/data/routes.ts";
import { splitLinks } from "../src/lib/links.ts";
import {
  escapeMarkdown,
  homeMarkdown,
  llmsTxt,
  markdownFiles,
  markdownUrl,
  proseMarkdown,
} from "../src/lib/markdown.ts";
import { profilePageJsonLd, prosePageJsonLd } from "../src/lib/seo.ts";

const site = new URL("https://sid200026.com");

/** The text a reader sees: paragraphs with link text, no markup. */
const visibleText = (page: ReturnType<typeof prosePages>[number]) =>
  page.sections
    .flatMap((section) => [
      section.heading,
      ...section.paragraphs.map((p) =>
        splitLinks(p.text, p.links)
          .map((segment) => (typeof segment === "string" ? segment : segment.text))
          .join(""),
      ),
    ])
    .join(" ");

describe("projects", () => {
  it("have short taglines for the homepage grid", () => {
    for (const project of profile.projects) {
      assert.ok(project.tagline.length <= 120, `${project.title}: ${project.tagline.length} characters`);
    }
  });
});

describe("Lab notes", () => {
  const post: BlogPost = {
    title: "A sample post",
    url: "https://blog.sid200026.com/sample/",
    date: "2026-12-07",
    datePrecision: "day",
    external: false,
  };

  it("keeps absolute dates in static HTML and only uses relative dates for recent days", () => {
    assert.equal(postDate(post).label, "Dec 07, 2026");
    assert.equal(postDate(post, Date.parse("2026-12-07")).label, "Today");
    assert.equal(postDate(post, Date.parse("2026-12-08")).label, "Yesterday");
    assert.equal(postDate(post, Date.parse("2026-12-12")).label, "5 days ago");
    assert.equal(postDate(post, Date.parse("2027-01-06")).recent, false);
    assert.equal(postDate(post, Date.parse("2026-12-06")).recent, false);
    const month = postDate({ date: "2026-12-01", datePrecision: "month" }, Date.parse("2026-12-12"));
    assert.equal(month.label, "Dec 2026");
    assert.equal(month.date, "2026-12");
  });

  it("ignores malformed feeds and unsafe links before limiting the result", () => {
    assert.deepEqual(recentPosts(null, 3), []);
    assert.deepEqual(recentPosts({ posts: {} }, 3), []);
    const posts = [null, {}, { ...post, url: "javascript:void(0)" }, { ...post, date: "invalid" }, post, post];
    assert.deepEqual(recentPosts({ posts }, 1), [post]);
  });
});

describe("splitLinks", () => {
  it("fills placeholders in order", () => {
    assert.deepEqual(splitLinks("a {link} b {link}.", [{ text: "x", href: "/x" }, { text: "y", href: "/y" }]), [
      "a ",
      { text: "x", href: "/x" },
      " b ",
      { text: "y", href: "/y" },
      ".",
    ]);
  });

  it("drops placeholders without a link", () => {
    assert.deepEqual(splitLinks("a {link} b"), ["a ", " b"]);
  });
});

describe("trust pages", () => {
  const pages = prosePages(profile);

  it("has /about, /contact and /privacy", () => {
    assert.deepEqual(pages.map((page) => page.path), ["/about", "/contact", "/privacy"]);
  });

  for (const page of pages) {
    it(`${page.path} has at least 500 characters of text`, () => {
      assert.ok(visibleText(page).length >= 500, `${visibleText(page).length} chars`);
    });

    it(`${page.path} fills every {link} placeholder`, () => {
      for (const section of page.sections) {
        for (const paragraph of section.paragraphs) {
          const placeholders = paragraph.text.split("{link}").length - 1;
          assert.equal(paragraph.links?.length ?? 0, placeholders, paragraph.text);
        }
      }
    });
  }

  it("/contact gives the email address from the profile", () => {
    assert.equal(email(profile), "siddharthsingharoy@gmail.com");
    assert.match(visibleText(pages[1]), /siddharthsingharoy@gmail\.com/);
  });

  it("are suggested by the 404 router, and / no longer claims 'about'", () => {
    for (const path of ["/about", "/contact", "/privacy"]) assert.ok(pageHints[path], path);
    assert.ok(!pageHints["/"].aliases?.includes("about"));
  });
});

describe("Markdown versions", () => {
  const files = markdownFiles(profile, site);

  it("covers every page and the llms.txt index.html.md form", () => {
    assert.deepEqual(Object.keys(files).sort(), [
      "about",
      "contact",
      "index",
      "index.html",
      "privacy",
      "research",
    ]);
    assert.equal(files.index, files["index.html"]);
  });

  for (const [name, body] of Object.entries(files)) {
    it(`${name}.md starts with an H1, ends with a newline and has absolute links`, () => {
      assert.match(body, /^# \S/);
      assert.ok(body.endsWith("\n") && !body.endsWith("\n\n"));
      for (const [, url] of body.matchAll(/\]\(([^)]+)\)/g)) {
        assert.match(url, /^(https:|mailto:)/, url);
      }
    });
  }

  it("the homepage has the profile's content", () => {
    const home = homeMarkdown(profile, site);
    for (const text of [
      profile.name,
      "## Experience",
      "HyDRA",
      "faibench.com",
      "doomscroll.sid200026.com",
      "Vellore Institute of Technology",
    ]) {
      assert.ok(home.includes(text), text);
    }
    assert.ok(home.length > 500);
  });

  it("the trust pages render their sections", () => {
    const about = proseMarkdown(prosePages(profile)[0], site);
    assert.match(about, /^## Who I am$/m);
    assert.match(about, /\[GitHub\]\(https:\/\/github\.com\/Sid200026\/sid200026\.github\.io\)/);
  });

  it("escapes Markdown syntax in text", () => {
    assert.equal(escapeMarkdown("a_b *c* [d]"), "a\\_b \\*c\\* \\[d\\]");
  });

  it("builds .md URLs like the build writes them", () => {
    assert.equal(markdownUrl("/", site), "https://sid200026.com/index.md");
    assert.equal(markdownUrl("/research", site), "https://sid200026.com/research.md");
  });
});

describe("llms.txt", () => {
  const text = llmsTxt(profile, site);
  const lines = text.split("\n");

  it("follows the llmstxt.org order: H1, blockquote, details, then H2 file lists", () => {
    assert.equal(lines[0], `# ${profile.name}`);
    assert.equal(lines[1], "");
    assert.match(lines[2], /^> \S/);
    assert.equal(lines.filter((line) => /^# /.test(line)).length, 1, "one H1");

    const firstH2 = lines.findIndex((line) => line.startsWith("## "));
    assert.ok(firstH2 > 0);
    for (const line of lines.slice(firstH2)) {
      if (!line || line.startsWith("## ")) continue;
      assert.match(line, /^- \[[^\]]+\]\([^)\s]+\)(: .+)?$/, line);
    }
  });

  it("has a 'When to use this' section before the file lists", () => {
    const whenToUse = lines.indexOf("### When to use this");
    assert.ok(whenToUse > 0 && whenToUse < lines.findIndex((line) => line.startsWith("## ")));
    assert.match(text, /Don't use it for/);
    assert.match(text, /### How to use it/);
  });

  it("links the Markdown version of every page", () => {
    for (const path of ["/", "/research", "/about", "/contact", "/privacy"]) {
      assert.ok(text.includes(`(${markdownUrl(path, site)})`), path);
    }
  });
});

describe("structured data", () => {
  it("gives the Person a contactPoint with email and contactType", () => {
    const { mainEntity } = profilePageJsonLd(profile, site);
    assert.deepEqual(mainEntity.contactPoint, {
      "@type": "ContactPoint",
      contactType: "personal",
      email: "siddharthsingharoy@gmail.com",
      url: "https://sid200026.com/contact",
      availableLanguage: "en",
    });
    assert.equal(mainEntity.email, "siddharthsingharoy@gmail.com");
  });

  it("publishes no address unless the profile sets a location", () => {
    assert.equal("address" in profilePageJsonLd(profile, site).mainEntity, false);
    const located = { ...profile, location: { locality: "Bengaluru", region: "Karnataka", country: "IN" } };
    assert.deepEqual((profilePageJsonLd(located, site).mainEntity as Record<string, unknown>).address, {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    });
  });

  it("types the trust pages and ties them to the Person", () => {
    const [about, contact, privacy] = prosePages(profile).map((page) => prosePageJsonLd(page, profile, site));
    assert.equal(about["@type"], "AboutPage");
    assert.equal(contact["@type"], "ContactPage");
    assert.equal(privacy["@type"], "WebPage");
    assert.equal((contact as { mainEntity: { "@id": string } }).mainEntity["@id"], "https://sid200026.com/#person");
  });

  it("is valid JSON", () => {
    assert.doesNotThrow(() => JSON.parse(JSON.stringify(profilePageJsonLd(profile, site))));
  });
});
