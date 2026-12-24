import React from "react";
import type { Route } from "./+types/home";
import { useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { readCollection } from "@app/config/inventory.server";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { Home } from "@features/home/index.home";
import { Collection, InventoryUnavailable } from "@features/inventory/index.inventory";

export const loader = (args: Route.LoaderArgs) => readCollection(args, true);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData?.state === "ready"
    ? pageMetadata(
        loaderData.page.name,
        `Explore vehicles and contact ${loaderData.page.name}.`,
        loaderData.page,
      )
    : pageMetadata(SITE.name, SITE.description);

const HomeRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const [params] = useSearchParams();
  const setup = loaderData.state === "setup";
  const unavailable = setup ? (
    <InventoryUnavailable />
  ) : (
    <p>We couldn’t load the collection. Please try again later.</p>
  );
  return (
    <Home
      {...SITE.home}
      availability={
        setup ? SITE.home.availability : "Search the collection by make, model or keyword."
      }
      searchQuery={params.get("q") ?? ""}
      collection={
        loaderData.state === "ready" ? <Collection cards={loaderData.cards} /> : unavailable
      }
    />
  );
};
export default HomeRoute;
