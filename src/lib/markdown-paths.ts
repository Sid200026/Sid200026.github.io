// Paths for the Markdown versions of pages. Every page in src/pages has a
// twin endpoint at /<page>.md; BaseLayout links each page to its twin.

/** The Markdown twin of a page path: "/" → "/index.md", "/research/" → "/research.md". */
export function markdownPath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/index.md" : `${trimmed}.md`;
}

/** True for paths that name a file (an asset, llms.txt, a .md twin) rather than a page. */
export function isFilePath(pathname: string): boolean {
  return /\.[a-z0-9]+$/i.test(pathname.split("/").pop() ?? "");
}
