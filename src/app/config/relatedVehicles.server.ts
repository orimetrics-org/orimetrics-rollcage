import type { VehicleListing } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import { serializeVehicleFilters } from "@orimetrics/sdk";
import { isDealershipSlug, isSafeSegment } from "@app/config/environment";
import { vehicleCard } from "@app/config/vehicleCard.server";
import { dealershipLabel } from "@features/inventory/index.inventory";

const cardLimit = 3;
type Match = { key: "vehicleType" | "brand" | "dealership"; value: string; label: string };

// Mirror Engine's public facet values so the inventory filter stays selected on arrival.
const normalized = (label: string) =>
  label
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .trim();

const matchFor = ({ specifications }: VehicleListing): Match | null => {
  for (const key of ["vehicleType", "brand"] as const) {
    const label = String(specifications[key] ?? "").trim();
    const value = normalized(label);
    if (value && value.length <= 500) {
      return { key, value, label };
    }
  }
  return null;
};

// Compare whole cents only. Grouping separators belong to the displayed price.
const cents = (price: string) => {
  const [whole, fraction = ""] = price.split(".");
  return Number(whole + fraction.padEnd(2, "0"));
};

const closestFirst = (source: VehicleListing) => {
  const price = cents(source.askingPriceUsd);
  const brand = normalized(String(source.specifications.brand ?? ""));
  const model = normalized(String(source.specifications.model ?? ""));
  const sameModel = (item: VehicleListing) =>
    Boolean(brand && model) &&
    normalized(String(item.specifications.brand ?? "")) === brand &&
    normalized(String(item.specifications.model ?? "")) === model;
  const distance = (item: VehicleListing) => Math.abs(cents(item.askingPriceUsd) - price);
  return (a: VehicleListing, b: VehicleListing) =>
    Number(sameModel(b)) - Number(sameModel(a)) || distance(a) - distance(b);
};

const candidates = async (
  api: SiteClient,
  source: VehicleListing,
  match: Match | null,
  signal: AbortSignal,
) => {
  if (!match) {
    return null;
  }
  try {
    const { key, value, label } = match;
    const filters = { [key]: [value] };
    const branch = key === "dealership";
    // A branch page can lose the current vehicle and all three similar vehicles.
    const limit = branch ? 1 + 2 * cardLimit : 12;
    const { listings } = await api.vehicles.list(
      { ...filters, limit, sort: "newest" },
      { signal, timeoutMs: 2000 },
    );
    const matches = listings.filter(
      (item) =>
        item.company.slug === api.organizationSlug &&
        item.slug !== source.slug &&
        isSafeSegment(item.slug) &&
        (item.availability === "available" || item.availability === "reserved") &&
        (key === "dealership"
          ? item.dealership.slug === value
          : normalized(String(item.specifications[key] ?? "")) === value),
    );
    if (!branch) {
      matches.sort(closestFirst(source));
    }
    return { label, branch, href: "/vehicles?" + serializeVehicleFilters(filters), matches };
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    // Each collection can fail without affecting the listing or the other collection.
    return null;
  }
};

export const relatedVehicles = async (
  api: SiteClient,
  source: VehicleListing,
  signal: AbortSignal,
) => {
  const { slug, name, city } = source.dealership;
  const [similar, branch] = await Promise.all([
    candidates(api, source, matchFor(source), signal),
    source.availability !== "sold" && isDealershipSlug(slug)
      ? candidates(
          api,
          source,
          { key: "dealership", value: slug, label: dealershipLabel({ name, city }) },
          signal,
        )
      : null,
  ]);
  const shown = new Set<string>();
  const select = (group: typeof similar) => {
    if (!group) {
      return null;
    }
    const { label, href, matches } = group;
    const cards = [];
    for (const item of matches) {
      if (shown.has(item.slug)) {
        continue;
      }
      // The branch is already named above its cards. Show what distinguishes each car.
      const { condition, vehicleType } = item.specifications;
      const subtitle = group.branch
        ? [condition, vehicleType].filter(Boolean).join(" · ")
        : undefined;
      try {
        cards.push(vehicleCard(api, item, subtitle));
        shown.add(item.slug);
      } catch {
        // An invalid photo reference should not hide the remaining vehicles.
        continue;
      }
      if (cards.length === cardLimit) {
        break;
      }
    }
    return cards.length ? { label, href, cards } : null;
  };
  return { similar: select(similar), dealership: select(branch) };
};
