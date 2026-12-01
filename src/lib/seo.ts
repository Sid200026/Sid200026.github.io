import type { Profile } from "@/data/types";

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
    },
  };
}
