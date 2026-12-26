import React from "react";

import type { Route } from "./+types/vehicle";
import { useLocation } from "react-router";
import { vehicleSpecifications } from "@app/config/cardSpecifications";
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

const VehicleRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const state = useLocation().state as { inventoryHref?: unknown } | null;
  const href = state?.inventoryHref;
  const returnTo = typeof href === "string" && href.startsWith("/vehicles?") ? href : "/vehicles";
  if (loaderData.state !== "ready") {
    return (
      <UnavailablePage
        title="Vehicle information is unavailable"
        description="Please try again later to see this vehicle's details."
        returnTo={returnTo}
        returnLabel="Back to vehicles"
      />
    );
  }

  const { item, slug, organization, inquiryOrigin, images } = loaderData;
  const { dealership, availability } = item;
  const sold = availability === "sold";
  return (
    <VehicleDetails
      key={slug}
      returnTo={returnTo}
      title={item.title}
      subtitle={[dealership.name, dealership.city].filter(Boolean).join(" · ")}
      description={item.description}
      specifications={vehicleSpecifications(item.specifications)}
      status={availability.charAt(0).toUpperCase() + availability.slice(1)}
      price={sold ? null : "USD " + item.askingPriceUsd}
      images={images}
      {...(item.dealershipHref && { dealershipHref: item.dealershipHref })}
      dealership={sold ? { ...dealership, publicPhone: null, publicEmail: null } : dealership}
      inquiry={
        !sold &&
        inquiryOrigin && (
          <VehicleInquiry
            key={JSON.stringify([organization, slug, inquiryOrigin])}
            organization={organization}
            listing={slug}
            origin={inquiryOrigin}
          />
        )
      }
    />
  );
};

export default VehicleRoute;
