import type { SiteClient } from "@app/config/environment.server";

import { validatedDealerships } from "@app/config/profiles.server";
import { siteClient } from "@app/config/environment.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import {
  dealershipPath,
  listingPath,
  readRegistration,
  registeredOrigin,
} from "@app/routing/publication.server";

const blocked = "User-agent: *\nDisallow: /\n";
const maxUrls = 50_000;

const directoryPaths = async (api: SiteClient, signal: AbortSignal) => {
  const paths = new Set(["/", "/vehicles", "/sell", "/dealerships"]);
  const capacity = maxUrls - paths.size;
  let offset = 0;
  let total: number | undefined;
  do {
    // The directory response also verifies registration before we read inventory.
    const profile = await api.organization.getProfile({ limit: 100, offset, signal });
    if (!registeredOrigin(api, profile)) {
      return null;
    }
    const page = validatedDealerships(api, profile, offset, 100);
    total ??= page.total;
    if (total > capacity || page.total !== total) {
      throw new Error("Inconsistent public dealership total");
    }
    for (const item of page.items) {
      const path = dealershipPath(item.slug);
      if (paths.has(path)) {
        throw new Error("Repeated dealership across directory pages");
      }
      paths.add(path);
    }
    offset += page.items.length;
  } while (offset < total);
  return paths;
};

const inventoryMap = async (
  api: SiteClient,
  paths: Set<string>,
  origin: string,
  signal: AbortSignal,
) => {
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
      if (paths.has(path)) {
        throw new Error("Repeated vehicle across inventory pages");
      }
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
    if (robots) {
      const registration = await readRegistration(api, signal);
      if (!registration) {
        return preview();
      }
      const { origin } = registration;
      return new Response(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, { headers });
    }
    const paths = await directoryPaths(api, signal);
    if (!paths) {
      return preview();
    }
    const xml = await inventoryMap(api, paths, api.origin, signal);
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
