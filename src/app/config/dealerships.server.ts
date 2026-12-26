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
import { vehicleCard } from "@app/config/inventory.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import {
  dealershipPath,
  isDealershipSlug,
  publication,
  registeredOrigin,
} from "@app/routing/publication.server";
import { failed, missing } from "@app/routing/responses.server";

const pageSize = 6;

export const validatedDealerships = (
  api: SiteClient,
  profile: OrganizationProfile,
  offset: number,
  limit: number,
) => {
  const { company, dealerships } = profile;
  const { items, total, hasMore } = dealerships;
  if (
    company.slug !== api.organizationSlug ||
    !company.name.trim() ||
    dealerships.offset !== offset ||
    dealerships.limit !== limit ||
    !Number.isSafeInteger(total) ||
    total < 0 ||
    items.length !== Math.min(limit, Math.max(0, total - offset)) ||
    hasMore !== offset + items.length < total ||
    new Set(items.map((item) => item.slug)).size !== items.length ||
    items.some((item) => !isDealershipSlug(item.slug) || !item.name.trim())
  ) {
    throw new Error("Unexpected dealership page");
  }
  return dealerships;
};

const directContact = ({ address, publicEmail, publicPhone, whatsappNumber }: PublicContact) => ({
  address: address?.trim() || null,
  publicEmail: publicEmail?.trim() || null,
  publicPhone: publicPhone?.trim() || null,
  whatsappNumber:
    whatsappNumber && /^\+[1-9]\d{1,14}$/u.test(whatsappNumber) ? whatsappNumber : null,
});

const networks = [
  ["Facebook", "facebookUrl"],
  ["Instagram", "instagramUrl"],
  ["TikTok", "tiktokUrl"],
  ["YouTube", "youtubeUrl"],
] as const;

const displayColor = (color: string | null) =>
  color && /^#[0-9a-f]{6}$/iu.test(color) ? color : null;

const business = (
  name: string,
  contact: PublicContact,
  branding: PublicBranding,
  logoUrl: () => string,
) => {
  const message = contact.whatsappMessage?.trim();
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
    // A profile has no vehicle context to fill listing-specific message templates.
    whatsappMessage: message && !message.includes("{{") ? message : null,
    social,
    logo: branding.logo ? logoUrl() : null,
    primary: displayColor(branding.primaryColor),
    accent: displayColor(branding.accentColor),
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
    return missing();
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
  directoryPage(args, "/sell", (api, { company, contact, dealerships }, origin) => ({
    company: { name: company.name, slug: company.slug },
    contact: directContact(contact),
    origin: api.appraisalOrigin ? origin : null,
    locations: dealerships.items.map(({ slug, name, city, contact }) => ({
      slug,
      name,
      city,
      contact: directContact(contact),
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
    return missing();
  }
  try {
    const profile = await api.dealerships.getProfile(slug, { signal: request.signal });
    const { items, total } = validatedDealerships(api, profile, 0, 1);
    const item = items[0];
    if (!item || total !== 1) {
      throw new Error("Unexpected dealership profile");
    }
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
      return missing();
    }
    return failed(error, request);
  }
};
