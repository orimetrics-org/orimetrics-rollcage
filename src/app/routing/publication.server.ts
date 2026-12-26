import type { OrganizationProfile, VehicleListing } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import type { LoaderFunctionArgs } from "react-router";

import { DOCUMENT_HEADERS, LIVE } from "@app/routing/headers";

import { isSafeSegment } from "@app/config/environment";

export const registeredOrigin = (api: SiteClient, profile: OrganizationProfile) => {
  const { company, website } = profile;
  return company.slug === api.organizationSlug &&
    company.name.trim() &&
    website.source === "registered" &&
    website.origin === api.origin
    ? api.origin
    : null;
};

export const readRegistration = async (api: SiteClient, signal: AbortSignal) => {
  if (!api.origin) {
    return null;
  }
  const profile = await api.organization.getProfile({ limit: 1, signal });
  const origin = registeredOrigin(api, profile);
  return origin ? { origin, name: profile.company.name.trim() } : null;
};

// An unavailable profile suppresses launch privileges without hiding public inventory.
export const optionalRegistration = async (api: SiteClient, request: Request, intake = false) => {
  if (!api.indexingEnabled && !intake) {
    return null;
  }
  try {
    return await readRegistration(api, request.signal);
  } catch (error) {
    if (request.signal.aborted) {
      throw error;
    }
    return null;
  }
};

export const listingPath = (api: SiteClient, item: VehicleListing) => {
  if (item.company.slug !== api.organizationSlug || !isSafeSegment(item.slug)) {
    throw new Error("Unexpected listing identity");
  }
  return "/vehicles/" + encodeURIComponent(item.slug);
};

export type PageRequest = Pick<LoaderFunctionArgs, "request" | "url">;

export const isDealershipSlug = (slug: string) => isSafeSegment(slug) && slug.length <= 200;

export const dealershipPath = (slug: string) => {
  if (!isDealershipSlug(slug)) {
    throw new Error("Unexpected dealership identity");
  }
  return "/dealerships/" + encodeURIComponent(slug);
};

export const publication = (
  api: SiteClient,
  { request, url }: PageRequest,
  name: string | undefined,
  origin: string | null,
  path: string,
) => {
  // Data requests update the destination page's metadata, but are never documents themselves.
  const raw = new URL(request.url);
  const isData = raw.pathname.endsWith(".data");
  const target = isData ? url : raw;
  const canonical =
    api.indexingEnabled && origin && target.pathname === path && !target.search
      ? origin + path
      : null;
  return {
    page: { name: name?.trim() || "Dealership", canonical },
    headers:
      canonical && !isData ? { ...DOCUMENT_HEADERS, "X-Robots-Tag": LIVE } : DOCUMENT_HEADERS,
  };
};
