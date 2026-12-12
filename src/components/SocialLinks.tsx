import type { SocialLink } from "@/data/types";
import { socialIcons } from "./icons";

export function SocialLinks({ links }: { links: SocialLink[] }) {
  return (
    <nav
      aria-label="Social profiles and email"
      className="flex flex-wrap gap-x-3 text-xs text-ink-soft min-[370px]:gap-x-5 min-[370px]:text-[12.5px] sm:gap-x-6 sm:text-[13.5px]"
    >
      {links.map(({ label, href, icon }) => {
        const Icon = socialIcons[icon];
        return (
          <a
            key={icon}
            href={href}
            className="inline-flex min-w-6 items-center gap-1.5 py-1.5 transition-colors hover:text-live sm:gap-2"
          >
            <Icon className="size-[15px]" />
            <span className={icon === "x" ? "sr-only" : undefined}>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
