import type { Company, Role } from "@/data/types";
import { MicrosoftIcon, NatWestIcon } from "./icons";
import { RoleSummary } from "./RoleSummary";

const logos = { microsoft: MicrosoftIcon, natwest: NatWestIcon };

function RoleEntry({ title, period, summary, summaryLinks, current }: Role) {
  return (
    <li className="relative flex flex-col gap-x-5 gap-y-1 pb-5 pl-5 last:pb-0 not-last:before:absolute not-last:before:top-3 not-last:before:-bottom-3 not-last:before:left-0 not-last:before:w-px not-last:before:bg-hairline sm:flex-row sm:pl-6">
      <span
        className={`absolute top-2 -left-[3px] size-[7px] rounded-full ring-4 ${current ? "bg-live ring-live/15" : "bg-ink-muted ring-canvas"}`}
      />
      <span className="text-[11.5px] leading-6 text-ink-muted tabular-nums sm:w-[165px] sm:shrink-0 sm:text-xs">
        {period}
      </span>
      <div>
        <h4 className="font-sans text-base leading-6 font-medium tracking-[-0.015em]">{title}</h4>
        {summary && <RoleSummary summary={summary} links={summaryLinks} />}
      </div>
    </li>
  );
}

function CompanyEntry({ name, period, roles, logo }: Company) {
  const Logo = logo && logos[logo];
  return (
    <article className="mb-8 last:mb-0">
      <div className="mb-4 flex flex-wrap items-center gap-x-4">
        <h3 className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          {Logo && <Logo className="size-[19px]" />}
          {name}
        </h3>
        <span className="text-[11.5px] text-ink-muted tabular-nums sm:text-xs">{period}</span>
      </div>
      <ul className="ml-[9px]">
        {roles.map((role) => (
          <RoleEntry key={role.title} {...role} />
        ))}
      </ul>
    </article>
  );
}

export function Experience({ companies }: { companies: Company[] }) {
  return companies.map((company) => <CompanyEntry key={company.name} {...company} />);
}
