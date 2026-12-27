import React from "react";
import { Form, Link, useNavigation } from "react-router";
import type { VehicleFilters, VehiclePage } from "@orimetrics/sdk";
import { updateVehicleFilters } from "@orimetrics/sdk";
import Collection from "@features/inventory/Collection";
import type { VehicleCardProps } from "@features/inventory/VehicleCard/VehicleCard";
import InventoryFilters from "@features/inventory/Browse/InventoryFilters";
import {
  activeFilters,
  browseHref,
  pageSize,
  parameters,
  sorts,
} from "@features/inventory/Browse/filters";
import Icon from "@shared/ui/Icon/Icon";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import styles from "@features/inventory/Browse/InventoryBrowser.module.css";

interface InventoryBrowserProps extends Pick<
  VehiclePage,
  "facets" | "ranges" | "total" | "sort" | "limit" | "offset" | "hasMore"
> {
  cards: readonly VehicleCardProps[];
  image: string;
  filters: VehicleFilters;
}

const conditions = [
  { value: "", label: "All" },
  { value: "used", label: "Used" },
  { value: "new", label: "New" },
] as const;

const InventoryBrowser: React.FC<InventoryBrowserProps> = ({
  cards,
  image,
  filters,
  facets,
  ranges,
  total,
  sort,
  limit,
  offset,
  hasMore,
}) => {
  const navigation = useNavigation();
  const pending = navigation.location?.pathname === "/vehicles";
  const query = parameters(filters);
  const key = query.toString();
  const selected = activeFilters(filters, facets);
  const condition = filters.condition?.length === 1 ? filters.condition[0] : "";
  const title = conditions.find(({ value }) => value === condition)?.label;
  const previous = offset ? browseHref(filters, Math.max(0, offset - limit)) : null;
  const inventoryHref = browseHref(filters, offset || undefined);
  const resetHref = browseHref({ limit, sort });
  const next = hasMore && offset + limit <= 100000 ? browseHref(filters, offset + limit) : null;
  const keep = (except: string) =>
    Array.from(
      query,
      ([name, value], i) =>
        name !== except && <input key={i} type="hidden" name={name} value={value} />,
    );

  return (
    <section aria-labelledby="inventory-title">
      <div className={styles.masthead}>
        <img src={image} alt="" className={styles.photo} fetchPriority="high" />
        <div className={styles.intro}>
          <h1 id="inventory-title">{condition ? title + " vehicles" : "Vehicles"}</h1>
          <search aria-label="Vehicle search">
            <Form className={styles.search} action="/vehicles" method="get">
              <Icon name="search" size={22} />
              <input
                id="inventory-search"
                key={key}
                type="search"
                name="q"
                maxLength={200}
                aria-label="Search vehicles"
                placeholder="Brand or model"
                defaultValue={filters.search ?? ""}
              />
              {keep("q")}
              <button type="submit">Search</button>
            </Form>
          </search>
        </div>
      </div>
      <div className={styles.layout} id="inventory-results">
        <div className={styles.toolbar}>
          <h2 id="inventory-count" tabIndex={-1} aria-live="polite" aria-atomic="true">
            {total.toLocaleString("en-US")} {total === 1 ? "result" : "results"}
          </h2>
          <nav className={styles.conditions} aria-label="Vehicle condition">
            {conditions.map(({ value, label }) => {
              // This facet includes the other condition and excludes zero-count options.
              const count = facets.condition.find((option) => option.value === value)?.count ?? 0;
              const formatted = count.toLocaleString("en-US");
              const unit = count === 1 ? "vehicle" : "vehicles";
              return (
                <Link
                  key={value}
                  to={browseHref(
                    updateVehicleFilters(filters, { condition: value ? [value] : undefined }),
                  )}
                  aria-current={condition === value ? "page" : undefined}
                  aria-description={value ? formatted + " " + unit : undefined}
                >
                  {label}
                  {value && (
                    <span className={styles.conditionCount} aria-hidden="true">
                      {formatted}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
        <InventoryFilters
          key={key}
          filters={filters}
          facets={facets}
          ranges={ranges}
          pending={pending}
        />
        <Form className={styles.sort} method="get" action="/vehicles">
          {keep("sort")}
          <div className={styles.select}>
            <Icon name="sort" size={18} />
            <select
              key={sort}
              name="sort"
              aria-label="Sort by"
              defaultValue={sort}
              onChange={(event) => event.currentTarget.form?.requestSubmit()}
            >
              {Object.entries(sorts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Icon name="chevron" size={17} />
          </div>
          <button type="submit">Sort</button>
        </Form>
        <div className={styles.results} aria-busy={pending}>
          {(selected.length > 0 || previous) && (
            <div className={styles.selections}>
              {selected.map(({ name, label, clear }) => (
                <Link
                  key={clear}
                  to={clear}
                  className={styles.selection}
                  aria-label={"Clear " + name + " " + label}
                >
                  {label} <Icon name="close" size={15} />
                </Link>
              ))}
              <Link className={styles.clear} to={resetHref}>
                Clear filters
              </Link>
            </div>
          )}
          <Collection
            cards={cards.map((card) => ({ ...card, inventoryHref }))}
            filtered={selected.length > 0}
            emptyAction={
              !selected.length && <ButtonLink to="/dealerships">Contact a dealership</ButtonLink>
            }
          />
          {(previous || next || total > pageSize || limit !== pageSize) && (
            <nav aria-label="Inventory pages" className={styles.pages}>
              {previous && (
                <Link to={previous} rel="prev">
                  <Icon name="arrow" /> Previous page
                </Link>
              )}
              <Form method="get" action="/vehicles">
                {keep("limit")}
                <select
                  key={limit}
                  name="limit"
                  defaultValue={limit}
                  aria-label="Vehicles per page"
                  onChange={(event) => event.currentTarget.form?.requestSubmit()}
                >
                  {Array.from(new Set([pageSize, 24, 48, limit]))
                    .sort((a, b) => a - b)
                    .map((size) => (
                      <option key={size} value={size}>
                        {size} per page
                      </option>
                    ))}
                </select>
                <button type="submit">Update</button>
              </Form>
              {next && (
                <Link to={next} rel="next">
                  Next page <Icon name="arrow" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
};
export default InventoryBrowser;
