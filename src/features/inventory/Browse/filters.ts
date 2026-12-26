import type { VehicleFacetKey, VehicleFilters, VehiclePage, VehicleSort } from "@orimetrics/sdk";
import { serializeVehicleFilters, updateVehicleFilters } from "@orimetrics/sdk";

export const facets = {
  condition: "Condition",
  brand: "Brand",
  model: "Model",
  vehicleType: "Vehicle type",
  fuelType: "Fuel type",
  transmission: "Transmission",
  availability: "Availability",
  city: "City",
  dealership: "Dealership",
} satisfies Record<VehicleFacetKey, string>;

export const ranges = {
  priceUsd: { label: "Price", unit: "USD", min: "priceMin", max: "priceMax" },
  year: { label: "Year", unit: "", min: "yearMin", max: "yearMax" },
  mileageKm: { label: "Mileage", unit: "km", min: "mileageMinKm", max: "mileageMaxKm" },
} as const;

export const sorts = {
  newest: "Recently listed",
  price_asc: "Price · Low to high",
  price_desc: "Price · High to low",
  year_desc: "Year · Newest first",
  year_asc: "Year · Oldest first",
  mileage_asc: "Mileage · Low to high",
  mileage_desc: "Mileage · High to low",
} satisfies Record<VehicleSort, string>;

export const pageSize = 12;
export const facetKeys = Object.keys(facets) as VehicleFacetKey[];
export const bounds = Object.values(ranges).flatMap(({ min, max }) => [min, max]);

export const optionLabel = (key: VehicleFacetKey, label: string) =>
  key === "availability" || key === "condition"
    ? label.charAt(0).toUpperCase() + label.slice(1)
    : label;

// Use the same query order in links and GET forms. Only pagination carries an offset.
export const parameters = (filters: VehicleFilters) => {
  const sdk = new URLSearchParams(serializeVehicleFilters(filters));
  const params = new URLSearchParams();
  if (filters.search) {
    params.set("q", filters.search);
  }
  for (const key of [...facetKeys, ...bounds, "sort", "limit"]) {
    if (
      (key === "limit" && filters.limit === pageSize) ||
      (key === "sort" && filters.sort === "newest")
    ) {
      continue;
    }
    for (const value of sdk.getAll(key)) {
      params.append(key, value);
    }
  }
  return params;
};

export const browseHref = (filters: VehicleFilters, offset?: number) => {
  const query = parameters(filters);
  if (offset !== undefined) {
    query.set("offset", String(offset));
  }
  return query.size ? "/vehicles?" + query : "/vehicles";
};

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 });

export const rangeValue = (key: keyof typeof ranges, raw: string | number) => {
  if (key === "year") {
    return String(raw);
  }
  if (key === "priceUsd") {
    const [whole, fraction] = String(raw).split(".");
    return "$" + numberFormat.format(Number(whole)) + (fraction ? "." + fraction : "");
  }
  return numberFormat.format(Number(raw)) + " km";
};

export const activeFilters = (filters: VehicleFilters, options: VehiclePage["facets"]) => {
  const selections: { name: string; label: string; clear: string }[] = [];
  if (filters.search) {
    selections.push({
      name: "search",
      label: "“" + filters.search + "”",
      clear: browseHref(updateVehicleFilters(filters, { search: undefined })),
    });
  }
  for (const key of facetKeys) {
    const values = filters[key] ?? [];
    for (const value of new Set(values)) {
      const label = options[key].find((option) => option.value === value)?.label.trim() || value;
      const remaining = values.filter((selected) => selected !== value);
      selections.push({
        name: facets[key].toLowerCase(),
        label: optionLabel(key, label),
        clear: browseHref(updateVehicleFilters(filters, { [key]: remaining })),
      });
    }
  }
  for (const key of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const { min, max, label } = ranges[key];
    const low = filters[min];
    const high = filters[max];
    if (low == null && high == null) {
      continue;
    }
    const from = low == null ? "" : rangeValue(key, low);
    const to = high == null ? "" : rangeValue(key, high);
    let text = from === to ? from : from + " – " + to;
    if (!from || !to) {
      text = from ? "From " + from : "Up to " + to;
    }
    selections.push({
      name: label.toLowerCase(),
      label: text,
      clear: browseHref(updateVehicleFilters(filters, { [min]: undefined, [max]: undefined })),
    });
  }
  return selections;
};
