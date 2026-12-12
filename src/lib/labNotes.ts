export interface BlogPost {
  title: string;
  url: string;
  date: string;
  datePrecision: "day" | "month";
  external: boolean;
}

export function recentPosts(feed: unknown, count: number): BlogPost[] {
  const posts = (feed as { posts?: BlogPost[] })?.posts;
  if (!Array.isArray(posts)) return [];
  return posts
    .filter(
      (post) =>
        typeof post?.title === "string" &&
        post.title.trim() &&
        typeof post.url === "string" &&
        post.url.startsWith("https://") &&
        URL.canParse(post.url) &&
        typeof post.date === "string" &&
        Number.isFinite(Date.parse(post.date)),
    )
    .slice(0, count);
}

export function postDate(post: Pick<BlogPost, "date" | "datePrecision">, now?: number) {
  const monthOnly = post.datePrecision === "month";
  const date = monthOnly ? post.date.slice(0, 7) : post.date;
  const absolute = new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: monthOnly ? undefined : "2-digit",
  });
  // Keep static markup accurate even when a deployment is months old.
  const days = now === undefined ? -1 : Math.floor((now - Date.parse(date)) / 86_400_000);
  const recent = !monthOnly && days >= 0 && days < 30;
  const label = !recent ? absolute : days === 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
  return { date, absolute, recent, label };
}
