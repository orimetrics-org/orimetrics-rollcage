import React from "react";

import type { Route } from "./+types/vehicles";
import { useSearchParams } from "react-router";

import { readCollection } from "@app/config/inventory.server";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import { InventoryBrowser, InventoryUnavailable } from "@features/inventory/index.inventory";
import Icon from "@shared/ui/Icon/Icon";
import { SITE } from "@app/config/site";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = (args: Route.LoaderArgs) => readCollection(args);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData?.state === "ready"
    ? pageMetadata(
        "Vehicles",
        `Browse published vehicles from ${loaderData.page.name}.`,
        loaderData.page,
        { src: SITE.inventoryImage, alt: "Vehicle collection" },
      )
    : pageMetadata("Vehicles", "Browse our vehicle collection.");

const VehiclesRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const hasQuery = Boolean(query.trim());
  if (loaderData.state === "ready" && loaderData.inventory) {
    return (
      <InventoryBrowser
        {...loaderData.inventory}
        cards={loaderData.cards}
        total={loaderData.total}
        image={SITE.inventoryImage}
      />
    );
  }
  if (loaderData.state !== "setup") {
    const invalid = loaderData.state === "invalid";
    return (
      <UnavailablePage
        title={invalid ? "Check your search" : "We couldn’t load the collection"}
        description={
          invalid
            ? "These search options are unavailable."
            : "Your search and filters are unchanged."
        }
        {...(loaderData.state === "failed" && { retryAfterSeconds: loaderData.retryAfterSeconds })}
        returnTo={invalid ? "/vehicles" : "/"}
        returnLabel={invalid ? "Clear filters" : "Return home"}
      />
    );
  }
  const condition = params.get("condition");
  let collection = "Vehicles";
  if (condition === "used") {
    collection = "Used vehicles";
  } else if (condition === "new") {
    collection = "New vehicles";
  }
  return (
    <InventoryUnavailable>
      <h1>{collection} will be available soon</h1>
      <p>
        {hasQuery
          ? `We can’t search for “${query}” yet. No availability has been checked.`
          : "Our online collection is coming soon. No availability has been checked."}
      </p>
      <ButtonLink to={hasQuery ? "/?" + new URLSearchParams({ q: query }) + "#home-search" : "/"}>
        {hasQuery ? "Edit your search" : "Return home"} <Icon name="arrow" />
      </ButtonLink>
    </InventoryUnavailable>
  );
};

export default VehiclesRoute;
