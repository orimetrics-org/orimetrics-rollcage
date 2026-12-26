import type { VehicleListing } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { listingPath } from "@app/routing/publication.server";

export const photos = (api: SiteClient, item: VehicleListing, detail: boolean) => {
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

export const vehicleCard = (
  api: SiteClient,
  item: VehicleListing,
  subtitle = [item.dealership.name, item.dealership.city].filter(Boolean).join(" · "),
) => {
  const cover = photos(api, item, false)[0];
  return {
    title: item.title,
    to: listingPath(api, item),
    subtitle,
    price: "USD " + item.askingPriceUsd,
    label: item.availability,
    specifications: cardSpecifications(item.specifications),
    imageSrc: cover?.src ?? null,
    imageAlt: cover?.alt ?? item.title,
  };
};
