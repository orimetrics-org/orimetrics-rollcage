import type { RouteConfig } from "@react-router/dev/routes";

import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("vehicles", "routes/vehicles.tsx"),
  route("vehicles/:listingSlug", "routes/vehicle.tsx"),
  route("sell", "routes/sell.tsx"),
  route("dealerships", "routes/dealerships.tsx"),
  route("dealerships/:dealershipSlug", "routes/dealership.tsx"),
  route("o/:organizationSlug/vehicles/:listingSlug", "routes/legacy-vehicle.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  ...(process.env.NODE_ENV !== "production"
    ? [
        route("dev/components", "development/components.tsx"),
        route("dev/states", "development/states.tsx"),
        route("dev/showroom", "development/showroom.tsx"),
        route("dev/error", "development/error.tsx"),
      ]
    : []),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
