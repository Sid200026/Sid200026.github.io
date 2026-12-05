export type SocialIcon = "github" | "linkedin" | "x" | "email";

export interface SocialLink {
  label: string;
  href: string;
  icon: SocialIcon;
}

export interface InlineLink {
  text: string;
  href: string;
}

export interface Role {
  title: string;
  period: string;
  summary?: string;
  summaryLinks?: InlineLink[];
  current?: boolean;
}

export interface Company {
  name: string;
  period: string;
  roles: Role[];
}

export interface Publication {
  title: string;
  authors: string[];
  selfAuthor: string;
  identifier: string;
  date: string;
  href: string;
}

export interface Post {
  title: string;
  /** Where it was published, e.g. "GitHub Blog". */
  source: string;
  description: string;
  date: string;
  /** "2026-09-04", or "2026-06" when only the month is known. Sorts the Lab notes fallback. */
  isoDate: string;
  href: string;
}

export interface Project {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  image: { src: string; alt: string; width: number; height: number };
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
}

/** Where to say you are, for the Organization address in the homepage's JSON-LD. */
export interface Location {
  /** City, e.g. "Bengaluru". */
  locality: string;
  /** State or region, e.g. "Karnataka". */
  region?: string;
  /** ISO 3166-1 alpha-2 country code, e.g. "IN". */
  country: string;
}

export interface Profile {
  name: string;
  title: string;
  company: string;
  team: string;
  bio: string;
  avatar: string;
  /** Optional. Published in the homepage's JSON-LD as a PostalAddress when set. */
  location?: Location;
  socials: SocialLink[];
  companies: Company[];
  publications: Publication[];
  posts: Post[];
  projects: Project[];
  education: Education[];
}
