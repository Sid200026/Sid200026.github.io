// Copy for the trust pages (/about, /contact, /privacy). Each page is rendered
// twice from this one source: as HTML by src/pages/<slug>.astro and as Markdown
// at /<slug>.md for agents. Paragraphs may hold inline [text](url) links.
import type { Profile } from "./types";

export interface PageSection {
  heading: string;
  paragraphs: string[];
}

export interface InfoPage {
  slug: "about" | "contact" | "privacy";
  title: string;
  description: string;
  sections: PageSection[];
}

/** The address from the profile's mailto link, if there is one. */
export function contactEmail(profile: Profile): string | undefined {
  const mail = profile.socials.find((social) => social.icon === "email");
  return mail?.href.replace(/^mailto:/, "");
}

function socialHref(profile: Profile, icon: string) {
  return profile.socials.find((social) => social.icon === icon)?.href;
}

export function infoPages(profile: Profile): InfoPage[] {
  const email = contactEmail(profile);
  const github = socialHref(profile, "github");
  const linkedin = socialHref(profile, "linkedin");
  const x = socialHref(profile, "x");
  const current = profile.companies[0];
  const roles = current.roles.map((role) => `${role.title} (${role.period.replace(/\s*—\s*$/, " to now")})`);
  const project = profile.projects[0];
  const publication = profile.publications[0];
  const school = profile.education[0];

  const about: InfoPage = {
    slug: "about",
    title: "About",
    description: `Who ${profile.name} is and what this site covers.`,
    sections: [
      {
        heading: "Who I am",
        paragraphs: [
          `I'm ${profile.name}. ${profile.bio}`,
          `My roles at ${current.name}, newest first: ${roles.join("; ")}.`,
        ],
      },
      {
        heading: "Work",
        paragraphs: [
          publication
            ? `My recent paper is [${publication.title}](${publication.href}), ${publication.identifier}, ${publication.date}.`
            : "",
          project ? `I also build [${project.title}](${project.href}): ${project.description}` : "",
          `I write about this work on the [GitHub Blog](/research) and on my own [blog](https://blog.sid200026.com).`,
        ].filter(Boolean),
      },
      {
        heading: "About this site",
        paragraphs: [
          `sid200026.com is my personal site: my experience, publications, projects and education, in one place. It is a static site with no accounts, ads or tracking. ${school ? `I studied ${school.degree} at ${school.institution} (${school.period}).` : ""}`,
          "To reach me, see [Contact](/contact). How this site handles data is on [Privacy](/privacy).",
        ],
      },
    ],
  };

  const contact: InfoPage = {
    slug: "contact",
    title: "Contact",
    description: `How to reach ${profile.name}.`,
    sections: [
      {
        heading: "Email",
        paragraphs: [
          email
            ? `The best way to reach me is email: [${email}](mailto:${email}). Write about my research, a publication, F-AI or a blog post, and include enough context for me to reply in one message.`
            : "Email is not listed on this site.",
        ],
      },
      {
        heading: "Elsewhere",
        paragraphs: [
          [
            github && `Code and open source work: [GitHub](${github}).`,
            linkedin && `Professional profile: [LinkedIn](${linkedin}).`,
            x && `Short updates: [X](${x}).`,
          ]
            .filter(Boolean)
            .join(" "),
          "Posts and research notes are on [blog.sid200026.com](https://blog.sid200026.com), and papers are listed on [Research](/research).",
        ],
      },
      {
        heading: "Before you write",
        paragraphs: [
          `This is a personal site, not a company: there is no support desk, sales team or phone line. Questions about ${profile.company} or ${profile.team} products should go to their official support channels.`,
        ],
      },
    ],
  };

  const privacy: InfoPage = {
    slug: "privacy",
    title: "Privacy",
    description: `What sid200026.com collects (almost nothing) and why.`,
    sections: [
      {
        heading: "What this site collects",
        paragraphs: [
          "Nothing about you is collected by this site. It is a set of static pages: there are no accounts, forms, cookies, analytics, ads or third-party trackers.",
          "The hosting provider that serves the pages receives the usual request details, such as your IP address, browser and the page you asked for, in order to deliver the site and keep it secure. Those logs are kept by the host under its own policy, not by me.",
        ],
      },
      {
        heading: "What stays in your browser",
        paragraphs: [
          'If you switch between light and dark themes, your choice is saved in your browser\'s localStorage under the key "theme". It never leaves your device, and clearing site data removes it.',
          "The homepage asks [blog.sid200026.com](https://blog.sid200026.com) for its list of recent posts, so your browser also sends a request there. Links to GitHub, LinkedIn, X and other sites take you to services with their own privacy policies.",
        ],
      },
      {
        heading: "Email and questions",
        paragraphs: [
          `If you email me${email ? ` at [${email}](mailto:${email})` : ""}, I use your address and message only to reply. Ask any privacy question the same way.`,
        ],
      },
    ],
  };

  return [about, contact, privacy];
}

export function infoPage(profile: Profile, slug: InfoPage["slug"]): InfoPage {
  return infoPages(profile).find((page) => page.slug === slug)!;
}
