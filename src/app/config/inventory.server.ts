import type { SiteClient } from "@app/config/environment.server";
import type { PageRequest } from "@app/routing/publication.server";
import type { VehicleListing } from "@orimetrics/sdk";

import { OrimetricsError } from "@orimetrics/sdk";
import { data } from "react-router";
import { isSafeSegment } from "@app/config/environment";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { browseFilters, discoveryLinks } from "@app/config/browse.server";
import { siteClient } from "@app/config/environment.server";
import { vehicleWhatsApp } from "@app/config/profiles.server";
import { DEFAULT_NAME, SITE } from "@app/config/site";
import {
  listingPath,
  optionalCompany,
  publication,
  dealershipPath,
  isDealershipSlug,
} from "@app/routing/publication.server";
import { failed, missing } from "@app/routing/responses.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

const photos = (api: SiteClient, item: VehicleListing, detail: boolean) => {
  const cover = item.photos.find((photo) => photo.isCover) ?? item.photos[0];
  const preview = cover ? [cover] : [];
  const selected = detail
    ? [...preview, ...item.photos.filter((photo) => photo !== cover)]
    : preview;
  return selected.map((photo) => ({
    src: api.vehicles.photoUrl(item.slug, photo.slug, detail ? "gallery" : "card"),
    alt: photo.altText?.trim() || item.title,
    ...(detail && { thumbnail: api.vehicles.photoUrl(item.slug, photo.slug, "thumbnail") }),
  }));
};

const listingDetails = async (api: SiteClient, slug: string, signal: AbortSignal) => {
  const item = await api.vehicles.get(slug, { signal });
  if (item.slug !== slug) {
    throw new Error("Unexpected vehicle");
  }
  const path = listingPath(api, item);
  const whatsapp = await vehicleWhatsApp(api, item, path, signal);
  return { item, path, whatsapp };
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
    const [{ item, path, whatsapp }, registration] = await Promise.all([
      listingDetails(api, slug, request.signal),
      api.origin && (api.indexingEnabled || api.inquiryOrigin)
        ? optionalCompany(api, { signal: request.signal })
        : null,
    ]);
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
          publishedAt: item.publishedAt,
          dealership: {
            name,
            city,
            address,
            publicPhone,
            publicEmail,
            whatsappNumber: whatsapp?.whatsappNumber ?? null,
            whatsappMessage: whatsapp?.whatsappMessage ?? null,
          },
          ...(availability !== "sold" &&
            isDealershipSlug(dealership.slug) && {
              dealershipHref: dealershipPath(dealership.slug),
            }),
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

export const vehicleCard = (api: SiteClient, item: VehicleListing) => {
  const cover = photos(api, item, false)[0];
  return {
    title: item.title,
    to: listingPath(api, item),
    subtitle: [item.dealership.name, item.dealership.city].filter(Boolean).join(" · "),
    price: "USD " + item.askingPriceUsd,
    label: item.availability,
    specifications: cardSpecifications(item.specifications),
    imageSrc: cover?.src ?? null,
    imageAlt: cover?.alt ?? item.title,
  };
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
  const filters = home
    ? { limit: 3, sort: "newest" as const }
    : browseFilters(new URL(request.url).searchParams);
  if (!filters) {
    return data({ state: "invalid" as const }, { status: 400, headers: DOCUMENT_HEADERS });
  }
  try {
    const verify = api.indexingEnabled && api.origin;
    const [page, registration] = await Promise.all([
      api.vehicles.list(filters, { signal: request.signal }),
      verify ? optionalCompany(api, { signal: request.signal }) : null,
    ]);
    let companyName = registration?.name || page.listings[0]?.company.name;
    if (!companyName && SITE.name !== DEFAULT_NAME) {
      companyName = SITE.name;
    } else if (!companyName && !verify) {
      companyName = (await optionalCompany(api, { signal: request.signal, timeoutMs: 2000 }))?.name;
    }
    const { page: published, headers } = publication(
      api,
      args,
      companyName,
      registration?.origin ?? null,
      home ? "/" : "/vehicles",
    );
    const cards = page.listings.map((item) => vehicleCard(api, item));
    return data(
      {
        state: "ready" as const,
        page: published,
        cards,
        total: page.total,
        discovery: home && cards.length ? discoveryLinks(page.facets) : null,
        inventory: home
          ? null
          : {
              filters,
              facets: page.facets,
              ranges: page.ranges,
              limit: page.limit,
              offset: page.offset,
              hasMore: page.hasMore,
              sort: page.sort,
            },
      },
      { headers },
    );
  } catch (error) {
    return failed(error, request);
  }
};
