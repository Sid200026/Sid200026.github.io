import type { Project } from "@/data/types";

function ProjectCard({ title, description, href, linkLabel, image }: Project) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="block overflow-hidden rounded-lg border border-hairline bg-gradient-to-b from-card-top to-card-bottom transition-colors duration-200 hover:border-edge"
    >
      <img
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        className="block h-auto w-full border-b border-hairline"
      />
      <div className="px-5 py-4 sm:px-6 sm:py-5">
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium sm:text-[15px]">{title}</h3>
          <span className="text-[12.5px] text-ink-dim">
            {linkLabel} <span aria-hidden>↗</span>
          </span>
        </div>
        <p className="text-[13px] leading-relaxed text-ink-muted sm:text-[13.5px]">{description}</p>
      </div>
    </a>
  );
}

interface ProjectsProps {
  projects: Project[];
}

/** /projects: every project as a full-width card. */
export function Projects({ projects }: ProjectsProps) {
  return (
    <div className="flex flex-col gap-4">
      {projects.map((project) => (
        <ProjectCard key={project.href} {...project} />
      ))}
    </div>
  );
}

function ProjectRow({ title, tagline, href, linkLabel, image }: Project) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="grid grid-cols-[60px_1fr] gap-x-3 gap-y-2.5 px-3.5 py-3.5 transition-colors duration-200 hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-muted sm:grid-cols-[104px_1fr] sm:gap-x-[18px] sm:gap-y-[3px] sm:px-[18px] sm:py-4"
    >
      {/* Decorative: the title next to it names the project. */}
      <img
        src={image.src}
        width={104}
        height={66}
        alt=""
        loading="lazy"
        className="col-start-1 row-start-1 h-10 w-[60px] self-center rounded-[5px] border border-hairline object-cover sm:row-span-2 sm:h-[66px] sm:w-[104px]"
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

/**
 * The homepage list: one row per project with a thumbnail and its tagline.
 * On phones the tagline drops below the thumbnail and title to use the full width.
 */
export function ProjectList({ projects }: ProjectsProps) {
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
