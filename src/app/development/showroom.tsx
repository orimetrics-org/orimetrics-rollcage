import React from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { Home } from "@features/home/index.home";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { Collection, VehicleImage } from "@features/inventory/index.inventory";
import type { VehicleCardProps } from "@features/inventory/index.inventory";
import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/development/showroom.module.css";

interface SampleVehicle extends Omit<VehicleCardProps, "to" | "label" | "subtitle"> {
  id: string;
  category: string;
  brand: string;
  condition: "used" | "new";
}
const vehicles: readonly SampleVehicle[] = [
  {
    id: "sample-suv",
    title: "Everyday SUV",
    price: "$28,500",
    specifications: cardSpecifications({ year: 2024, mileageKm: 24000, transmission: "Automatic" }),
    imageSrc: "/images/hero-suv.webp",
    imageAlt: "Illustrative silver SUV",
    category: "SUV",
    brand: "Northline",
    condition: "used",
  },
  {
    id: "sample-hatchback",
    title: "City hatchback",
    price: "$18,900",
    specifications: cardSpecifications({ year: 2023, mileageKm: 32000, transmission: "Manual" }),
    imageSrc: "/images/sample-hatchback.webp",
    imageAlt: "Illustrative blue hatchback",
    category: "Hatchback",
    brand: "Daybreak",
    condition: "used",
  },
  {
    id: "sample-sedan",
    title: "Touring sedan",
    price: "$24,800",
    specifications: cardSpecifications({ year: 2024, mileageKm: 18500, transmission: "Automatic" }),
    imageSrc: "/images/sample-sedan.webp",
    imageAlt: "Illustrative white sedan",
    category: "Sedan",
    brand: "Crest",
    condition: "used",
  },
  {
    id: "sample-crossover",
    title: "Compact crossover",
    price: "$31,200",
    specifications: cardSpecifications({ year: 2026, mileageKm: 0, transmission: "Automatic" }),
    imageSrc: "/images/sample-crossover.webp",
    imageAlt: "Teal crossover at a coastal overlook",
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
  const toCard = (vehicle: SampleVehicle): VehicleCardProps => {
    const detailParams = new URLSearchParams(collectionParams);
    detailParams.set("vehicle", vehicle.id);
    return {
      title: vehicle.title,
      subtitle: vehicle.brand,
      price: vehicle.price,
      specifications: vehicle.specifications,
      imageSrc: vehicle.imageSrc,
      imageAlt: vehicle.imageAlt,
      to: "/dev/showroom?" + detailParams,
      linkId: "showroom-" + vehicle.id,
      label: vehicle.condition === "new" ? "Sample · New vehicle" : "Sample vehicle",
    };
  };
  const collectionVehicles = browsing
    ? filtered.filter((vehicle) => vehicle.condition === "used")
    : filtered;
  const collection = (
    <div>
      {(brand || category !== "All vehicles") && (
        <div className={styles.activeFilters}>
          {category !== "All vehicles" && (
            <p>
              Category: {category}
              <Link
                to={clearCategoryTo}
                aria-label="Clear category"
                onClick={() => {
                  document.getElementById("showroom-search")?.focus({ preventScroll: true });
                }}
              >
                <Icon name="close" size={16} />
              </Link>
            </p>
          )}
          {brand && (
            <p>
              Brand: {brand}
              <Link
                to={clearBrandTo}
                aria-label="Clear brand"
                onClick={() => {
                  document.getElementById("showroom-search")?.focus({ preventScroll: true });
                }}
              >
                <Icon name="close" size={16} />
              </Link>
            </p>
          )}
        </div>
      )}
      <Collection
        cards={collectionVehicles.map(toCard)}
        filtered
        emptyAction={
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
          <p>{selected.brand}</p>
          <p className={styles.detailPrice}>{selected.price}</p>
          <dl>
            {selected.specifications.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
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
      collectionDescription=""
      collectionCount={collectionVehicles.length}
      collectionAction={
        <label className={styles.search}>
          <Icon name="search" size={20} />
          <input
            id="showroom-search"
            aria-label="Search vehicles"
            type="search"
            placeholder="Search vehicles"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </label>
      }
      quickSearches={quickSearches}
      moreCollections={
        browsing ? (
          <>
            <section aria-labelledby="new-vehicles-heading">
              <h2 className={styles.sectionHeading} id="new-vehicles-heading">
                New vehicles
              </h2>
              <Collection
                cards={vehicles.filter((vehicle) => vehicle.condition === "new").map(toCard)}
              />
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
