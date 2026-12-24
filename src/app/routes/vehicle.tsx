import React from "react";

import type { HeadersFunction } from "react-router";

import type { Route } from "./+types/vehicle";
import { readVehicle } from "@app/config/inventory.server";
import { VehicleInquiry } from "@features/inquiries/index.inquiries";
import { VehicleDetails } from "@features/inventory/index.inventory";

import { pageMetadata } from "@app/routing/metadata";

import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = ({ request, params }: Route.LoaderArgs) =>
  readVehicle(request, params.listingSlug);
export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;
export const meta: Route.MetaFunction = ({ loaderData: data }) =>
  data?.state === "ready"
    ? pageMetadata(data.item.title, data.item.description)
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
              loaderData.item.company.slug,
              loaderData.item.slug,
              loaderData.inquiryOrigin,
            ])}
            organization={loaderData.item.company.slug}
            listing={loaderData.item.slug}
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
