import type { SiteClient } from "@app/config/environment.server";
import type { PageRequest } from "@app/routing/publication.server";
import type { VehicleListing, VehicleFilters, OrganizationProfile } from "@orimetrics/sdk";

import { OrimetricsError } from "@orimetrics/sdk";
import { data } from "react-router";
import { isSafeSegment } from "@app/config/environment";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { siteClient } from "@app/config/environment.server";
import {
  listingPath,
  optionalRegistration,
  publication,
  registeredOrigin,
} from "@app/routing/publication.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

const photos = (api: SiteClient, item: VehicleListing, detail: boolean) => {
  const cover = item.photos.find((photo) => photo.isCover) ?? item.photos[0];
  const preview = cover ? [cover] : [];
  const selected = detail
    ? [...preview, ...item.photos.filter((photo) => photo !== cover)]
    : preview;
  return selected.map((photo) => ({
    src: api.vehicles.photoUrl(item.slug, photo.slug, detail ? "gallery" : "card"),
    alt: photo.altText || item.title,
    ...(detail && { thumbnail: api.vehicles.photoUrl(item.slug, photo.slug, "card") }),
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

export const readVehicle = async (args: PageRequest, slug: string) => {
  const { request } = args;
  const api = siteClient(request);
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  if (!isSafeSegment(slug)) {
    return missing();
  }
  try {
    const [item, registration] = await Promise.all([
      api.vehicles.get(slug, { signal: request.signal }),
      optionalRegistration(api, request, Boolean(api.inquiryOrigin)),
    ]);
    if (item.slug !== slug) {
      throw new Error("Unexpected vehicle");
    }
    const path = listingPath(api, item);
    const origin = item.availability === "sold" ? null : (registration?.origin ?? null);
    const inquiryOrigin = item.interestRequestsEnabled && api.inquiryOrigin ? origin : null;
    const { page, headers } = publication(
      api,
      args,
      registration?.name || item.company.name,
      origin,
      path,
    );
    const { title, description, askingPriceUsd, availability, specifications, dealership } = item;
    const { name, city, address, publicPhone, publicEmail } = dealership;
    return data(
      {
        state: "ready" as const,
        page,
        organization: api.organizationSlug,
        slug,
        item: {
          title,
          description,
          askingPriceUsd,
          availability,
          specifications,
          dealership: { name, city, address, publicPhone, publicEmail },
        },
        images: photos(api, item, true),
        inquiryOrigin,
      },
      { headers },
    );
  } catch (error) {
    if (error instanceof OrimetricsError && error.status === 404) {
      return missing();
    }
    return failed(error, request);
  }
};

export const readCollection = async (args: PageRequest, home = false) => {
  const { request } = args;
  const api = siteClient(request);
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
    const [page, registration] = await Promise.all([
      api.vehicles.list(filters, { signal: request.signal }),
      optionalRegistration(api, request),
    ]);
    const { page: published, headers } = publication(
      api,
      args,
      registration?.name || page.listings[0]?.company.name,
      registration?.origin ?? null,
      home ? "/" : "/vehicles",
    );
    const cards = page.listings.map((item) => ({
      title: item.title,
      to: listingPath(api, item),
      subtitle: [item.dealership.name, item.dealership.city].filter(Boolean).join(" · "),
      price: "USD " + item.askingPriceUsd,
      label: item.availability,
      specifications: cardSpecifications(item.specifications),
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
        page: published,
        cards,
        total: page.total,
        previous: page.offset ? link(Math.max(0, page.offset - page.limit)) : null,
        next:
          page.hasMore && page.offset + page.limit <= 100000
            ? link(page.offset + page.limit)
            : null,
      },
      { headers },
    );
  } catch (error) {
    return failed(error, request);
  }
};

const publicContact = ({
  address,
  publicEmail,
  publicPhone,
  whatsappNumber,
}: OrganizationProfile["contact"]) => ({ address, publicEmail, publicPhone, whatsappNumber });

export const readLocations = async (args: PageRequest) => {
  const { request } = args;
  const api = siteClient(request);
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  const offset = Number(new URL(request.url).searchParams.get("offset") ?? 0);
  if (!Number.isInteger(offset) || offset < 0 || offset > 100000) {
    return missing();
  }
  try {
    const profile = await api.organization.getProfile({
      offset,
      limit: 6,
      signal: request.signal,
    });
    const { company, contact, dealerships } = profile;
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
    const origin = registeredOrigin(api, profile);
    const { page, headers } = publication(api, args, company.name, origin, "/sell");
    return data(
      {
        state: "ready" as const,
        page,
        company: { name: company.name, slug: company.slug },
        contact: publicContact(contact),
        origin: api.appraisalOrigin ? origin : null,
        offset,
        locations: items.map(({ slug, name, city, contact }) => ({
          slug,
          name,
          city,
          contact: publicContact(contact),
        })),
        previous: offset ? Math.max(0, offset - limit) : null,
        next: hasMore && offset + limit <= 100000 ? offset + limit : null,
      },
      { headers },
    );
  } catch (error) {
    return failed(error, request);
  }
};
