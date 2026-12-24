import React from "react";

import type { Route } from "./+types/vehicles";
import { useSearchParams, Link } from "react-router";

import { readCollection } from "@app/config/inventory.server";
import { Collection } from "@features/inventory/index.inventory";
import Page from "@shared/ui/Page/Page";
import styles from "@app/routes/browse.module.css";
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
      )
    : pageMetadata("Vehicles", "Browse our vehicle collection.");

const VehiclesRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const hasQuery = Boolean(query.trim());
  const condition = params.get("condition");
  let collection = "Vehicles";
  if (condition === "used") {
    collection = "Used vehicles";
  } else if (condition === "new") {
    collection = "New vehicles";
  }
  if (loaderData.state === "ready") {
    return (
      <Page title={collection}>
        <search>
          <form className={styles.search} action="/vehicles">
            <input
              key={query}
              type="search"
              name="q"
              maxLength={200}
              aria-label="Search vehicles"
              placeholder="Make, model or keyword"
              defaultValue={query}
            />
            {condition === "new" || condition === "used" ? (
              <input type="hidden" name="condition" value={condition} />
            ) : null}
            <button type="submit">Search</button>
          </form>
        </search>
        <div className={styles.pages}>
          <h2>
            {loaderData.total} {loaderData.total === 1 ? "result" : "results"}
          </h2>
          {(hasQuery || condition || loaderData.previous) && (
            <Link to="/vehicles">Clear filters</Link>
          )}
        </div>
        <Collection cards={loaderData.cards} />
        {(loaderData.previous || loaderData.next) && (
          <nav aria-label="Inventory pages" className={styles.pages}>
            {loaderData.previous && <Link to={loaderData.previous}>Previous page</Link>}
            {loaderData.next && <Link to={loaderData.next}>Next page</Link>}
          </nav>
        )}
      </Page>
    );
  }
  if (loaderData.state !== "setup") {
    const invalid = loaderData.state === "invalid";
    return (
      <UnavailablePage
        title={invalid ? "Check your search" : "We couldn’t load the collection"}
        description={
          invalid ? "Start a new search with up to 200 characters." : "Please try again later."
        }
        returnTo={invalid ? "/vehicles" : "/"}
        returnLabel={invalid ? "Clear filters" : "Return home"}
      />
    );
  }
  return (
    <UnavailablePage
      title={`${collection} will be available soon`}
      description={
        hasQuery
          ? `We can’t search for “${query}” yet. Our online collection is coming soon; no availability has been checked.`
          : "Our online collection is coming soon; no availability has been checked. Please check back soon."
      }
      returnTo={hasQuery ? "/?" + new URLSearchParams({ q: query }) + "#home-search" : "/"}
      returnLabel={hasQuery ? "Edit your search" : "Return home"}
    />
  );
};

export default VehiclesRoute;
