import type { Project } from "@/data/types";

function ProjectRow({ title, tagline, href, linkLabel, icon }: Project) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="grid grid-cols-[44px_1fr] gap-x-3 gap-y-2.5 px-3.5 py-3.5 transition-colors duration-200 hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-muted sm:grid-cols-[56px_1fr] sm:gap-x-4 sm:gap-y-[3px] sm:px-[18px] sm:py-4"
    >
      {/* Decorative: the title next to it names the project. */}
      <img
        src={icon}
        width={56}
        height={56}
        alt=""
        loading="lazy"
        className="col-start-1 row-start-1 size-11 self-center rounded-[10px] border border-hairline sm:row-span-2 sm:size-14 sm:rounded-[12px]"
      />
      <div className="col-start-2 row-start-1 flex min-w-0 flex-col self-center leading-[1.45] sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 sm:self-start sm:leading-[inherit]">
        <h3 className="text-sm font-medium sm:text-[15px]">{title}</h3>
        <span className="truncate text-[12.5px] text-ink-dim">
          {linkLabel} <span aria-hidden>↗</span>
        </span>
      </div>
      <p className="col-span-2 row-start-2 text-pretty text-[13px] leading-relaxed text-ink-muted sm:col-span-1 sm:col-start-2 sm:text-[13.5px]">
        {tagline}
      </p>
    </a>
  );
}

interface ProjectListProps {
  projects: Project[];
}

/**
 * The homepage list: one row per project with its app icon and tagline.
 * On phones the tagline drops below the icon and title to use the full width.
 */
export function ProjectList({ projects }: ProjectListProps) {
  return (
    <ul className="divide-y divide-hairline overflow-hidden rounded-lg border border-hairline bg-gradient-to-b from-card-top to-card-bottom">
      {projects.map((project) => (
        <li key={project.href}>
          <ProjectRow {...project} />
        </li>
      ))}
    </ul>
  );
}
