import { DOCUMENT_HEADERS } from "@app/routing/headers";

export const loader = () =>
  new Response("User-agent: *\nDisallow: /\n", {
    headers: { ...DOCUMENT_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
  });
