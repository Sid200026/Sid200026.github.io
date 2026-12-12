import type { Company, Role } from "@/data/types";
import { MicrosoftIcon, NatWestIcon } from "./icons";
import { RoleSummary } from "./RoleSummary";

const logos = { microsoft: MicrosoftIcon, natwest: NatWestIcon };

function RoleEntry({ title, period, summary, summaryLinks, current }: Role) {
  return (
    <li className="relative pb-3.5 pl-[18px] last:pb-0 not-last:before:absolute not-last:before:top-3 not-last:before:-bottom-3 not-last:before:left-0 not-last:before:w-px not-last:before:bg-hairline sm:pl-6">
      <span
        className={`absolute top-2 -left-[3px] size-[7px] rounded-full ring-4 ${current ? "bg-live ring-live/15" : "bg-ink-muted ring-canvas"}`}
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h4 className="text-[13px] sm:text-[14.5px]">{title}</h4>
        <span className="text-[11.5px] text-ink-muted tabular-nums sm:text-xs">{period}</span>
      </div>
      {summary && <RoleSummary summary={summary} links={summaryLinks} />}
    </li>
  );
}

function CompanyEntry({ name, period, roles, logo }: Company) {
  const Logo = logo && logos[logo];
  return (
    <article className="mb-6 last:mb-0">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight sm:text-base">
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
