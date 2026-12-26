import type {
  OrganizationProfile,
  PublicBranding,
  PublicContact,
  PublicDealership,
} from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import type { PageRequest } from "@app/routing/publication.server";

import { OrimetricsError, serializeVehicleFilters } from "@orimetrics/sdk";
import { data, redirect } from "react-router";
import { siteClient } from "@app/config/environment.server";
import { isDealershipSlug } from "@app/config/environment";
import { publicBranding, siteBrand } from "@app/config/branding.server";
import {
  directContact,
  readBranchProfile,
  validatedDealerships,
} from "@app/config/profiles.server";
import { vehicleCard } from "@app/config/vehicleCard.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { dealershipPath, publication, registeredOrigin } from "@app/routing/publication.server";
import { errorBrand, failed, missing } from "@app/routing/responses.server";

const pageSize = 6;

const networks = [
  ["Facebook", "facebookUrl"],
  ["Instagram", "instagramUrl"],
  ["TikTok", "tiktokUrl"],
  ["YouTube", "youtubeUrl"],
] as const;

const business = (
  name: string,
  contact: PublicContact,
  branding: PublicBranding,
  logoUrl: () => string,
) => {
  const social = networks.flatMap(([label, key]) => {
    const href = contact[key];
    if (!href || !URL.canParse(href)) {
      return [];
    }
    const url = new URL(href);
    return url.protocol === "https:" && !url.username && !url.password
      ? [{ label, href: url.href }]
      : [];
  });
  return {
    name: name.trim(),
    ...directContact(contact),
    social,
    ...publicBranding(branding, logoUrl),
  };
};

const branch = (api: SiteClient, { slug, city, name, contact, branding }: PublicDealership) => ({
  ...business(name, contact, branding, () => api.dealerships.logoUrl(slug)),
  city: city?.trim() || null,
  href: dealershipPath(slug),
  inventoryHref: "/vehicles?" + serializeVehicleFilters({ dealership: [slug] }),
});

const directoryPage = async <T extends object>(
  args: PageRequest,
  path: "/sell" | "/dealerships",
  project: (api: SiteClient, profile: OrganizationProfile, origin: string | null) => T,
) => {
  const { request } = args;
  const api = siteClient(request);
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  const offsets = new URL(request.url).searchParams.getAll("offset");
  const offset = Number(offsets[0] ?? 0);
  if (offsets.length > 1 || !Number.isInteger(offset) || offset < 0 || offset > 100000) {
    return missing(request);
  }
  try {
    const profile = await api.organization.getProfile({
      offset,
      limit: pageSize,
      signal: request.signal,
    });
    const { limit, hasMore, total } = validatedDealerships(api, profile, offset, pageSize);
    const origin = registeredOrigin(api, profile);
    const { page, headers } = publication(api, args, profile.company.name, origin, path);
    return data(
      {
        state: "ready" as const,
        page,
        brand: siteBrand(api, profile),
        ...project(api, profile, origin),
        offset,
        total,
        previous: offset ? Math.max(0, offset - limit) : null,
        next: hasMore && offset + limit <= 100000 ? offset + limit : null,
      },
      { headers },
    );
  } catch (error) {
    return failed(error, request);
  }
};

export const readLocations = (args: PageRequest) =>
  directoryPage(args, "/sell", (api, profile, origin) => ({
    company: { name: profile.company.name, slug: profile.company.slug },
    contact: directContact(profile.contact),
    origin: api.appraisalOrigin ? origin : null,
    locations: profile.dealerships.items.map((item) => ({
      slug: item.slug,
      name: item.name,
      city: item.city,
      brand: siteBrand(api, profile, item),
      contact: directContact(item.contact),
    })),
  }));

export const readDirectory = (args: PageRequest) =>
  directoryPage(args, "/dealerships", (api, profile) => ({
    company: business(
      profile.company.name,
      profile.contact,
      profile.branding,
      api.organization.logoUrl,
    ),
    locations: profile.dealerships.items.map((item) => branch(api, item)),
  }));

const latestVehicles = async (api: SiteClient, slug: string, signal: AbortSignal) => {
  try {
    const { listings, total } = await api.vehicles.list(
      { dealership: [slug], limit: 3, sort: "newest" },
      { signal },
    );
    if (listings.some((item) => item.dealership.slug !== slug)) {
      return null;
    }
    return { cards: listings.map((item) => vehicleCard(api, item)), total };
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    // A listing outage must not hide the dealership's address or contact details.
    return null;
  }
};

export const readDealership = async (args: PageRequest, slug: string) => {
  const { request } = args;
  const api = siteClient(request);
  if (!api) {
    return data({ state: "setup" as const }, { status: 503, headers: DOCUMENT_HEADERS });
  }
  if (!isDealershipSlug(slug)) {
    return missing(request);
  }
  try {
    const { profile, item } = await readBranchProfile(api, slug, { signal: request.signal });
    const location = branch(api, item);
    if (slug !== item.slug) {
      // The public API resolves historical slugs to the current branch.
      if (item.path !== `/public/o/${api.organizationSlug}/d/${item.slug}/profile`) {
        throw new Error("Unexpected dealership alias");
      }
      return redirect(location.href + args.url.search, { status: 308, headers: DOCUMENT_HEADERS });
    }
    const origin = registeredOrigin(api, profile);
    const { page, headers } = publication(api, args, profile.company.name, origin, location.href);
    const inventory = await latestVehicles(api, slug, request.signal);
    return data(
      {
        state: "ready" as const,
        page,
        location,
        brand: siteBrand(api, profile, item),
        company: business(
          profile.company.name,
          profile.contact,
          profile.branding,
          api.organization.logoUrl,
        ),
        inventory,
      },
      { headers },
    );
  } catch (error) {
    if (error instanceof OrimetricsError && error.status === 404) {
      return missing(request);
    }
    return failed(error, request, await errorBrand(request));
  }
};
