import React from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { Home } from "@features/home/index.home";
import { cardSpecifications, vehicleSpecifications } from "@app/config/cardSpecifications";
import { Collection, RelatedVehicles, VehicleDetails } from "@features/inventory/index.inventory";
import type { VehicleCardProps } from "@features/inventory/index.inventory";
import Button from "@shared/ui/Button/Button";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/development/showroom.module.css";

// Vite serves these photos only with the development showroom.
const images = import.meta.glob<string>("./images/**/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const showroomPhoto = (file: string) => {
  const url = images["./images/" + file + ".webp"];
  if (!url) {
    throw new Error("Missing showroom photo");
  }
  return url;
};

interface SampleVehicle {
  title: string;
  price: string;
  description: string;
  specifications: Record<string, string | number>;
  imageSrc: string;
  imageAlt: string;
  id: `sample-${string}`;
  category: string;
  brand: string;
  condition: "used" | "new";
}
const vehicles: readonly SampleVehicle[] = [
  {
    id: "sample-suv",
    title: "Everyday SUV",
    price: "$28,500",
    description:
      "A high driving position and wide windows give the Everyday SUV a clear view of the road. The split rear bench folds down for bulky cargo while leaving room for a passenger.",
    specifications: {
      year: 2024,
      mileageKm: 24000,
      transmission: "Automatic",
      fuelType: "Gasoline",
      bodyStyle: "SUV",
      exteriorColor: "Graphite silver",
      drivetrain: "All-wheel drive",
      seats: 5,
    },
    imageSrc: showroomPhoto("hero-suv"),
    imageAlt: "Illustrative silver SUV",
    category: "SUV",
    brand: "Northline",
    condition: "used",
  },
  {
    id: "sample-hatchback",
    title: "City hatchback",
    price: "$18,900",
    description:
      "The City pairs a short wheelbase with a manual gearbox. Its five-door layout keeps the rear seats easy to reach, and the wide hatch opens onto a folding rear bench.",
    specifications: {
      year: 2023,
      mileageKm: 32000,
      transmission: "Manual",
      fuelType: "Gasoline",
      bodyStyle: "Hatchback",
      exteriorColor: "Slate blue",
      drivetrain: "Front-wheel drive",
      seats: 5,
    },
    imageSrc: showroomPhoto("sample-hatchback"),
    imageAlt: "Illustrative blue hatchback",
    category: "Hatchback",
    brand: "Daybreak",
    condition: "used",
  },
  {
    id: "sample-sedan",
    title: "Touring sedan",
    price: "$24,800",
    description:
      "The Touring combines a low roofline with a roomy five-seat cabin. A hybrid powertrain and automatic transmission keep the drive quiet through city streets.",
    specifications: {
      year: 2024,
      mileageKm: 18500,
      transmission: "Automatic",
      fuelType: "Hybrid",
      bodyStyle: "Sedan",
      exteriorColor: "Pearl white",
      drivetrain: "Front-wheel drive",
      seats: 5,
    },
    imageSrc: showroomPhoto("sample-sedan"),
    imageAlt: "Illustrative white sedan",
    category: "Sedan",
    brand: "Crest",
    condition: "used",
  },
  {
    id: "sample-crossover",
    title: "Compact crossover",
    price: "$31,200",
    description:
      "An upright cabin and short overhangs give the Compact crossover a small footprint and a broad view of the road. The rear seats fold flat to extend the cargo floor.",
    specifications: {
      year: 2026,
      mileageKm: 0,
      transmission: "Automatic",
      fuelType: "Hybrid",
      bodyStyle: "Crossover",
      exteriorColor: "Ocean teal",
      drivetrain: "All-wheel drive",
      seats: 5,
    },
    imageSrc: showroomPhoto("sample-crossover"),
    imageAlt: "Teal crossover at a coastal overlook",
    category: "SUV",
    brand: "Northline",
    condition: "new",
  },
];
const galleryViews = [
  ["rear", "Rear three-quarter view"],
  ["cockpit", "Dashboard and steering wheel"],
  ["wheel", "Wheel detail"],
  ["seats", "Front seats"],
] as const;

const categories = ["All vehicles", "SUV", "Hatchback", "Sedan"] as const;

const sampleLinks = (key: "brand" | "category") =>
  Array.from(new Set(vehicles.map((vehicle) => vehicle[key])), (label) => ({
    label,
    count: vehicles.filter((vehicle) => vehicle[key] === label).length,
    to: "/dev/showroom?" + new URLSearchParams({ [key]: label }) + "#collection",
  }));
const discovery = { brands: sampleLinks("brand"), types: sampleLinks("category") };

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
      specifications: cardSpecifications(vehicle.specifications),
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
        filtered={!browsing}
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
  if (selected) {
    const similar = vehicles.filter(
      (item) => item !== selected && item.category === selected.category,
    );
    const others = vehicles.filter((item) => item.category !== selected.category);
    return (
      <>
        <VehicleDetails
          key={selected.id}
          title={selected.title}
          headingRef={detailHeading}
          returnTo={returnTo}
          subtitle={selected.brand + " · " + selected.condition}
          status="Sample vehicle · Not for sale"
          description={selected.description}
          price={selected.price}
          specifications={vehicleSpecifications(selected.specifications)}
          images={[
            { src: selected.imageSrc, alt: selected.imageAlt },
            ...galleryViews.map(([view, alt]) => ({
              src: showroomPhoto("showroom/" + selected.id.slice("sample-".length) + "-" + view),
              alt: selected.title + " — " + alt,
            })),
          ]}
        />
        <RelatedVehicles
          key={"related-" + selected.id}
          similar={
            similar.length
              ? {
                  label: selected.category,
                  href:
                    "/dev/showroom?" +
                    new URLSearchParams({ category: selected.category }) +
                    "#collection",
                  cards: similar.map(toCard),
                }
              : null
          }
          dealership={{
            label: SITE.name,
            href: "/dev/showroom#collection",
            cards: others.map((vehicle) => ({
              ...toCard(vehicle),
              subtitle: vehicle.condition + " · " + vehicle.category,
            })),
          }}
        />
      </>
    );
  }
  return (
    <Home
      {...SITE.home}
      availability=""
      discovery={browsing ? discovery : null}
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
          <section aria-labelledby="new-vehicles-heading">
            <h2 className={styles.sectionHeading} id="new-vehicles-heading">
              New vehicles
            </h2>
            <Collection
              cards={vehicles.filter((vehicle) => vehicle.condition === "new").map(toCard)}
            />
          </section>
        ) : null
      }
    />
  );
};
export default ShowroomRoute;
