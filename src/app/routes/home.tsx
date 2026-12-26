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
  const discovery = loaderData.state === "ready" ? loaderData.discovery : null;
  const unavailable = setup ? (
    <InventoryUnavailable>
      <h2>Our collection is on its way.</h2>
      <p>Vehicle photos, prices, and details will be available here soon.</p>
    </InventoryUnavailable>
  ) : (
    <p>We couldn’t load the collection. Please try again later.</p>
  );
  return (
    <Home
      {...SITE.home}
      availability={setup ? SITE.home.availability : ""}
      searchQuery={params.get("q") ?? ""}
      collectionAction={loaderData.state === "ready" ? undefined : null}
      {...(loaderData.state === "ready" && { collectionCount: loaderData.total })}
      collectionTitle={setup ? "" : SITE.home.collectionTitle}
      collectionDescription={discovery ? SITE.home.collectionDescription : ""}
      discovery={discovery}
      collection={
        loaderData.state === "ready" ? <Collection cards={loaderData.cards} /> : unavailable
      }
    />
  );
};
export default HomeRoute;
