import type { Education } from "@/data/types";

interface EducationListProps {
  entries: Education[];
}

export function EducationList({ entries }: EducationListProps) {
  return (
    <div className="flex flex-col gap-6">
      {entries.map(({ institution, degree, period }) => (
        <div key={institution} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5">
          <span className="text-xs whitespace-nowrap text-ink-muted tabular-nums sm:w-[198px] sm:shrink-0 sm:pl-[33px]">
            {period}
          </span>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{institution}</h3>
            <p className="mt-1 font-sans text-sm tracking-normal text-ink-muted">{degree}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
