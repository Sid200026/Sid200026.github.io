import { Fragment } from "react";
import type { Publication } from "@/data/types";
import { CopyIcon, RoutingDiagram } from "./icons";

function PublicationCard({
  title,
  identifier,
  date,
  href,
  authors,
  selfAuthor,
  pdf,
  bibtex,
  illustration,
}: Publication) {
  return (
    <article className="panel relative flex items-center gap-4 p-4 sm:px-6 sm:py-5">
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold tracking-normal text-live sm:text-xs">
          {identifier}
          <span className="block pt-1 font-normal text-ink-muted sm:inline sm:pt-0">
            <span aria-hidden className="hidden sm:inline">
              {" "}
              ·{" "}
            </span>
            {date}
          </span>
        </div>
        <h3 className="mt-4 mb-2 text-[15px] leading-normal font-semibold tracking-[-0.035em] text-pretty sm:mt-2.5 sm:text-[17px] sm:text-balance">
          <a href={href} className="transition-colors hover:text-live">
            {title}
          </a>
        </h3>
        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          {authors.map((author, index) => (
            <Fragment key={author}>
              {index > 0 && ", "}
              <span className={author === selfAuthor ? "font-semibold whitespace-nowrap text-ink" : undefined}>
                {author}
              </span>
            </Fragment>
          ))}
        </p>
        <div className="mt-4 flex flex-wrap gap-2 max-[370px]:[&>*]:px-1.5">
          <a href={href} className="action">
            Paper <span aria-hidden>↗</span>
          </a>
          {pdf && (
            <a href={pdf} className="action">
              <svg
                viewBox="0 0 16 16"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M3 1h6l4 4v10H3zM9 1v4h4M5.5 8h5m-5 3h4" />
              </svg>
              PDF
            </a>
          )}
          {bibtex && (
            <button type="button" hidden data-copy={bibtex} className="action">
              <CopyIcon className="size-3.5" />
              Copy BibTeX
            </button>
          )}
        </div>
      </div>
      {illustration === "routing" && (
        <RoutingDiagram className="absolute top-1.5 right-3 w-16 text-ink-muted min-[370px]:w-20 sm:static sm:w-1/4" />
      )}
    </article>
  );
}

export function Publications({ publications }: { publications: Publication[] }) {
  return (
    <div className="flex flex-col gap-4">
      {publications.map((publication) => (
        <PublicationCard key={publication.href} {...publication} />
      ))}
    </div>
  );
}
