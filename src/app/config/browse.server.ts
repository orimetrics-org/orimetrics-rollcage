import type { VehicleFilters, VehiclePage } from "@orimetrics/sdk";
import {
  parseVehicleFilters,
  serializeVehicleFilters,
  updateVehicleFilters,
} from "@orimetrics/sdk";

const categories = ["brand", "vehicleType"] as const;

// Only pass supported inventory parameters to the SDK. The storefront uses q for search.
export const browseFilters = (params: URLSearchParams): VehicleFilters | null => {
  const query = new URLSearchParams({ limit: "12" });
  const search = params.get("q")?.trim();
  const condition = params.get("condition");
  if (search) {
    query.set("search", search);
  }
  if (condition === "new" || condition === "used") {
    query.set("condition", condition);
  }
  for (const key of categories) {
    const values = params.getAll(key);
    if (values.length > 1) {
      return null;
    }
    if (values[0] != null) {
      query.set(key, values[0].trim());
    }
  }
  query.set("offset", params.get("offset") || "0");
  try {
    return parseVehicleFilters(query);
  } catch (error) {
    if (error instanceof TypeError) {
      return null;
    }
    throw error;
  }
};

export const discoveryLinks = (facets: VehiclePage["facets"]) => {
  const links = (key: (typeof categories)[number]) =>
    facets[key]
      .filter(
        ({ count, label, value }) =>
          Number.isSafeInteger(count) &&
          count > 0 &&
          label.trim() &&
          value.trim() &&
          value.length <= 500,
      )
      .map(({ label, count, value }) => ({
        label,
        count,
        to: "/vehicles?" + serializeVehicleFilters({ [key]: [value] }),
      }));
  return { brands: links("brand"), types: links("vehicleType") };
};

const browseHref = (filters: VehicleFilters, offset?: number) => {
  const query = new URLSearchParams();
  if (filters.search) {
    query.set("q", filters.search);
  }
  if (filters.condition?.[0]) {
    query.set("condition", filters.condition[0]);
  }
  for (const key of categories) {
    const value = filters[key]?.[0];
    if (value) {
      query.set(key, value);
    }
  }
  if (offset !== undefined) {
    query.set("offset", String(offset));
  }
  return query.size ? "/vehicles?" + query : "/vehicles";
};

export const browseNavigation = (page: VehiclePage, filters: VehicleFilters) => {
  const { offset, limit, hasMore, facets } = page;
  const selections = categories.flatMap((key) => {
    const value = filters[key]?.[0];
    if (!value) {
      return [];
    }
    // Combining filters can remove the chosen option from the returned facet list.
    const label = facets[key].find((option) => option.value === value)?.label.trim() || value;
    const clear = browseHref(updateVehicleFilters(filters, { [key]: undefined }));
    return [{ key, label, value, clear }];
  });
  return {
    selections,
    conditions: {
      "": browseHref(updateVehicleFilters(filters, { condition: undefined })),
      new: browseHref(updateVehicleFilters(filters, { condition: ["new"] })),
      used: browseHref(updateVehicleFilters(filters, { condition: ["used"] })),
    },
    previous: offset ? browseHref(filters, Math.max(0, offset - limit)) : null,
    next: hasMore && offset + limit <= 100000 ? browseHref(filters, offset + limit) : null,
  };
};
