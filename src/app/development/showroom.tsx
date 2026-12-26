import React from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { Home } from "@features/home/index.home";
import { VehicleCard, VehicleImage } from "@features/inventory/index.inventory";
import type { VehicleCardProps } from "@features/inventory/index.inventory";
import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import EmptyState from "@shared/ui/EmptyState/EmptyState";
import Icon from "@shared/ui/Icon/Icon";
import TextField from "@shared/ui/Field/TextField";
import styles from "@app/development/showroom.module.css";

interface SampleVehicle extends Omit<VehicleCardProps, "to" | "label"> {
  id: string;
  category: string;
  brand: string;
  condition: "used" | "new";
}
const vehicles: readonly SampleVehicle[] = [
  {
    id: "sample-suv",
    title: "Everyday SUV",
    subtitle: "Room for a little more",
    price: "$28,500",
    specifications: ["2024", "24,000 km", "Automatic"],
    imageSrc: "/images/hero-suv.webp",
    imageAlt: "Illustrative silver SUV",
    category: "SUV",
    brand: "Northline",
    condition: "used",
  },
  {
    id: "sample-hatchback",
    title: "City hatchback",
    subtitle: "Made for the everyday",
    price: "$18,900",
    specifications: ["2023", "32,000 km", "Manual"],
    imageSrc: "/images/sample-hatchback.webp",
    imageAlt: "Illustrative blue hatchback",
    category: "Hatchback",
    brand: "Daybreak",
    condition: "used",
  },
  {
    id: "sample-sedan",
    title: "Touring sedan",
    subtitle: "Take the longer way home",
    price: "$24,800",
    specifications: ["2024", "18,500 km", "Automatic"],
    imageSrc: "/images/sample-sedan.webp",
    imageAlt: "Illustrative white sedan",
    category: "Sedan",
    brand: "Crest",
    condition: "used",
  },
  {
    id: "sample-crossover",
    title: "Compact crossover",
    subtitle: "A fresh start",
    price: "$31,200",
    specifications: ["2026", "0 km", "Automatic"],
    imageSrc: "/images/hero-suv.webp",
    imageAlt: "Illustrative silver crossover",
    category: "SUV",
    brand: "Northline",
    condition: "new",
  },
];
const categories = ["All vehicles", "SUV", "Hatchback", "Sedan"] as const;

