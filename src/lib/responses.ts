// Build-time endpoint responses. The status and headers apply to `astro dev`
// and server output; in the static build only the body is written to dist.
export const markdownResponse = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/markdown; charset=utf-8" } });

export const textResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
