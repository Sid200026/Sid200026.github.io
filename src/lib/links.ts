import type { InlineLink } from "@/data/types";

export const LINK_PLACEHOLDER = "{link}";

export type Segment = string | InlineLink;

/**
 * Splits text with ordered `{link}` placeholders into plain strings and links,
 * so the same copy can be rendered as HTML and as Markdown. A placeholder with
 * no matching link is dropped.
 */
export function splitLinks(text: string, links: InlineLink[] = []): Segment[] {
  const pieces = text.split(LINK_PLACEHOLDER);
  const segments: Segment[] = [];
  pieces.forEach((piece, index) => {
    if (piece) segments.push(piece);
    if (index < pieces.length - 1 && links[index]) segments.push(links[index]);
  });
  return segments;
}
