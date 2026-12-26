import type { OrganizationProfile, RequestOptions, VehicleListing } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import type { LoaderFunctionArgs } from "react-router";

import { DOCUMENT_HEADERS, LIVE } from "@app/routing/headers";

import { isDealershipSlug, isSafeSegment } from "@app/config/environment";
import { siteBrand } from "@app/config/branding.server";

export const registeredOrigin = (api: SiteClient, profile: OrganizationProfile) => {
  const { company, website } = profile;
  return company.slug === api.organizationSlug &&
    company.name.trim() &&
    website.source === "registered" &&
    website.origin === api.origin
    ? api.origin
    : null;
};

const readCompany = async (api: SiteClient, options: RequestOptions) => {
  const profile = await api.organization.getProfile({ limit: 1, ...options });
  const name = profile.company.name.trim();
  if (profile.company.slug !== api.organizationSlug || !name) {
    return null;
  }
  return { name, origin: registeredOrigin(api, profile), brand: siteBrand(api, profile) };
};

export const readRegistration = async (api: SiteClient, signal: AbortSignal) => {
  if (!api.origin) {
    return null;
  }
  const company = await readCompany(api, { signal });
  return company?.origin ? company : null;
};

// Branding is public, including on a preview with no registered website.
// Only an exact registration can supply the origin used by search or intake.
export const optionalCompany = async (
  api: SiteClient,
  signal: AbortSignal,
  verifyRegistration = false,
) => {
  try {
    // Preserve the SDK timeout for launch checks, bound optional branding reads.
    return await readCompany(
      api,
      api.origin && verifyRegistration ? { signal } : { signal, timeoutMs: 2000 },
    );
  } catch (error) {
    if (signal.aborted) {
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
