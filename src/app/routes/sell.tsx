import React from "react";

import type { Route } from "./+types/sell";

import { readLocations } from "@app/config/inventory.server";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { AppraisalLocations } from "@features/intake/index.intake";

import Page from "@shared/ui/Page/Page";
import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = (args: Route.LoaderArgs) => readLocations(args);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData?.state === "ready"
    ? pageMetadata(
        "Sell your car",
        `Contact ${loaderData.page.name} about a vehicle appraisal.`,
        loaderData.page,
      )
    : pageMetadata("Sell your car", "Choose a dealership to review your vehicle.");

const SellRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  if (loaderData.state !== "ready") {
    return (
      <UnavailablePage
        title="A new beginning for your car."
        description={
          loaderData.state === "setup"
            ? "Online appraisal requests are coming soon."
            : "We couldn’t load the dealerships. Please try again later."
        }
        returnTo="/"
        returnLabel="Return home"
      />
    );
  }
  const { company, contact, locations, origin, previous, next, offset } = loaderData;
  return (
    <Page
      title="Sell your car"
      description="Ask a dealership to review your vehicle. An appraisal request is not an offer to buy your car."
    >
      <AppraisalLocations
        key={JSON.stringify([company.slug, origin, offset])}
        company={company}
        contact={contact}
        locations={locations}
        origin={origin}
        previous={previous}
        next={next}
      />
    </Page>
  );
};
export default SellRoute;
