import React from "react";
import { Link, useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { Home } from "@features/home/index.home";
import { VehicleCard, VehicleImage } from "@features/inventory/index.inventory";
import type { VehicleCardProps } from "@features/inventory/index.inventory";
import { useHydrated } from "@shared/hooks/useHydrated";
import Brand from "@shared/ui/Brand/Brand";
import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import EmptyState from "@shared/ui/EmptyState/EmptyState";
import Icon from "@shared/ui/Icon/Icon";
import TextField from "@shared/ui/Field/TextField";
import styles from "@app/development/showroom.module.css";

interface SampleVehicle extends Omit<VehicleCardProps, "to" | "label"> {
  id: string;
  category: string;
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
  },
];
const categories = ["All vehicles", "SUV", "Hatchback", "Sedan"] as const;

const ShowroomRoute = (): React.JSX.Element => {
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const [theme, setTheme] = React.useState("neutral");
  const [search, setSearch] = React.useState("");
  const category = params.get("category") ?? "All vehicles";
  const selected = vehicles.find((vehicle) => vehicle.id === params.get("vehicle"));
  const filtered = vehicles.filter(
    (vehicle) =>
      (category === "All vehicles" || vehicle.category === category) &&
      (vehicle.title + " " + vehicle.category).toLowerCase().includes(search.trim().toLowerCase()),
  );
  React.useEffect(() => {
    document.documentElement.dataset.showroomTheme = theme;
    return () => {
      delete document.documentElement.dataset.showroomTheme;
    };
  }, [theme]);
  const detailHeading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (selected) {
      detailHeading.current?.focus({ preventScroll: true });
    }
  }, [selected]);
  const collection = (
    <div>
      <div className={styles.filters}>
        <fieldset className={styles.categories}>
          <legend className={styles.visuallyHidden}>Sample vehicle category</legend>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() =>
                setParams(item === "All vehicles" ? {} : { category: item }, {
                  preventScrollReset: true,
                })
              }
            >
              {item}
            </button>
          ))}
        </fieldset>
        <div className={styles.search}>
          <TextField
            id="showroom-search"
            label="Search sample vehicles"
            type="search"
            value={search}
            onChange={setSearch}
          />
        </div>
      </div>
      <output className={styles.count} aria-live="polite">
        {filtered.length} sample {filtered.length === 1 ? "vehicle" : "vehicles"} · Illustrative
        prices and specifications
      </output>
      {filtered.length ? (
        <div className={styles.grid}>
          {filtered.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              title={vehicle.title}
              subtitle={vehicle.subtitle}
              price={vehicle.price}
              specifications={vehicle.specifications}
              imageSrc={vehicle.imageSrc}
              imageAlt={vehicle.imageAlt}
              to={"/dev/showroom?vehicle=" + vehicle.id}
              label="Sample vehicle"
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No sample vehicles match"
          description="Try a different search or reset the filters."
          action={
            <Button
              onClick={() => {
                setSearch("");
                setParams({});
              }}
            >
              Reset filters
            </Button>
          }
        />
      )}
    </div>
  );
  return (
    <>
      <aside className={styles.preview} aria-label="Local showroom preview">
        <div>
          <strong>Local showroom preview</strong>
          <p>Sample vehicles and generated images. Nothing here is for sale.</p>
        </div>
        <label htmlFor="showroom-theme">
          Brand preview{" "}
          <select
            id="showroom-theme"
            value={theme}
            disabled={!hydrated}
            onChange={(event) => setTheme(event.target.value)}
          >
            <option value="neutral">Forest</option>
            <option value="blue">Midnight blue</option>
          </select>
        </label>
      </aside>
      {selected ? (
        <div className={styles.detail}>
          <Link className={styles.back} to="/dev/showroom">
            Back to showroom
          </Link>
          <div className={styles.detailGrid}>
            <div className={styles.detailPhoto}>
              <VehicleImage src={selected.imageSrc} alt={selected.imageAlt} loading="eager" />
            </div>
            <div className={styles.detailCopy}>
              <h1 ref={detailHeading} tabIndex={-1}>
                {selected.title}
              </h1>
              <span className={styles.sampleLabel}>Illustrative vehicle</span>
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
              <p className={styles.disclaimer}>
                This sample demonstrates the design. It is not available for purchase and no
                inquiries are sent from this preview.
              </p>
              <ButtonLink to="/dev/showroom" variant="secondary">
                Explore sample vehicles <Icon name="arrow" />
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : (
        <Home
          title={SITE.home.title}
          description={SITE.home.description}
          availability="Local preview only. Browse the sample collection below."
          heroImage={SITE.home.heroImage}
          heroImageAlt={SITE.home.heroImageAlt}
          sellTitle={SITE.home.sellTitle}
          sellDescription={SITE.home.sellDescription}
          collection={collection}
        />
      )}
      <section className={styles.brandCheck} aria-label="Brand configuration example">
        <h2>One foundation. Your identity.</h2>
        <p>
          This local example changes the accent and dark-surface tokens. Replace the name and logo
          in site configuration to make it yours.
        </p>
        <Brand name="Northline Motors" />
      </section>
    </>
  );
};
export default ShowroomRoute;
