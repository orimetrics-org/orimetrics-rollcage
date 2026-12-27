import React from "react";
import type { Route } from "./+types/home";
import { useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { readCollection } from "@app/config/inventory.server";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { Home } from "@features/home/index.home";
import { Collection, InventoryUnavailable } from "@features/inventory/index.inventory";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import RetryLink from "@shared/ui/Button/RetryLink";

export const loader = (args: Route.LoaderArgs) => readCollection(args, true);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData?.state === "ready"
    ? pageMetadata(
        loaderData.page.name,
        `Explore vehicles and contact ${loaderData.page.name}.`,
        loaderData.page,
        { src: SITE.home.heroImage, alt: SITE.home.heroImageAlt },
      )
    : pageMetadata(SITE.name, SITE.description);

const HomeRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const [params] = useSearchParams();
  const setup = loaderData.state === "setup";
  const discovery = loaderData.state === "ready" ? loaderData.discovery : null;
  let collection: React.ReactNode;
  if (setup) {
    collection = (
      <InventoryUnavailable>
        <h2>Our collection is on its way.</h2>
        <p>Vehicle photos, prices, and details will be available here soon.</p>
      </InventoryUnavailable>
    );
  } else if (loaderData.state === "failed") {
    collection = (
      <InventoryUnavailable>
        <h2>We couldn’t load the collection</h2>
        <RetryLink retryAfterSeconds={loaderData.retryAfterSeconds} />
      </InventoryUnavailable>
    );
  } else if (loaderData.state === "ready" && discovery) {
    collection = <Collection cards={loaderData.cards} />;
  } else {
    collection = (
      <InventoryUnavailable>
        <h2>No vehicles to show right now.</h2>
        <ButtonLink to="/dealerships">Contact a dealership</ButtonLink>
      </InventoryUnavailable>
    );
  }
  return (
    <Home
      {...SITE.home}
      availability={setup ? SITE.home.availability : ""}
      searchQuery={params.get("q") ?? ""}
      {...(loaderData.state === "ready" && discovery && { collectionCount: loaderData.total })}
      collectionTitle={discovery ? SITE.home.collectionTitle : ""}
      collectionDescription={discovery ? SITE.home.collectionDescription : ""}
      discovery={discovery}
      collection={collection}
    />
  );
};
export default HomeRoute;
