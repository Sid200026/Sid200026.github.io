// Markdown versions of the site's pages, for agents. Each page in src/pages has
// a twin endpoint at /<page>.md built from the same data, and llms.txt is built
// here too, so the three views can't drift apart.
import type { Profile, Role } from "../data/types";
import type { InfoPage } from "../data/pages";

/** Replaces each "{link}" in a role summary, in order, with a Markdown link. */
export function fillLinks(role: Role): string {
  if (!role.summary) return "";
  let index = 0;
  return role.summary.replace(/\{link\}/g, () => {
    const link = role.summaryLinks?.[index++];
    return link ? `[${link.text}](${link.href})` : "";
  });
}

/** Makes "/research" absolute against the site, leaving other URLs alone. */
const absolute = (href: string, site: URL) => new URL(href, site).href;

/** Absolutises root-relative links inside Markdown text. */
const absoluteLinks = (text: string, site: URL) =>
  text.replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${absolute(path, site)})`);

function footer(site: URL): string {
  return [
    "## More",
    "",
    `- [About](${absolute("/about", site)}) · [Contact](${absolute("/contact", site)}) · [Privacy](${absolute("/privacy", site)})`,
    `- Guide for agents: [llms.txt](${absolute("/llms.txt", site)})`,
    `- All pages: [sitemap](${absolute("/sitemap-index.xml", site)})`,
    "",
  ].join("\n");
}

export function homeMarkdown(profile: Profile, site: URL): string {
  const lines: string[] = [
    `# ${profile.name}`,
    "",
    `> ${profile.title} at ${profile.company} (${profile.team}). ${profile.bio}`,
    "",
    "## Experience",
    "",
  ];
  for (const company of profile.companies) {
    lines.push(`### ${company.name} (${company.period})`, "");
    for (const role of company.roles) {
      const summary = fillLinks(role);
      lines.push(`- **${role.title}**, ${role.period.replace(/\s*—\s*$/, " to now")}${summary ? `: ${summary}` : ""}`);
    }
    lines.push("");
  }
  lines.push("## Publications", "");
  for (const pub of profile.publications) {
    lines.push(`- [${pub.title}](${pub.href}). ${pub.authors.join(", ")}. ${pub.identifier}, ${pub.date}.`);
  }
  lines.push("", "## Writing", "");
  for (const post of profile.posts) {
    lines.push(`- [${post.title}](${post.href}) (${post.source}, ${post.date}): ${post.description}`);
  }
  lines.push(`- More posts: [blog.sid200026.com](https://blog.sid200026.com)`, "", "## Projects", "");
  for (const project of profile.projects) {
    lines.push(`- [${project.title}](${project.href}): ${project.description}`);
  }
  lines.push("", "## Education", "");
  for (const entry of profile.education) {
    lines.push(`- ${entry.degree}, ${entry.institution} (${entry.period})`);
  }
  lines.push("", "## Links", "");
  for (const social of profile.socials) {
    lines.push(`- ${social.label}: [${social.href.replace(/^mailto:/, "")}](${social.href})`);
  }
  lines.push("", footer(site));
  return lines.join("\n");
}

export function researchMarkdown(profile: Profile, site: URL): string {
  const lines = [`# Research — ${profile.name}`, "", `> Publications and GitHub Blog posts by ${profile.name}.`, "", "## Publications", ""];
  for (const pub of profile.publications) {
    lines.push(`- [${pub.title}](${pub.href}). ${pub.authors.join(", ")}. ${pub.identifier}, ${pub.date}.`);
  }
  lines.push("", "## On the GitHub Blog", "");
  for (const post of profile.posts) {
    lines.push(`- [${post.title}](${post.href}) (${post.date}): ${post.description}`);
  }
  lines.push("", footer(site));
  return lines.join("\n");
}

export function infoPageMarkdown(page: InfoPage, site: URL): string {
  const lines = [`# ${page.title}`, "", `> ${page.description}`, ""];
  for (const section of page.sections) {
    lines.push(`## ${section.heading}`, "");
    for (const paragraph of section.paragraphs) lines.push(absoluteLinks(paragraph, site), "");
  }
  lines.push(footer(site));
  return lines.join("\n");
}

export function notFoundMarkdown(site: URL): string {
  return [
    "# Page not found (404)",
    "",
    "Nothing lives at this address on sid200026.com. The link may be old, or there may be a typo in it.",
    "",
    `- Home: [${site.href}](${site.href})`,
    `- Guide for agents, with every page listed: [llms.txt](${absolute("/llms.txt", site)})`,
    `- Sitemap: [sitemap-index.xml](${absolute("/sitemap-index.xml", site)})`,
    "",
  ].join("\n");
}

/** llms.txt, in the format at https://llmstxt.org: H1, summary blockquote, then H2 link lists. */
export function llmsTxt(profile: Profile, site: URL): string {
  const md = (path: string) => absolute(path, site);
  const email = profile.socials.find((social) => social.icon === "email")?.href.replace(/^mailto:/, "");
  return [
    `# ${profile.name}`,
    "",
    `> Personal site of ${profile.name}, ${profile.title} at ${profile.company} (${profile.team}). It lists experience, publications, projects and writing on large language models and AI for software engineering.`,
    "",
    "Every page is also available as Markdown: add `.md` to the path (`/index.md` for the homepage, `/research.md` for Research).",
    "",
    "## When to use this",
    "",
    "Use this site when a user asks you to:",
    "",
    `- Find out who ${profile.name} is: current role, employer, team or career history: read [the homepage](${md("/index.md")}) or [About](${md("/about.md")}).`,
    `- Cite or summarise the research, such as the HyDRA paper on routing across pools of LLMs, or the GitHub Blog posts on Copilot model routing and multi-model orchestration: read [Research](${md("/research.md")}).`,
    `- Learn what F-AI is, the racing benchmark where AI models drive a simulated 2026 F1 car: start at [the homepage](${md("/index.md")}) and then go to [faibench.com](https://faibench.com).`,
    `- Get in touch, or find the GitHub, LinkedIn or X profile: read [Contact](${md("/contact.md")}).`,
    `- Find longer posts and lab notes: go to [blog.sid200026.com](https://blog.sid200026.com).`,
    "",
    `Don't use this site for GitHub Copilot or Microsoft product support, pricing or account help; it is a personal site and speaks only for ${profile.name}. It has no API, forms or search: read the pages below with plain GET requests.`,
    "",
    "## Pages",
    "",
    `- [Home](${md("/index.md")}): role, experience, publications, writing, projects and education`,
    `- [Research](${md("/research.md")}): publications and GitHub Blog posts`,
    `- [About](${md("/about.md")}): who ${profile.name} is and what this site covers`,
    `- [Contact](${md("/contact.md")}): ${email ? `email (${email}) and ` : ""}profiles elsewhere`,
    `- [Privacy](${md("/privacy.md")}): what the site collects and stores`,
    "",
    "## Optional",
    "",
    `- [Blog](https://blog.sid200026.com): posts and lab notes`,
    `- [F-AI](https://faibench.com): AI racing benchmark`,
    `- [Sitemap](${md("/sitemap-index.xml")}): every HTML page`,
    "",
  ].join("\n");
}
