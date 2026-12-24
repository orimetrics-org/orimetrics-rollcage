import type { SiteClient } from "@app/config/environment.server";

import { siteClient } from "@app/config/environment.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { listingPath, readRegistration } from "@app/routing/publication.server";

const blocked = "User-agent: *\nDisallow: /\n";
const maxUrls = 50_000;

const inventoryMap = async (api: SiteClient, origin: string, signal: AbortSignal) => {
  const paths = new Set(["/", "/vehicles", "/sell"]);
  const capacity = maxUrls - paths.size;
  let offset = 0;
  let total: number | undefined;
  do {
    const page = await api.vehicles.list({ limit: 100, offset }, { signal });
    total ??= page.total;
    const hasNext = offset + page.listings.length < total;
    // Reject inconsistent pagination instead of returning a partial sitemap.
    if (
      !Number.isSafeInteger(total) ||
      total < 0 ||
      total > capacity ||
      page.total !== total ||
      page.offset !== offset ||
      !Number.isInteger(page.limit) ||
      page.limit < 1 ||
      page.limit > 100 ||
      page.listings.length !== Math.min(page.limit, total - offset) ||
      page.hasMore !== hasNext
    ) {
      throw new Error("Inconsistent public inventory page");
    }
    for (const item of page.listings) {
      const path = listingPath(api, item);
      if (item.availability !== "sold") {
        paths.add(path);
      }
    }
    offset += page.listings.length;
  } while (offset < total);

  const urls = Array.from(
    paths,
    (path) => `<url><loc>${(origin + path).replaceAll("&", "&amp;")}</loc></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
};

export const crawlerResponse = async (request: Request, kind: "robots" | "sitemap") => {
  const robots = kind === "robots";
  const headers = {
    ...DOCUMENT_HEADERS,
    "Content-Type": robots ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8",
  };
  const preview = () =>
    new Response(robots ? blocked : null, { status: robots ? 200 : 404, headers });
  try {
    const api = siteClient(request);
    const url = new URL(request.url);
    if (
      !api?.indexingEnabled ||
      !api.origin ||
      url.search ||
      url.pathname !== (robots ? "/robots.txt" : "/sitemap.xml")
    ) {
      return preview();
    }
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]);
    const registration = await readRegistration(api, signal);
    if (!registration) {
      return preview();
    }
    const { origin } = registration;
    if (robots) {
      return new Response(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, { headers });
    }
    const xml = await inventoryMap(api, origin, signal);
    if (!(await readRegistration(api, signal))) {
      return preview();
    }
    return new Response(xml, { headers });
  } catch (error) {
    if (request.signal.aborted) {
      throw error;
    }
    return new Response(robots ? blocked : null, { status: 503, headers });
  }
};
