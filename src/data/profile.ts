import type { Profile } from "./types";

export const profile: Profile = {
  name: "Siddharth Singha Roy",
  title: "Research Scientist 2",
  company: "Microsoft",
  team: "GitHub Copilot",
  bio: "Research Scientist on the GitHub Copilot Science team at Microsoft, working on Large Language Models and AI for Software Engineering. Building intelligent systems to make developers more productive.",
  avatar: "/me.jpg",

  socials: [
    { label: "github", href: "https://github.com/Sid200026", icon: "github" },
    { label: "linkedin", href: "https://www.linkedin.com/in/sid200026", icon: "linkedin" },
    { label: "x", href: "https://x.com/Sid200026", icon: "x" },
    { label: "email", href: "mailto:siddharthsingharoy@gmail.com", icon: "email" },
  ],

  // Lines are TXT records on now.sid200026.com. Resolvers shuffle them, so each
  // starts with its own label (github=, whoami=, ...) and reads fine in any order.
  dnsCard: "dig +short TXT now.sid200026.com",

  companies: [
    {
      name: "Microsoft",
      period: "2022 — Present",
      roles: [
        {
          title: "Research Scientist 2",
          period: "Jul 2025 —",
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
      period: "2021",
      roles: [{ title: "Software Engineer Intern", period: "May — Jul" }],
    },
  ],

  publications: [
    {
      title: "HyDRA: Hybrid Dynamic Routing Architecture for Heterogeneous LLM Pools",
      authors: ["A. Garg", "S. Singha Roy", "S. Fu", "F. Brancasi", "J. Jang", "G. Cianci"],
      selfAuthor: "S. Singha Roy",
      identifier: "EMNLP 2026 Industry Track",
      date: "October 2026",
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
      thumbnail: { light: "/thumbs/fai-light.png", dark: "/thumbs/fai-dark.png" },
      image: {
        src: "/faibench.png",
        alt: "F-AI replay: a race car chasing a ghost car",
        width: 860,
        height: 418,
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
      thumbnail: { light: "/thumbs/feedforward-light.png", dark: "/thumbs/feedforward-dark.png" },
      image: {
        src: "/feedforward.png",
        alt: "Three Feedforward screens: a paper card, a trending Hacker News thread and a paper's details",
        width: 860,
        height: 418,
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
