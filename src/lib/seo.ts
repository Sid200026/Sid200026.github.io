import type { Profile } from "../data/types";
import { contactEmail } from "../data/pages.ts";

/** The X handle (e.g. "@Sid200026") from the profile's x link, if there is one. */
export function xHandle(profile: Profile): string | undefined {
  const link = profile.socials.find((social) => social.icon === "x");
  if (!link) return undefined;
  const user = new URL(link.href).pathname.split("/").find(Boolean);
  return user ? `@${user}` : undefined;
}

/**
 * schema.org Organization for the site itself: who runs it, how to contact
 * them and where they are. Agents read contactPoint and address to check that
 * the site is real before they recommend it.
 */
export function organizationJsonLd(profile: Profile, site: URL) {
  const email = contactEmail(profile);
  return {
    "@type": "Organization",
    "@id": new URL("/#organization", site).href,
    name: profile.name,
    alternateName: site.hostname,
    url: site.href,
    logo: new URL(profile.avatar, site).href,
    founder: { "@id": new URL("/#person", site).href },
    ...(email && { email }),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "general inquiries",
      ...(email && { email }),
      url: new URL("/contact", site).href,
      availableLanguage: "English",
    },
    ...(profile.location && {
      address: {
        "@type": "PostalAddress",
        addressLocality: profile.location.locality,
        ...(profile.location.region && { addressRegion: profile.location.region }),
        addressCountry: profile.location.country,
      },
    }),
    sameAs: profile.socials.map((social) => social.href).filter((href) => href.startsWith("https://")),
  };
}

/**
 * schema.org structured data for the homepage: the site's Organization first,
 * then a ProfilePage about a Person. Lets search engines and agents tie the
 * site to the name, role, employer, contact details and the profiles in `sameAs`.
 */
export function profilePageJsonLd(profile: Profile, site: URL) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(profile, site),
      {
        "@type": "ProfilePage",
        url: site.href,
        publisher: { "@id": new URL("/#organization", site).href },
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
        },
      },
    ],
  };
}
