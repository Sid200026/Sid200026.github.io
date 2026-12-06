import type { Profile, ProsePage } from "@/data/types";
import { email } from "../data/pages.ts";

/** The X handle (e.g. "@Sid200026") from the profile's x link, if there is one. */
export function xHandle(profile: Profile): string | undefined {
  const link = profile.socials.find((social) => social.icon === "x");
  if (!link) return undefined;
  const user = new URL(link.href).pathname.split("/").find(Boolean);
  return user ? `@${user}` : undefined;
}

/**
 * schema.org structured data for the homepage: a ProfilePage about a Person.
 * Lets search engines tie the site to the name, role, employer and the
 * profiles listed in `sameAs`.
 */
/**
 * How to reach the person, for agents answering contact questions. The address
 * is the profile's location, city-level only, and is left out when unset.
 */
function contactDetails(profile: Profile, site: URL) {
  const { location } = profile;
  return {
    email: email(profile),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "personal",
      email: email(profile),
      url: new URL("/contact", site).href,
      availableLanguage: "en",
    },
    ...(location && {
      address: {
        "@type": "PostalAddress",
        addressLocality: location.locality,
        ...(location.region && { addressRegion: location.region }),
        addressCountry: location.country,
      },
    }),
  };
}

export function profilePageJsonLd(profile: Profile, site: URL) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: site.href,
    mainEntity: {
      "@type": "Person",
      "@id": new URL("/#person", site).href,
      name: profile.name,
      url: site.href,
      image: new URL(profile.avatar, site).href,
      description: profile.bio,
      jobTitle: profile.title,
      worksFor: { "@type": "Organization", name: profile.company },
      alumniOf: profile.education.map((entry) => ({
        "@type": "CollegeOrUniversity",
        name: entry.institution,
      })),
      sameAs: profile.socials
        .map((social) => social.href)
        .filter((href) => href.startsWith("https://")),
      ...contactDetails(profile, site),
    },
  };
}

const PAGE_TYPES: Record<ProsePage["path"], string> = {
  "/about": "AboutPage",
  "/contact": "ContactPage",
  "/privacy": "WebPage",
};

/** /about, /contact and /privacy: typed web pages about the homepage's Person. */
export function prosePageJsonLd(page: ProsePage, profile: Profile, site: URL) {
  const person = { "@id": new URL("/#person", site).href };
  return {
    "@context": "https://schema.org",
    "@type": PAGE_TYPES[page.path],
    url: new URL(page.path, site).href,
    name: page.title,
    description: page.description,
    ...(page.path === "/privacy"
      ? { about: person }
      : {
          mainEntity: {
            "@type": "Person",
            ...person,
            name: profile.name,
            url: site.href,
            ...contactDetails(profile, site),
          },
        }),
  };
}
