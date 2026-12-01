import type { Post } from "@/data/types";

function PostEntry({ title, source, description, date, href }: Post) {
  return (
    <li className="border-t border-hairline py-6 first:border-t-0 first:pt-0 last:pb-0">
      <a href={href} target="_blank" rel="noreferrer" className="group block">
        <div className="mb-2 flex items-baseline justify-between gap-4 text-xs sm:text-[12.5px]">
          <span className="text-ink-muted">{source}</span>
          <span className="tabular-nums text-ink-dim">{date}</span>
        </div>
        <h3 className="flex items-start gap-2.5 text-sm font-medium leading-relaxed transition-colors duration-200 group-hover:text-ink-bright sm:text-[15px]">
          <span>{title}</span>
          <span aria-hidden className="mt-0.5 shrink-0 text-ink-dim">
            ↗
          </span>
        </h3>
        <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-ink-muted sm:text-[13.5px]">
          {description}
        </p>
      </a>
    </li>
  );
}

interface PostsProps {
  posts: Post[];
}

export function Posts({ posts }: PostsProps) {
  return (
    <ul>
      {posts.map((post) => (
        <PostEntry key={post.href} {...post} />
      ))}
    </ul>
  );
}
