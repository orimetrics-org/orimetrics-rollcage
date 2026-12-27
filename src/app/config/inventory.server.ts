import type { SiteClient } from "@app/config/environment.server";
import type { PageRequest } from "@app/routing/publication.server";

import { OrimetricsError } from "@orimetrics/sdk";
import { data, redirect } from "react-router";
import { isDealershipSlug, isSafeSegment } from "@app/config/environment";
import { askingPrice, inventoryCards, photos } from "@app/config/vehicleCard.server";
import { relatedVehicles } from "@app/config/relatedVehicles.server";
import { browseFilters, discoveryLinks } from "@app/config/browse.server";
import { siteClient } from "@app/config/environment.server";
import { optionalBranch, vehicleBranch } from "@app/config/profiles.server";
import { DEFAULT_NAME, SITE } from "@app/config/site";
import {
  listingPath,
  optionalCompany,
  publication,
  dealershipPath,
} from "@app/routing/publication.server";
import { failed, firstPage, missing } from "@app/routing/responses.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

const listingDetails = async (api: SiteClient, slug: string, signal: AbortSignal) => {
  const item = await api.vehicles.get(slug, { signal });
  if (item.slug !== slug) {
    throw new Error("Unexpected vehicle");
  }
  const path = listingPath(api, item);
  const [branch, related] = await Promise.all([
    vehicleBranch(api, item, path, signal),
    relatedVehicles(api, item, signal),
  ]);
  return { item, path, branch, related };
};

export const readVehicle = async (args: PageRequest, slug: string) => {
  const { request } = args;
  const api = siteClient(request);
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  if (!isSafeSegment(slug)) {
    return missing(request);
  }
  const company = optionalCompany(
    api,
    request.signal,
    api.indexingEnabled || Boolean(api.inquiryOrigin),
  );
  try {
    const [{ item, path, branch, related }, registration] = await Promise.all([
      listingDetails(api, slug, request.signal),
      company,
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
    const { title, description, availability, specifications, dealership } = item;
    const { name, city, address, publicPhone, publicEmail } = dealership;
    return data(
      {
        state: "ready" as const,
        page,
        brand: branch?.brand ?? registration?.brand ?? null,
        organization: api.organizationSlug,
        slug,
        item: {
          title,
          description,
          price: availability === "sold" ? null : askingPrice(item),
          availability,
          specifications,
          publishedAt: item.publishedAt,
          dealership: {
            name,
            city,
            address,
            publicPhone: availability === "sold" ? null : publicPhone,
            publicEmail: availability === "sold" ? null : publicEmail,
            whatsappNumber: branch?.whatsappNumber ?? null,
            whatsappMessage: branch?.whatsappMessage ?? null,
          },
          ...(availability !== "sold" &&
            isDealershipSlug(dealership.slug) && {
              dealershipHref: dealershipPath(dealership.slug),
            }),
        },
        images: photos(api, item, true),
        related,
        inquiryOrigin,
      },
      { headers },
    );
  } catch (error) {
    const brand = (await company)?.brand ?? null;
    if (error instanceof OrimetricsError && error.status === 404) {
      return missing(request, brand);
    }
    return failed(error, request, brand);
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
  const filters = home
    ? { limit: 3, sort: "newest" as const }
    : browseFilters(new URL(request.url).searchParams);
  const company = optionalCompany(api, request.signal, api.indexingEnabled);
  if (!filters) {
    return data(
      { state: "invalid" as const, brand: (await company)?.brand ?? null },
      { status: 400, headers: DOCUMENT_HEADERS },
    );
  }
  try {
    const slug = filters.dealership?.length === 1 ? filters.dealership[0] : null;
    const [page, registration, branch] = await Promise.all([
      api.vehicles.list(filters, { signal: request.signal }),
      company,
      slug ? optionalBranch(api, slug, request.signal) : null,
    ]);
    if (branch && branch.item.slug !== slug) {
      const query = new URLSearchParams(args.url.search);
      query.set("dealership", branch.item.slug);
      return redirect("/vehicles?" + query, { headers: DOCUMENT_HEADERS });
    }
    const cards = inventoryCards(api, page, filters, branch?.item.slug);
    if (page.offset && !cards.length) {
      return firstPage("/vehicles", args.url);
    }
    const brand = branch?.brand ?? registration?.brand ?? null;
    const companyName =
      brand?.name ||
      page.listings[0]?.company.name ||
      (SITE.name !== DEFAULT_NAME ? SITE.name : undefined);
    const { page: published, headers } = publication(
      api,
      args,
      companyName,
      registration?.origin ?? null,
      home ? "/" : "/vehicles",
    );
    return data(
      {
        state: "ready" as const,
        page: published,
        brand,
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
    return failed(error, request, (await company)?.brand ?? null);
  }
};
