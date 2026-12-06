import type { Project } from "@/data/types";

const thumbClass =
  "col-start-1 row-start-1 h-16 w-24 self-center rounded-[6px] border border-ink/10 object-cover shadow-thumb sm:row-span-2 sm:h-[120px] sm:w-[180px] sm:rounded-[8px]";

function ProjectRow({ title, tagline, href, linkLabel, thumbnail }: Project) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="grid grid-cols-[96px_1fr] gap-x-3.5 gap-y-3 p-4 transition-colors duration-200 hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-muted sm:grid-cols-[180px_1fr] sm:gap-x-6 sm:gap-y-1.5 sm:p-5"
    >
      {/* Decorative: the title next to it names the project. With a light version,
          each theme shows its own. */}
      <img
        src={thumbnail.dark}
        width={180}
        height={120}
        alt=""
        loading="lazy"
        className={thumbnail.light ? `${thumbClass} light:hidden` : thumbClass}
      />
      {thumbnail.light && (
        <img
          src={thumbnail.light}
          width={180}
          height={120}
          alt=""
          loading="lazy"
          className={`${thumbClass} hidden light:block`}
        />
      )}
      <div className="col-start-2 row-start-1 flex min-w-0 flex-col self-center leading-[1.45] sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 sm:self-end sm:leading-[inherit]">
        <h3 className="text-[15px] font-medium sm:text-base">{title}</h3>
        <span className="truncate text-[12.5px] text-ink-dim sm:text-[13px]">
          {linkLabel} <span aria-hidden>↗</span>
        </span>
      </div>
      <p className="col-span-2 row-start-2 text-pretty text-[13px] leading-relaxed text-ink-muted sm:col-span-1 sm:col-start-2 sm:self-start sm:text-sm">
        {tagline}
      </p>
    </a>
  );
}

interface ProjectListProps {
  projects: Project[];
}

/**
 * The homepage list: one row per project with a screenshot thumbnail and its tagline.
 * On phones the tagline drops below the thumbnail and title to use the full width.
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
