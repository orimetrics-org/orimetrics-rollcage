import type {
  OrganizationProfile,
  PublicContact,
  RequestOptions,
  VehicleListing,
} from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import { siteBrand } from "@app/config/branding.server";
import { isDealershipSlug } from "@app/config/environment";
import { registeredOrigin } from "@app/routing/publication.server";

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

export const readBranchProfile = async (api: SiteClient, slug: string, options: RequestOptions) => {
  const profile = await api.dealerships.getProfile(slug, options);
  const { items, total } = validatedDealerships(api, profile, 0, 1);
  const item = items[0];
  if (!item || total !== 1) {
    throw new Error("Unexpected dealership profile");
  }
  // Engine resolves old slugs. Only accept a new identity with its canonical profile path.
  if (
    item.slug !== slug &&
    item.path !== `/public/o/${api.organizationSlug}/d/${item.slug}/profile`
  ) {
    throw new Error("Unexpected dealership alias");
  }
  return { profile, item };
};

interface ListingMessage {
  vehicleTitle: string;
  price: string;
  vehicleUrl: string | null;
}

// Only expand complete, known markers in the original greeting, never in substituted text.
const greeting = (template: string | null, listing?: ListingMessage) => {
  const message = template?.trim();
  if (!message) {
    return null;
  }
  const markers = /\{\{(vehicleTitle|price|vehicleUrl)\}\}/gu;
  if (/[{}]/u.test(message.replace(markers, ""))) {
    return null;
  }
  if (!listing) {
    return message.includes("{{") ? null : message;
  }
  if (!listing.vehicleUrl && message.includes("{{vehicleUrl}}")) {
    return null;
  }
  return message.replace(markers, (_, key: keyof ListingMessage) => listing[key] ?? "");
};

const whatsApp = ({ whatsappNumber, whatsappMessage }: PublicContact, listing?: ListingMessage) => {
  const number =
    whatsappNumber && /^\+[1-9]\d{1,14}$/u.test(whatsappNumber) ? whatsappNumber : null;
  return {
    whatsappNumber: number,
    whatsappMessage: number ? greeting(whatsappMessage, listing) : null,
  };
};

export const directContact = (contact: PublicContact) => ({
  address: contact.address?.trim() || null,
  publicEmail: contact.publicEmail?.trim() || null,
  publicPhone: contact.publicPhone?.trim() || null,
  ...whatsApp(contact),
});

export const optionalBranch = async (api: SiteClient, slug: string, signal: AbortSignal) => {
  if (!isDealershipSlug(slug)) {
    return null;
  }
  try {
    const { profile, item } = await readBranchProfile(api, slug, { signal, timeoutMs: 2000 });
    return { profile, item, brand: siteBrand(api, profile, item) };
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    // A missing branch cannot take published inventory offline.
    return null;
  }
};

export const vehicleBranch = async (
  api: SiteClient,
  listing: VehicleListing,
  path: string,
  signal: AbortSignal,
) => {
  if (listing.availability === "sold") {
    return null;
  }
  const branch = await optionalBranch(api, listing.dealership.slug, signal);
  if (!branch || branch.item.slug !== listing.dealership.slug) {
    return null;
  }
  const origin = registeredOrigin(api, branch.profile);
  return {
    brand: branch.brand,
    ...whatsApp(branch.item.contact, {
      vehicleTitle: listing.title,
      price: "USD " + listing.askingPriceUsd,
      vehicleUrl: origin ? origin + path : null,
    }),
  };
};
