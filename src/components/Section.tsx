import type { ReactNode } from "react";
import type { InlineLink } from "@/data/types";

interface SectionProps {
  id?: string;
  label: string;
  link?: InlineLink;
  children: ReactNode;
}

export function Section({ id, label, link, children }: SectionProps) {
  return (
    <section id={id} className="mt-9 scroll-mt-5 sm:mt-11">
      <div className="mb-4 flex items-center gap-2.5 sm:mb-[18px] sm:gap-4">
        <h2 className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] sm:text-xs">
          <span aria-hidden className="tracking-[-0.1em] text-live">
            //
          </span>
          {label}
        </h2>
        <span className="h-px flex-1 bg-hairline" />
        {link && (
          <a href={link.href} className="text-[11px] text-ink-muted transition-colors hover:text-live sm:text-xs">
            {link.text} <span aria-hidden>{link.href.startsWith("/") ? "→" : "↗"}</span>
          </a>
        )}
      </div>
      {children}
    </section>
  );
}