const ShowroomRoute = (): React.JSX.Element => {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const brand = params.get("brand");
  const browsing = !search.trim() && !brand && !params.get("category");
  const setSearch = (value: string) => {
    const next = new URLSearchParams(params);
    next.delete("vehicle");
    if (value) {
      next.set("q", value);
    } else {
      next.delete("q");
    }
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const category = params.get("category") ?? "All vehicles";
  const selected = vehicles.find((vehicle) => vehicle.id === params.get("vehicle"));
  const filtered = vehicles.filter(
    (vehicle) =>
      (category === "All vehicles" || vehicle.category === category) &&
      (!brand || vehicle.brand === brand) &&
      (vehicle.title + " " + vehicle.category + " " + vehicle.brand)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const detailHeading = React.useRef<HTMLHeadingElement>(null);
  const previousVehicle = React.useRef<string | null>(null);
  const focusSearchResults = React.useRef(false);
  React.useEffect(() => {
    if (focusSearchResults.current) {
      document.getElementById("collection-heading")?.focus({ preventScroll: true });
      focusSearchResults.current = false;
    }
  }, [location.key]);
  const collectionParams = new URLSearchParams(params);
  collectionParams.delete("vehicle");
  const returnTo =
    "/dev/showroom" + (collectionParams.size ? "?" + collectionParams : "") + "#collection";
  const withoutBrand = new URLSearchParams(collectionParams);
  withoutBrand.delete("brand");
  const clearBrandTo =
    "/dev/showroom" + (withoutBrand.size ? "?" + withoutBrand : "") + "#collection";
  const withoutCategory = new URLSearchParams(collectionParams);
  withoutCategory.delete("category");
  const clearCategoryTo =
    "/dev/showroom" + (withoutCategory.size ? "?" + withoutCategory : "") + "#collection";
  React.useEffect(() => {
    if (selected) {
      previousVehicle.current = selected.id;
      detailHeading.current?.focus({ preventScroll: true });
    } else if (location.hash === "#sell-heading") {
      const target = document.getElementById(location.hash.slice(1));
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
      previousVehicle.current = null;
    } else if (previousVehicle.current) {
      const target =
        document.getElementById("showroom-" + previousVehicle.current) ??
        document.getElementById("collection-heading");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "center" });
      previousVehicle.current = null;
    }
  }, [selected, location.hash]);
  const quickSearches = (
    <fieldset className={styles.categories}>
      <legend className={styles.visuallyHidden}>Vehicle category</legend>
      {categories.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={category === item}
          onClick={() => {
            const next = new URLSearchParams(params);
            if (item === "All vehicles") {
              next.delete("category");
            } else {
              next.set("category", item);
            }
            setParams(next, { preventScrollReset: true });
          }}
        >
          {item}
        </button>
      ))}
    </fieldset>
  );
  const renderCard = (vehicle: SampleVehicle) => {
    const detailParams = new URLSearchParams(collectionParams);
    detailParams.set("vehicle", vehicle.id);
    return (
      <VehicleCard
        key={vehicle.id}
        title={vehicle.title}
        subtitle={vehicle.subtitle}
        price={vehicle.price}
        specifications={vehicle.specifications}
        imageSrc={vehicle.imageSrc}
        imageAlt={vehicle.imageAlt}
        to={"/dev/showroom?" + detailParams}
        linkId={"showroom-" + vehicle.id}
        label={vehicle.condition === "new" ? "Sample · New vehicle" : "Sample vehicle"}
      />
    );
  };
  const collectionVehicles = browsing
    ? filtered.filter((vehicle) => vehicle.condition === "used")
    : filtered;
  const collection = (
    <div>
      <div className={styles.filters}>
        <div className={styles.search}>
          <TextField
            id="showroom-search"
            label="Search vehicles"
            type="search"
            value={search}
            onChange={setSearch}
          />
        </div>
        <div className={styles.activeFilters}>
          {category !== "All vehicles" && (
            <p>
              Category: {category} ·{" "}
              <Link
                to={clearCategoryTo}
                onClick={() => {
                  document.getElementById("showroom-search")?.focus({ preventScroll: true });
                }}
              >
                Clear category
              </Link>
            </p>
          )}
          {brand && (
            <p>
              Brand: {brand} ·{" "}
              <Link
                to={clearBrandTo}
                onClick={() => {
                  document.getElementById("showroom-search")?.focus({ preventScroll: true });
                }}
              >
                Clear brand
              </Link>
            </p>
          )}
        </div>
      </div>
      <output className={styles.count} aria-live="polite">
        {collectionVehicles.length} {collectionVehicles.length === 1 ? "vehicle" : "vehicles"}
      </output>
      {collectionVehicles.length ? (
        <div className={styles.grid}>{collectionVehicles.map(renderCard)}</div>
      ) : (
        <EmptyState
          title="No vehicles match"
          description="Try a different search or reset the filters."
          action={
            <Button
              onClick={() => {
                document.getElementById("showroom-search")?.focus({ preventScroll: true });
                setParams({}, { preventScrollReset: true });
              }}
            >
              Reset filters
            </Button>
          }
        />
      )}
    </div>
  );
  return selected ? (
    <div className={styles.detail}>
      <Link className={styles.back} to={returnTo}>
        Back to vehicles
      </Link>
      <div className={styles.detailGrid}>
        <div className={styles.detailPhoto}>
          <VehicleImage src={selected.imageSrc} alt={selected.imageAlt} loading="eager" />
        </div>
        <div className={styles.detailCopy}>
          <h1 ref={detailHeading} tabIndex={-1}>
            {selected.title}
          </h1>
          <span className={styles.sampleLabel}>Sample vehicle · Not for sale</span>
          <p>{selected.subtitle}</p>
          <p className={styles.detailPrice}>{selected.price}</p>
          <dl>
            {selected.specifications.map((value, index) => (
              <div key={value}>
                <dt>{["Year", "Mileage", "Transmission"][index]}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink to={returnTo} variant="secondary">
            View all results <Icon name="arrow" />
          </ButtonLink>
        </div>
      </div>
    </div>
  ) : (
    <Home
      {...SITE.home}
      availability=""
      collectionTitle={browsing ? "Used vehicles" : SITE.home.collectionTitle}
      collection={collection}
      searchAction="/dev/showroom#collection"
      searchQuery={search}
      onSearchSubmit={() => {
        focusSearchResults.current = true;
      }}
      searchFields={
        <>
          {params.get("category") && <input type="hidden" name="category" value={category} />}
          {brand && <input type="hidden" name="brand" value={brand} />}
        </>
      }
      sellHref={returnTo.replace("#collection", "#sell-heading")}
      collectionHref={returnTo}
      showCollectionLink={false}
      quickSearches={quickSearches}
      moreCollections={
        browsing ? (
          <>
            <section aria-labelledby="new-vehicles-heading">
              <h2 className={styles.sectionHeading} id="new-vehicles-heading">
                New vehicles
              </h2>
              <div className={styles.grid}>
                {vehicles.filter((vehicle) => vehicle.condition === "new").map(renderCard)}
              </div>
            </section>
            <section aria-labelledby="brands-heading">
              <h2 className={styles.sectionHeading} id="brands-heading">
                Explore by brand
              </h2>
              <div className={styles.brandLinks}>
                {["Northline", "Daybreak", "Crest"].map((name) => (
                  <Link key={name} to={"/dev/showroom?brand=" + name + "#collection"}>
                    {name}
                    <Icon name="arrow" size={18} />
                  </Link>
                ))}
              </div>
            </section>
          </>
        ) : null
      }
    />
  );
};
export default ShowroomRoute;
