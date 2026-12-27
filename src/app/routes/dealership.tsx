import React from "react";

import type { Route } from "./+types/dealership";
import { readDealership } from "@app/config/dealerships.server";
import { SITE } from "@app/config/site";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { DealershipBanner, Profile } from "@features/dealerships/index.dealerships";
import { dealershipLabel } from "@features/inventory/index.inventory";

export const loader = (args: Route.LoaderArgs) => readDealership(args, args.params.dealershipSlug);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (loaderData?.state !== "ready") {
    return pageMetadata(
      "Dealership information unavailable",
      "Dealership information is temporarily unavailable.",
    );
  }
  const { location, page } = loaderData;
  const label = dealershipLabel(location);
  return pageMetadata(
    label,
    `Contact ${location.name} and explore vehicles at this dealership.`,
    page,
    { src: location.logo ?? SITE.dealerships.image, alt: location.name },
  );
};

const DealershipRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  if (loaderData.state !== "ready") {
    return <DealershipBanner {...SITE.dealerships} unavailable={loaderData} />;
  }
  return (
    <>
      <DealershipBanner
        image={SITE.dealerships.image}
        title={loaderData.location.name}
        location={loaderData.location}
      />
      <Profile {...loaderData} />
    </>
  );
};

export default DealershipRoute;
