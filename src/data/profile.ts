import type { Profile } from "./types";

export const profile: Profile = {
  name: "Siddharth Singha Roy",
  title: "Research Scientist 2",
  company: "Microsoft",
  team: "GitHub Copilot",
  bio: "Research Scientist on the GitHub Copilot Science team at Microsoft, working on Large Language Models and AI for Software Engineering. Building intelligent systems to make developers more productive.",
  avatar: "/me.jpg",
  deskStatus: "Research @Github",

  socials: [
    { label: "GitHub", href: "https://github.com/Sid200026", icon: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sid200026", icon: "linkedin" },
    { label: "X", href: "https://x.com/Sid200026", icon: "x" },
    { label: "Email", href: "mailto:siddharthsingharoy@gmail.com", icon: "email" },
  ],

  // Lines are TXT records on now.sid200026.com. Resolvers shuffle them, so each
  // starts with its own label (github=, whoami=, ...) and reads fine in any order.
  dnsCard: "dig +short TXT now.sid200026.com",

  companies: [
    {
      name: "Microsoft",
      logo: "microsoft",
      period: "2022 — Present",
      roles: [
        {
          title: "Research Scientist 2",
          period: "Jul 2025 — Present",
          current: true,
          summary: "GitHub Copilot — {link} and {link}.",
          summaryLinks: [
            {
              text: "Copilot Fusion",
              href: "https://github.blog/ai-and-ml/github-copilot/project-hydrafusion-frontier-quality-via-multi-model-orchestration/",
            },
            {
              text: "auto-mode model routing",
              href: "https://github.blog/ai-and-ml/github-copilot/getting-more-from-each-token-how-copilot-improves-context-handling-and-model-routing/",
            },
          ],
        },
        {
          title: "Software Engineer 2",
          period: "2024 — 2025",
          summary: "{link} — a managed Azure service for running Playwright browser tests at cloud scale.",
          summaryLinks: [
            {
              text: "Microsoft Playwright Testing",
              href: "https://azure.microsoft.com/en-us/products/playwright-testing",
            },
          ],
        },
        { title: "Software Engineer", period: "2022 — 2024" },
        { title: "Software Development Intern", period: "Jan — Jun 2022" },
      ],
    },
    {
      name: "NatWest Group",
      logo: "natwest",
      period: "2021",
      roles: [{ title: "Software Engineer Intern", period: "May — Jul 2021" }],
    },
  ],

  publications: [
    {
      title: "HyDRA: Hybrid Dynamic Routing Architecture for Heterogeneous LLM Pools",
      authors: ["A. Garg", "S. Singha Roy", "S. Fu", "F. Brancasi", "J. Jang", "G. Cianci"],
      selfAuthor: "S. Singha Roy",
      identifier: "EMNLP 2026 Industry Track",
      date: "October 2026",
      illustration: "routing",
      pdf: "https://aclanthology.org/2026.emnlp-industry.82.pdf",
      bibtex: `@inproceedings{garg-etal-2026-hydra,
    title = "{H}y{DRA}: Hybrid Dynamic Routing Architecture for Heterogeneous {LLM} Pools",
    author = "Garg, Aashna  and
      Roy, Siddharth Singha  and
      Fu, Shengyu  and
      Brancasi, Federico  and
      Jang, Jinu  and
      Cianci, Giuseppe",
    editor = "Atanasova, Pepa  and
      Haffari, Gholamreza  and
      Wang, Minghan",
    booktitle = "Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing: Industry Track",
    month = oct,
    year = "2026",
    address = "Budapest, Hungary",
    publisher = "Association for Computational Linguistics",
    url = "https://aclanthology.org/2026.emnlp-industry.82/",
    doi = "10.18653/2026.emnlp-industry.82",
    pages = "1377--1402",
    ISBN = "979-8-89176-460-6"
}`,
      href: "https://aclanthology.org/2026.emnlp-industry.82/",
    },
  ],

  // Newest first.
  posts: [
    {
      title: "Copilot Fusion: #1 among coding agents, at one-third the cost",
      source: "GitHub Blog",
      description:
        "How Copilot Fusion chooses models, workflows, and reasoning effort turn by turn, and how Fusion Max ranked first on the Artificial Analysis Coding Agent Index.",
      date: "December 2026",
      isoDate: "2026-12-07",
      href: "https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/",
    },
    {
      title: "Project HydraFusion: Frontier quality via multi-model orchestration",
      source: "GitHub Blog",
      description:
        "Orchestrating several models on selective coding workflows to match a frontier baseline at lower estimated cost. Released as a research preview in GitHub Copilot.",
      date: "September 2026",
      isoDate: "2026-09-04",
      href: "https://github.blog/ai-and-ml/github-copilot/project-hydrafusion-frontier-quality-via-multi-model-orchestration/",
    },
    {
      title: "Getting more from each token: How Copilot improves context handling and model routing",
      source: "GitHub Blog",
      description:
        "How Copilot trims wasted context and routes each request to a suitable model, so the credits in a session go further.",
      date: "June 2026",
      isoDate: "2026-06",
      href: "https://github.blog/ai-and-ml/github-copilot/getting-more-from-each-token-how-copilot-improves-context-handling-and-model-routing/",
    },
  ],

  projects: [
    {
      title: "F-AI",
      tagline: "F1, for AI. A racing benchmark where AI models read live telemetry and chase the fastest clean lap.",
      description:
        "F1, for AI. A racing benchmark where AI models read live telemetry and control steering, throttle, braking and hybrid boost to set the fastest clean lap, in a simulator based on the 2026 F1 rules.",
      href: "https://faibench.com",
      linkLabel: "faibench.com",
      preview: "lap",
      image: {
        dark: "/thumbs/fai-dark.png",
        light: "/thumbs/fai-light.png",
        alt: "F-AI replay: a race car chasing a ghost car",
        width: 360,
        height: 240,
      },
    },
    {
      title: "Feedforward",
      tagline:
        "Doomscrolling, but for AI research. Papers, AI news and markets, one card at a time, personalized on your device.",
      description:
        "Doomscrolling, but for AI research. New papers, AI news and markets, one full-screen card at a time, refreshed every hour from 31 sources. It uses no LLM tokens, and personalization stays on your device.",
      href: "https://doomscroll.sid200026.com",
      linkLabel: "doomscroll.sid200026.com",
      image: {
        dark: "/thumbs/feedforward-dark.webp",
        light: "/thumbs/feedforward-light.webp",
        alt: "Feedforward’s Papers, For You and Markets feeds on three mobile screens",
        width: 900,
        height: 600,
      },
    },
  ],

  education: [
    {
      institution: "Vellore Institute of Technology",
      degree: "B.Tech, Computer Engineering",
      period: "2018 — 2022",
    },
  ],
};
