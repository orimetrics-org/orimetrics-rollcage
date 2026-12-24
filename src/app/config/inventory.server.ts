import type { VehicleListing, VehicleFilters } from "@orimetrics/sdk";

import { createHostedClient, createOrimetricsClient, OrimetricsError } from "@orimetrics/sdk";
import { data } from "react-router";
import { isSafeSegment } from "@app/config/environment";
import { getEnvironment } from "@app/config/environment.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

const client = () => {
  const { organizationSlug, inquiryOrigin, appraisalOrigin } = getEnvironment();
  if (!organizationSlug) {
    return null;
  }
  const baseUrl = process.env.ORIMETRICS_LOCAL_API;
  if (baseUrl && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/u.test(baseUrl)) {
    throw new Error("ORIMETRICS_LOCAL_API must be a loopback HTTP origin with a port.");
  }
  const api = baseUrl
    ? createOrimetricsClient({ organizationSlug, baseUrl })
    : createHostedClient(organizationSlug);
  return {
    organizationSlug,
    vehicles: api.vehicles,
    organization: api.organization,
    inquiryOrigin,
    appraisalOrigin,
  };
};

const photos = (
  api: NonNullable<ReturnType<typeof client>>,
  item: VehicleListing,
  detail: boolean,
) => {
  if (item.company.slug !== api.organizationSlug || !isSafeSegment(item.slug)) {
    throw new Error("Unexpected listing identity");
  }
  const cover = item.photos.find((photo) => photo.isCover) ?? item.photos[0];
  const preview = cover ? [cover] : [];
  const selected = detail ? item.photos : preview;
  return selected.map((photo) => ({
    src: api.vehicles.photoUrl(item.slug, photo.slug, detail ? "gallery" : "card"),
    alt: photo.altText || item.title,
  }));
};

const failed = (error: unknown, request: Request) => {
  if (request.signal.aborted) {
    throw error;
  }
  const headers = new Headers(DOCUMENT_HEADERS);
  if (error instanceof OrimetricsError && error.retryAfterMs) {
    headers.set("Retry-After", String(Math.ceil(error.retryAfterMs / 1000)));
  }
  return data({ state: "failed" as const }, { status: 503, headers });
};

const missing = (): never => {
  throw new Response(null, { status: 404, headers: DOCUMENT_HEADERS });
};

export const readVehicle = async (request: Request, slug: string) => {
  const api = client();
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  if (!isSafeSegment(slug)) {
    return missing();
  }
  try {
    const item = await api.vehicles.get(slug, { signal: request.signal });
    if (item.slug !== slug) {
      throw new Error("Unexpected vehicle");
    }
    const inquiryOrigin =
      item.interestRequestsEnabled && item.availability !== "sold" ? api.inquiryOrigin : null;
    return data(
      { state: "ready" as const, item, images: photos(api, item, true), inquiryOrigin },
      { headers: DOCUMENT_HEADERS },
    );
  } catch (error) {
    if (error instanceof OrimetricsError && error.status === 404) {
      return missing();
    }
    return failed(error, request);
  }
};

export const readCollection = async (request: Request, home = false) => {
  const api = client();
  if (!api) {
    return data(
      { state: "setup" as const },
      { status: home ? 200 : 503, headers: DOCUMENT_HEADERS },
    );
  }
  const params = new URL(request.url).searchParams;
  const search = params.get("q")?.trim();
  const condition = params.get("condition");
  const offset = Number(params.get("offset") ?? 0);
  if (
    !home &&
    (!Number.isInteger(offset) || offset < 0 || offset > 100000 || (search && search.length > 200))
  ) {
    return data({ state: "invalid" as const }, { status: 400, headers: DOCUMENT_HEADERS });
  }
  const filters: VehicleFilters = home
    ? { limit: 6 }
    : {
        limit: 12,
        offset,
        ...(search && { search }),
        ...(condition === "new" || condition === "used" ? { condition: [condition] } : {}),
      };
  try {
    const page = await api.vehicles.list(filters, { signal: request.signal });
    const cards = page.listings.map((item) => ({
      title: item.title,
      to: "/vehicles/" + encodeURIComponent(item.slug),
      subtitle: [item.dealership.name, item.dealership.city].filter(Boolean).join(" · "),
      price: "USD " + item.askingPriceUsd,
      label: item.availability,
      specifications: Object.entries(item.specifications)
        .filter(([, value]) => value != null && value !== "")
        .slice(0, 3)
        .map(([key, value]) => key.replace(/([A-Z])/gu, " $1") + " " + value),
      imageSrc: photos(api, item, false)[0]?.src ?? null,
      imageAlt: item.title,
    }));
    const link = (next: number) => {
      const query = new URLSearchParams();
      if (filters.search) {
        query.set("q", filters.search);
      }
      if (filters.condition?.[0]) {
        query.set("condition", filters.condition[0]);
      }
      query.set("offset", String(next));
      return "/vehicles?" + query.toString();
    };
    return data(
      {
        state: "ready" as const,
        cards,
        total: page.total,
        previous: page.offset ? link(Math.max(0, page.offset - page.limit)) : null,
        next:
          page.hasMore && page.offset + page.limit <= 100000
            ? link(page.offset + page.limit)
            : null,
      },
      { headers: DOCUMENT_HEADERS },
    );
  } catch (error) {
    return failed(error, request);
  }
};

export const readLocations = async (request: Request) => {
  const api = client();
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  const offset = Number(new URL(request.url).searchParams.get("offset") ?? 0);
  if (!Number.isInteger(offset) || offset < 0 || offset > 100000) {
    return missing();
  }
  try {
    const { company, contact, website, dealerships } = await api.organization.getProfile({
      offset,
      limit: 6,
      signal: request.signal,
    });
    const { items, limit, hasMore } = dealerships;
    if (
      company.slug !== api.organizationSlug ||
      dealerships.offset !== offset ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      items.length > limit ||
      new Set(items.map((item) => item.slug)).size !== items.length ||
      items.some((item) => !isSafeSegment(item.slug) || !item.name.trim())
    ) {
      throw new Error("Unexpected dealership page");
    }
    const origin =
      website.source === "registered" && website.origin === api.appraisalOrigin
        ? api.appraisalOrigin
        : null;
    return data(
      {
        state: "ready" as const,
        company,
        contact,
        origin,
        offset,
        locations: items.map(({ slug, name, city, contact }) => ({ slug, name, city, contact })),
        previous: offset ? Math.max(0, offset - limit) : null,
        next: hasMore && offset + limit <= 100000 ? offset + limit : null,
      },
      { headers: DOCUMENT_HEADERS },
    );
  } catch (error) {
    return failed(error, request);
  }
};
