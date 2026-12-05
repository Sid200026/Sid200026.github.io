// Markdown versions of every page, plus /llms.txt (https://llmstxt.org).
// Built from the same data as the HTML pages, at build time, by
// src/pages/[page].md.ts and src/pages/llms.txt.ts. Links are absolute so the
// text still works when an agent reads it on its own.
//
// Only relative imports with extensions here: the tests run this file in Node
// without Vite's "@/" alias.
import type { InlineLink, Paragraph, Profile, ProsePage, Publication } from "@/data/types";
import { prosePages } from "../data/pages.ts";
import { splitLinks } from "./links.ts";

const SOCIAL_NAMES: Record<string, string> = { github: "GitHub", linkedin: "LinkedIn", x: "X" };

/** Backslash-escapes characters Markdown would otherwise read as syntax. */
export function escapeMarkdown(text: string): string {
  return text.replace(/([\\`*_[\]<>#|])/g, "\\$1");
}

function link({ text, href }: InlineLink, site: URL): string {
  const url = new URL(href, site).href;
  return `[${escapeMarkdown(text)}](${url.replace(/[()\s]/g, encodeURIComponent)})`;
}

function paragraph({ text, links }: Paragraph, site: URL): string {
  return splitLinks(text, links)
    .map((segment) => (typeof segment === "string" ? escapeMarkdown(segment) : link(segment, site)))
    .join("");
}

function document(parts: (string | false | undefined)[]): string {
  return parts.filter((part): part is string => Boolean(part)).join("\n\n") + "\n";
}

/** "/research" → "https://sid200026.com/research.md" */
export function markdownUrl(path: string, site: URL): string {
  return new URL(path === "/" ? "/index.md" : `${path.replace(/\/+$/, "")}.md`, site).href;
}

function publicationLine(publication: Publication, site: URL): string {
  const authors = publication.authors
    .map((author) => (author === publication.selfAuthor ? `**${escapeMarkdown(author)}**` : escapeMarkdown(author)))
    .join(", ");
  return `- ${link({ text: publication.title, href: publication.href }, site)}: ${authors}. ${escapeMarkdown(publication.identifier)}, ${escapeMarkdown(publication.date)}.`;
}

function postLines(profile: Profile, site: URL): string {
  return profile.posts
    .map(
      (post) =>
        `- ${link({ text: post.title, href: post.href }, site)}: ${escapeMarkdown(post.source)}, ${escapeMarkdown(post.date)}. ${escapeMarkdown(post.description)}`,
    )
    .join("\n");
}

function footer(site: URL): string {
  const pages = [
    ["Home", "/"],
    ["Research", "/research"],
    ["About", "/about"],
    ["Contact", "/contact"],
    ["Privacy", "/privacy"],
  ];
  return [
    "## More",
    pages.map(([name, path]) => `- [${name}](${markdownUrl(path, site)})`).join("\n") +
      `\n- [llms.txt](${new URL("/llms.txt", site).href}): what this site covers and when to use it`,
  ].join("\n\n");
}

export function homeMarkdown(profile: Profile, site: URL): string {
  const socials = profile.socials
    .map(({ label, href }) => `- ${escapeMarkdown(label)}: ${link({ text: href.replace(/^mailto:/, ""), href }, site)}`)
    .join("\n");

  const experience = profile.companies
    .map((company) => {
      const roles = company.roles
        .map((role) => {
          const period = `${role.period}${role.current ? " (current)" : ""}`;
          const summary = role.summary ? `: ${paragraph({ text: role.summary, links: role.summaryLinks }, site)}` : "";
          return `- **${escapeMarkdown(role.title)}**, ${escapeMarkdown(period)}${summary}`;
        })
        .join("\n");
      return `### ${escapeMarkdown(company.name)} (${escapeMarkdown(company.period)})\n\n${roles}`;
    })
    .join("\n\n");

  return document([
    `# ${escapeMarkdown(profile.name)}`,
    `> ${escapeMarkdown(`${profile.title} at ${profile.company} · ${profile.team}`)}`,
    escapeMarkdown(profile.bio),
    socials,
    `## Experience\n\n${experience}`,
    `## Publication\n\n${profile.publications.map((p) => publicationLine(p, site)).join("\n")}`,
    `## Lab notes\n\nPosts on ${link({ text: "blog.sid200026.com", href: "https://blog.sid200026.com" }, site)}:\n\n${postLines(profile, site)}`,
    `## Projects\n\n${profile.projects
      .map((project) => `- ${link({ text: project.title, href: project.href }, site)}: ${escapeMarkdown(project.description)}`)
      .join("\n")}`,
    `## Education\n\n${profile.education
      .map((entry) => `- ${escapeMarkdown(`${entry.institution}: ${entry.degree} (${entry.period})`)}`)
      .join("\n")}`,
    footer(site),
  ]);
}

export function researchMarkdown(profile: Profile, site: URL): string {
  return document([
    "# Research",
    `> ${escapeMarkdown(`Publications and GitHub Blog posts by ${profile.name}.`)}`,
    `## Publications\n\n${profile.publications.map((p) => publicationLine(p, site)).join("\n")}`,
    `## On the GitHub Blog\n\n${postLines(profile, site)}`,
    footer(site),
  ]);
}

export function proseMarkdown(page: ProsePage, site: URL): string {
  return document([
    `# ${escapeMarkdown(page.title)}`,
    `> ${escapeMarkdown(page.description)}`,
    ...page.sections.map(
      (section) =>
        `## ${escapeMarkdown(section.heading)}\n\n${section.paragraphs.map((p) => paragraph(p, site)).join("\n\n")}`,
    ),
    footer(site),
  ]);
}

/** Served with HTTP 404 to clients that ask for Markdown (see edge/worker.ts). */
export function notFoundMarkdown(site: URL): string {
  return document([
    "# Page not found",
    `Nothing lives at this address on ${site.hostname}. The link may be old, or there may be a typo in it.`,
    [
      "Where to go instead:",
      "",
      `- [Home](${markdownUrl("/", site)})`,
      `- [llms.txt](${new URL("/llms.txt", site).href}): every page on this site and when to use it`,
      `- [Sitemap](${new URL("/sitemap-index.xml", site).href})`,
    ].join("\n"),
  ]);
}

/** /llms.txt, in the order https://llmstxt.org requires: H1, summary, details, H2 file lists. */
export function llmsTxt(profile: Profile, site: URL): string {
  const pages = prosePages(profile);
  const page = (path: string) => pages.find((entry) => entry.path === path)!;
  const [project] = profile.projects;

  return document([
    `# ${escapeMarkdown(profile.name)}`,
    `> Personal site of ${escapeMarkdown(profile.name)}, ${escapeMarkdown(profile.title)} at ${escapeMarkdown(profile.company)} working on ${escapeMarkdown(profile.team)}: large language models, model routing, multi-model orchestration and AI for software engineering.`,
    "This is a personal site, not a product or an API. Every page is static, public and has a Markdown version at the same path with `.md` appended (`/index.md` for the homepage). The links below point straight at those Markdown versions.",
    [
      "### When to use this",
      "",
      "Reach for this site when a task needs one of these:",
      "",
      `- Who ${escapeMarkdown(profile.name)} is: current role, employer, team and career history.`,
      "- His research on LLM routing and multi-model orchestration: the HyDRA paper (EMNLP 2026 Industry Track) and his GitHub Blog posts on Project HydraFusion and Copilot's auto-mode model routing, with links for citing them.",
      `- A pointer to F-AI (${escapeMarkdown(project.linkLabel)}), his AI racing benchmark, or to his blog at blog.sid200026.com.`,
      "- How to contact him, or what this site does with visitor data.",
      "",
      "Don't use it for GitHub Copilot product support, pricing or account questions (use GitHub's documentation and GitHub Support), for F-AI leaderboards and lap times (use faibench.com), or for the full text of posts and papers (follow the links to the GitHub Blog and the ACL Anthology).",
    ].join("\n"),
    [
      "### How to use it",
      "",
      `- Fetch a page's Markdown version from the links below, for example \`curl ${markdownUrl("/", site)}\`. HTML pages also advertise it with \`<link rel="alternate" type="text/markdown">\`.`,
      "- Cite the paper by its ACL Anthology URL and the posts by their GitHub Blog URLs, not by this site.",
      "- There is no API, search or login, and nothing needs authentication.",
    ].join("\n"),
    [
      "## Pages",
      "",
      `- [Home](${markdownUrl("/", site)}): role, experience, publication, posts, projects and education`,
      `- [Research](${markdownUrl("/research", site)}): publications and GitHub Blog posts`,
      ...["/about", "/contact", "/privacy"].map(
        (path) => `- [${page(path).title}](${markdownUrl(path, site)}): ${escapeMarkdown(page(path).description)}`,
      ),
    ].join("\n"),
    [
      "## Research",
      "",
      ...profile.publications.map(
        (p) => `- ${link({ text: p.title, href: p.href }, site)}: ${escapeMarkdown(`${p.identifier}, ${p.date}`)}`,
      ),
      ...profile.posts.map(
        (post) => `- ${link({ text: post.title, href: post.href }, site)}: ${escapeMarkdown(`${post.source}, ${post.date}`)}`,
      ),
    ].join("\n"),
    [
      "## Elsewhere",
      "",
      `- [Blog](https://blog.sid200026.com): posts by ${escapeMarkdown(profile.name)}`,
      `- ${link({ text: project.title, href: project.href }, site)}: ${escapeMarkdown(project.description)}`,
      ...profile.socials
        .filter((entry) => entry.icon !== "email")
        .map((entry) => `- [${SOCIAL_NAMES[entry.icon] ?? escapeMarkdown(entry.label)}](${entry.href})`),
    ].join("\n"),
  ]);
}

/**
 * Every Markdown file the build writes, keyed by output name without ".md".
 * "index.html" is the llms.txt convention for URLs without a file name.
 */
export function markdownFiles(profile: Profile, site: URL): Record<string, string> {
  const home = homeMarkdown(profile, site);
  const files: Record<string, string> = {
    index: home,
    "index.html": home,
    research: researchMarkdown(profile, site),
    "404": notFoundMarkdown(site),
  };
  for (const page of prosePages(profile)) files[page.path.slice(1)] = proseMarkdown(page, site);
  return files;
}
