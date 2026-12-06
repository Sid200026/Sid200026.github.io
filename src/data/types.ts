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
  /** One or two lines for the homepage list. At most 120 characters. */
  tagline: string;
  /** The full description, shown on /about and in the Markdown versions. */
  description: string;
  href: string;
  linkLabel: string;
  /**
   * 3:2 screenshot crops for the homepage list: 360×240, shown at up to 180×120.
   * `light` is the app in its own light theme, shown on the light theme here;
   * without one, `dark` shows on both.
   */
  thumbnail: { dark: string; light?: string };
  /** A large screenshot. Not shown while the homepage list is the only place projects appear. */
  image: { src: string; alt: string; width: number; height: number };
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
}

/** A public, coarse location: a city, never a street address. */
export interface Location {
  /** City, e.g. "Bengaluru". */
  locality: string;
  /** State or region, e.g. "Karnataka". */
  region?: string;
  /** ISO 3166-1 alpha-2 code, e.g. "IN". */
  country: string;
}

/** A paragraph with ordered `{link}` placeholders, filled from `links`. */
export interface Paragraph {
  text: string;
  links?: InlineLink[];
}

export interface ProseSection {
  heading: string;
  paragraphs: Paragraph[];
}

/** /about, /contact and /privacy: prose pages rendered as HTML and Markdown. */
export interface ProsePage {
  path: "/about" | "/contact" | "/privacy";
  title: string;
  /** Meta description and Markdown summary. */
  description: string;
  sections: ProseSection[];
}

export interface Profile {
  name: string;
  /**
   * Shown in structured data as the Person's address. Leave unset to publish
   * no location at all.
   */
  location?: Location;
  title: string;
  company: string;
  team: string;
  bio: string;
  avatar: string;
  socials: SocialLink[];
  /**
   * Easter egg: a shell command that prints a contact card from DNS TXT records
   * (set in the Azure DNS zone, not in this repo). Shown under the social links.
   */
  dnsCard?: string;
  companies: Company[];
  publications: Publication[];
  posts: Post[];
  projects: Project[];
  education: Education[];
}
