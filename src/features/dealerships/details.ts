import type { PublicContact } from "@orimetrics/sdk";

export interface Business extends Pick<
  PublicContact,
  "address" | "publicPhone" | "publicEmail" | "whatsappNumber" | "whatsappMessage"
> {
  name: string;
  logo: string | null;
  primary: string | null;
  accent: string | null;
  social: { label: "Facebook" | "Instagram" | "TikTok" | "YouTube"; href: string }[];
}

export interface Branch extends Business {
  city: string | null;
  href: string;
  inventoryHref: string;
}

export const hasDirectContact = (business: Business) =>
  Boolean(business.publicPhone || business.publicEmail || business.whatsappNumber);

export const hasDetails = (business: Business) =>
  Boolean(business.address || hasDirectContact(business) || business.social.length);

// A branch may inherit the company's address in a different city.
export const addressCity = (location: Branch, company: Business) =>
  location.address === company.address ? null : location.city;

export const directions = (address: string, city?: string | null) => {
  const destination =
    city && !address.toLowerCase().includes(city.toLowerCase()) ? address + ", " + city : address;
  return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination);
};

export const directoryHref = (offset: number) =>
  offset ? "/dealerships?offset=" + offset : "/dealerships";
