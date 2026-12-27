import type { VehicleFilters, VehicleListing, VehiclePage } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { isSafeSegment } from "@app/config/environment";
import { listingPath } from "@app/routing/publication.server";
import { dealershipLabel, groupPrice } from "@features/inventory/index.inventory";

export const askingPrice = (item: VehicleListing) => {
  if (item.currency !== "USD" || !/^\d{1,10}(?:\.\d{1,2})?$/u.test(item.askingPriceUsd)) {
    throw new Error("Unexpected listing price");
  }
  return "USD " + groupPrice(item.askingPriceUsd);
};

export const photos = (api: SiteClient, item: VehicleListing, detail: boolean) => {
  const usable = item.photos.filter((photo) => isSafeSegment(photo.slug));
  const cover = usable.find((photo) => photo.isCover) ?? usable[0];
  const preview = cover ? [cover] : [];
  const selected = detail ? [...preview, ...usable.filter((photo) => photo !== cover)] : preview;
  return selected.map((photo) => ({
    src: api.vehicles.photoUrl(item.slug, photo.slug, detail ? "gallery" : "card"),
    alt: photo.altText?.trim() || item.title,
    ...(detail && { thumbnail: api.vehicles.photoUrl(item.slug, photo.slug, "thumbnail") }),
  }));
};

export const vehicleCard = (
  api: SiteClient,
  item: VehicleListing,
  subtitle = dealershipLabel(item.dealership),
) => {
  const cover = photos(api, item, false)[0];
  return {
    title: item.title,
    to: listingPath(api, item),
    subtitle,
    price: askingPrice(item),
    label: item.availability,
    specifications: cardSpecifications(item.specifications),
    imageSrc: cover?.src ?? null,
    imageAlt: cover?.alt ?? item.title,
  };
};

export const inventoryCards = (
  api: SiteClient,
  page: VehiclePage,
  filters: VehicleFilters,
  branch?: string,
) => {
  const { listings, total, offset, limit, sort, hasMore } = page;
  if (
    offset !== (filters.offset ?? 0) ||
    limit !== filters.limit ||
    sort !== (filters.sort ?? "newest") ||
    !Number.isSafeInteger(total) ||
    total < 0 ||
    listings.length !== Math.min(limit, Math.max(0, total - offset)) ||
    hasMore !== offset + listings.length < total ||
    new Set(listings.map((item) => item.slug)).size !== listings.length ||
    listings.some(
      (item) => item.availability === "sold" || (branch && item.dealership.slug !== branch),
    )
  ) {
    throw new Error("Unexpected inventory page");
  }
  return listings.map((item) => vehicleCard(api, item));
};
