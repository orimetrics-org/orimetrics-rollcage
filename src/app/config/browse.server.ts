import type { VehicleFilters, VehiclePage } from "@orimetrics/sdk";
import { parseVehicleFilters, serializeVehicleFilters } from "@orimetrics/sdk";
import { bounds, facetKeys, pageSize } from "@features/inventory/index.inventory";

const categories = ["brand", "vehicleType"] as const;
const optionalFields = new Set<string>(["q", ...bounds]);
const supported = new Set([...optionalFields, ...facetKeys, "sort", "limit", "offset"]);

// Blank search and range fields are normal in native GET forms. Leave duplicate
// scalars, the number of selections and the inclusive bounds to SDK validation.
export const browseFilters = (params: URLSearchParams): VehicleFilters | null => {
  const query = new URLSearchParams();
  for (const [key, raw] of params) {
    const value = raw.trim();
    if (supported.has(key) && (value || !optionalFields.has(key))) {
      query.append(key === "q" ? "search" : key, value);
    }
  }
  try {
    return { limit: pageSize, offset: 0, ...parseVehicleFilters(query) };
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
