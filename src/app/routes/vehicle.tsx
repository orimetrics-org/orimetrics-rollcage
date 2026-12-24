import React from "react";

import type { Route } from "./+types/vehicle";
import { readVehicle } from "@app/config/inventory.server";
import { VehicleInquiry } from "@features/intake/index.intake";
import { VehicleDetails } from "@features/inventory/index.inventory";

import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = (args: Route.LoaderArgs) => readVehicle(args, args.params.listingSlug);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData: data }) =>
  data?.state === "ready"
    ? pageMetadata(
        data.item.title.trim() || "Vehicle details",
        data.item.description.trim() || `Vehicle details from ${data.page.name}.`,
        data.page,
      )
    : pageMetadata(
        "Vehicle information unavailable",
        "Vehicle information is temporarily unavailable.",
      );

const VehicleRoute: React.FC<Route.ComponentProps> = ({ loaderData }) =>
  loaderData.state === "ready" ? (
    <VehicleDetails
      item={loaderData.item}
      images={loaderData.images}
      inquiry={
        loaderData.inquiryOrigin && (
          <VehicleInquiry
            key={JSON.stringify([
              loaderData.organization,
              loaderData.slug,
              loaderData.inquiryOrigin,
            ])}
            organization={loaderData.organization}
            listing={loaderData.slug}
            origin={loaderData.inquiryOrigin}
          />
        )
      }
    />
  ) : (
    <UnavailablePage
      title="Vehicle information is unavailable"
      description="Please try again later to see this vehicle's details."
      returnTo="/vehicles"
      returnLabel="Back to vehicles"
    />
  );

export default VehicleRoute;
