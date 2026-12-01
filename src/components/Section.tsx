import type { ReactNode } from "react";
import type { InlineLink } from "@/data/types";

interface SectionProps {
  label: string;
  /** Optional link shown at the right end of the section heading. */
  link?: InlineLink;
  children: ReactNode;
}

export function Section({ label, link, children }: SectionProps) {
  return (
    <section className="mt-16">
      <div className="mb-7 flex items-baseline justify-between gap-4 border-b border-hairline pb-3">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">{label}</h2>
        {link && (
          <a
            href={link.href}
            className="text-[12px] text-ink-muted transition-colors duration-200 hover:text-ink"
          >
            {link.text} <span aria-hidden>→</span>
          </a>
        )}
      </div>
      {children}
    </section>
  );
}
