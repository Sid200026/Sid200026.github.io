// Copy for /about, /contact and /privacy. Each page is rendered twice from
// here: as HTML by src/components/ProsePage.astro and as Markdown by
// src/lib/markdown.ts, so the two never drift apart.
//
// Paragraphs use the same ordered `{link}` placeholders as role summaries.
// Facts that already live in profile.ts are read from it.
import type { Profile, ProsePage } from "./types";

/** Shown at the end of /privacy. Update it whenever that page changes. */
export const PRIVACY_UPDATED = "6 December 2026";

const SOURCE_REPO = "https://github.com/Sid200026/sid200026.github.io";
const GITHUB_PRIVACY =
  "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";

function social(profile: Profile, icon: string) {
  const link = profile.socials.find((entry) => entry.icon === icon);
  if (!link) throw new Error(`profile.socials has no "${icon}" link`);
  return link.href;
}

/** The address from the profile's mailto: link. */
export function email(profile: Profile): string {
  return social(profile, "email").replace(/^mailto:/, "");
}

export function prosePages(profile: Profile): ProsePage[] {
  const [publication] = profile.publications;
  const fai = profile.projects.find((entry) => entry.title === "F-AI")!;
  const [education] = profile.education;
  const currentRole = profile.companies.flatMap((company) => company.roles).find((role) => role.current);
  const address = email(profile);

  return [
    {
      path: "/about",
      title: "About",
      description: `Who ${profile.name} is: ${profile.title} at ${profile.company} on ${profile.team}, research on model routing and multi-model orchestration, and side projects.`,
      sections: [
        {
          heading: "Who I am",
          paragraphs: [
            {
              text: `I'm ${profile.name}, a ${profile.title} at ${profile.company}, working on ${profile.team}. My work is on large language models and AI for software engineering: getting good answers out of coding assistants at a sensible cost, and routing each request to a model that suits it.`,
            },
          ],
        },
        {
          heading: "Work",
          paragraphs: [
            {
              text: "Since July 2025 I've worked on {link} and {link} in GitHub Copilot.",
              links: currentRole?.summaryLinks,
            },
            {
              text: "Before that I was a software engineer on {link}, a managed Azure service for running Playwright browser tests at cloud scale. I joined Microsoft as an intern in January 2022, after a software engineering internship at NatWest Group in 2021.",
              links: [
                {
                  text: "Microsoft Playwright Testing",
                  href: "https://azure.microsoft.com/en-us/products/playwright-testing",
                },
              ],
            },
          ],
        },
        {
          heading: "Research and writing",
          paragraphs: [
            {
              text: `My paper {link} appeared in the ${publication.identifier} (${publication.date}). I also write about Copilot's model routing on the GitHub Blog, and collect those posts on {link}. Everything is listed on the {link} page.`,
              links: [
                { text: publication.title, href: publication.href },
                { text: "blog.sid200026.com", href: "https://blog.sid200026.com" },
                { text: "research", href: "/research/" },
              ],
            },
          ],
        },
        {
          heading: "Projects",
          paragraphs: profile.projects.map((project) => ({
            text: `${project.title} ({link}): ${project.description}`,
            links: [{ text: project.linkLabel, href: project.href }],
          })),
        },
        {
          heading: "Education and this site",
          paragraphs: [
            {
              text: `I studied at ${education.institution} (${education.degree}, ${education.period}).`,
            },
            {
              text: "This is my personal site, not a company or a product. It's a set of static pages with no accounts, forms or tracking, and its source is public on {link}.",
              links: [{ text: "GitHub", href: SOURCE_REPO }],
            },
          ],
        },
      ],
    },
    {
      path: "/contact",
      title: "Contact",
      description: `How to reach ${profile.name}: email, GitHub, LinkedIn and X.`,
      sections: [
        {
          heading: "Email",
          paragraphs: [
            {
              text: "Email is the most direct way to reach me: {link}. Questions about my papers, my GitHub Blog posts or F-AI are welcome, as are research and speaking invitations.",
              links: [{ text: address, href: `mailto:${address}` }],
            },
          ],
        },
        {
          heading: "Elsewhere",
          paragraphs: [
            {
              text: "My code and open-source contributions are on {link}. I'm also on {link} and on {link}, where my handle is @Sid200026.",
              links: [
                { text: "GitHub", href: social(profile, "github") },
                { text: "LinkedIn", href: social(profile, "linkedin") },
                { text: "X", href: social(profile, "x") },
              ],
            },
          ],
        },
        {
          heading: "Support questions",
          paragraphs: [
            {
              text: "I can't help with GitHub Copilot accounts, billing or product support. Those go to {link}, which can see your account and act on it. For F-AI results and races, start at {link}.",
              links: [
                { text: "GitHub Support", href: "https://support.github.com" },
                { text: fai.linkLabel, href: fai.href },
              ],
            },
          ],
        },
        {
          heading: "This site",
          paragraphs: [
            {
              text: "There is no contact form here, so nothing you type on this site is collected. The {link} explains what happens when you visit.",
              links: [{ text: "privacy page", href: "/privacy/" }],
            },
          ],
        },
      ],
    },
    {
      path: "/privacy",
      title: "Privacy",
      description: "How sid200026.com, its blog and Formula-AI count page views without cookies or visitor identifiers.",
      sections: [
        {
          heading: "Summary",
          paragraphs: [
            {
              text: "sid200026.com, blog.sid200026.com and faibench.com use a shared counter to keep daily totals of page views and referring sites. The counter uses no cookies or visitor identifiers.",
            },
          ],
        },
        {
          heading: "Page views",
          paragraphs: [
            {
              text: "Your browser sends the page path and the referring site's domain, if available, to the counter on blog.sid200026.com. It stores daily totals by website and path and by website and referring domain. It does not store IP addresses, browser details, query strings or full referring URLs. Only the site owner can see the totals.",
            },
            {
              text: "A flag in sessionStorage counts each page once per browser tab. The counter skips browsers with Do Not Track or Global Privacy Control enabled, as well as automated browsers.",
            },
          ],
        },
        {
          heading: "Hosting",
          paragraphs: [
            {
              text: "GitHub Pages serves sid200026.com. Microsoft Azure serves the blog, the counter and faibench.com. These services receive technical data such as your IP address and handle it under the {link} and the {link}.",
              links: [
                { text: "GitHub General Privacy Statement", href: GITHUB_PRIVACY },
                { text: "Microsoft Privacy Statement", href: "https://privacy.microsoft.com/privacystatement" },
              ],
            },
          ],
        },
        {
          heading: "Stored in your browser",
          paragraphs: [
            {
              text: "If you use the light/dark theme switch, your choice is saved in your browser's localStorage under the key \"theme\". It stays on your device, is never sent anywhere, and you can clear it from your browser's site settings.",
            },
          ],
        },
        {
          heading: "Requests to other sites",
          paragraphs: [
            {
              text: "Fonts and images come from this site. The Lab notes list on the homepage refreshes itself from {link}, my blog, so your browser makes one request there. Links to GitHub, LinkedIn, X, the GitHub Blog, the ACL Anthology and faibench.com lead to services with their own privacy policies.",
              links: [{ text: "blog.sid200026.com", href: "https://blog.sid200026.com/posts.json" }],
            },
          ],
        },
        {
          heading: "Email and changes",
          paragraphs: [
            {
              text: `If you email me, I use your message and address only to reply, and don't share them. This page changes when the site does, and its history is public in the {link}. Last updated: ${PRIVACY_UPDATED}.`,
              links: [{ text: "site's source", href: SOURCE_REPO }],
            },
          ],
        },
      ],
    },
  ];
}
