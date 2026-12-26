import React from "react";

import type { Route } from "./+types/vehicles";
import { useSearchParams, Link } from "react-router";

import { readCollection } from "@app/config/inventory.server";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import { Collection, InventoryUnavailable } from "@features/inventory/index.inventory";
import Icon from "@shared/ui/Icon/Icon";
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

const conditions = [
  { value: "", label: "All" },
  { value: "used", label: "Used" },
  { value: "new", label: "New" },
] as const;

const VehiclesRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const hasQuery = Boolean(query.trim());
  const filter = params.get("condition");
  const condition = filter === "new" || filter === "used" ? filter : "";
  let collection = "Vehicles";
  if (condition === "used") {
    collection = "Used vehicles";
  } else if (condition === "new") {
    collection = "New vehicles";
  }
  if (loaderData.state === "ready" && loaderData.navigation) {
    const { cards, total } = loaderData;
    const { previous, next, selections, conditions: destinations } = loaderData.navigation;
    const filtered = hasQuery || Boolean(condition) || selections.length > 0;

    return (
      <section aria-labelledby="inventory-title">
        <div className={styles.toolbar}>
          <div className={styles.heading}>
            <h1 id="inventory-title">{collection}</h1>
            <h2 aria-live="polite" aria-atomic="true">
              {total} {total === 1 ? "result" : "results"}
            </h2>
          </div>
          <search aria-label="Vehicle search">
            <form className={styles.search} action="/vehicles" method="get">
              <Icon name="search" size={22} />
              <input
                key={params.toString()}
                type="search"
                name="q"
                maxLength={200}
                aria-label="Search vehicles"
                placeholder="Make or model"
                defaultValue={query}
              />
              {condition && <input type="hidden" name="condition" value={condition} />}
              {selections.map(({ key, value }) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
              <button type="submit">Search</button>
            </form>
          </search>
        </div>
        <div className={styles.filters}>
          <nav className={styles.conditions} aria-label="Vehicle condition">
            {conditions.map(({ value, label }) => (
              <Link
                key={value}
                to={destinations[value]}
                aria-current={condition === value ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          {(filtered || previous) && (
            <Link className={styles.clear} to="/vehicles">
              <Icon name="close" size={16} /> Clear filters
            </Link>
          )}
        </div>
        {selections.length > 0 && (
          <div className={styles.selections}>
            {selections.map(({ key, label, clear }) => (
              <Link
                className={styles.selection}
                key={key}
                to={clear}
                aria-label={(key === "brand" ? "Clear brand " : "Clear vehicle type ") + label}
              >
                {label} <Icon name="close" size={16} />
              </Link>
            ))}
          </div>
        )}
        <Collection cards={cards} filtered={filtered} />
        {(previous || next) && (
          <nav aria-label="Inventory pages" className={styles.pages}>
            {previous && (
              <Link to={previous} rel="prev">
                <Icon name="arrow" /> Previous page
              </Link>
            )}
            {next && (
              <Link to={next} rel="next">
                Next page <Icon name="arrow" />
              </Link>
            )}
          </nav>
        )}
      </section>
    );
  }
  if (loaderData.state !== "setup") {
    const invalid = loaderData.state === "invalid";
    return (
      <UnavailablePage
        title={invalid ? "Check your search" : "We couldn’t load the collection"}
        description={
          invalid
            ? "Check the filters or start a new search with up to 200 characters."
            : "Please try again later."
        }
        returnTo={invalid ? "/vehicles" : "/"}
        returnLabel={invalid ? "Clear filters" : "Return home"}
      />
    );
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
