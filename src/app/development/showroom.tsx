import React from "react";
import { Link, useLocation, useSearchParams } from "react-router";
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
const brandingPrompt =
  "Read AGENTS.md and docs/customization.md. Brand my copy for [business] in [city] using [colors], [tone] and the approved assets I supply. Ask what is missing. Edit only site copy, theme tokens and public brand images. Keep samples local, preserve routing, the SDK, consent, retries, photo recovery and accessibility. Leave domain, indexing and form switches untouched. Never invent listings or contacts or request secrets or customer data. Run the documented checks, show phone and desktop previews and explain how to undo the edits. Wait for approval before publishing.";

const ShowroomRoute = (): React.JSX.Element => {
  const hydrated = useHydrated();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [theme, setTheme] = React.useState("neutral");
  const [copyStatus, setCopyStatus] = React.useState("");
  const [copying, setCopying] = React.useState(false);
  const copyPrompt = async () => {
    setCopying(true);
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(brandingPrompt);
      setCopyStatus(
        "Copied. Paste this request into your coding assistant and add your brand assets.",
      );
    } catch {
      setCopyStatus("Copy was unavailable. Select the request above and copy it manually.");
    } finally {
      setCopying(false);
    }
  };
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
  React.useEffect(() => {
    document.documentElement.dataset.showroomTheme = theme;
    return () => {
      delete document.documentElement.dataset.showroomTheme;
    };
  }, [theme]);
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
    if (location.hash === "#customize") {
      document.getElementById("customize")?.focus({ preventScroll: true });
    } else if (selected) {
      previousVehicle.current = selected.id;
      detailHeading.current?.focus({ preventScroll: true });
    } else if (["#sell-heading", "#questions"].includes(location.hash)) {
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
      <legend className={styles.visuallyHidden}>Sample vehicle category</legend>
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
            label="Search sample vehicles"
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
              Sample brand: {brand} ·{" "}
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
        {collectionVehicles.length} sample{" "}
        {collectionVehicles.length === 1 ? "vehicle" : "vehicles"} · Illustrative prices and
        specifications
      </output>
      {collectionVehicles.length ? (
        <div className={styles.grid}>{collectionVehicles.map(renderCard)}</div>
      ) : (
        <EmptyState
          title="No sample vehicles match"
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
  return (
    <>
      <aside className={styles.preview} aria-label="Local showroom preview">
        <div>
          <strong>Local showroom preview</strong>
          <p>Sample vehicles and generated images. Nothing here is for sale.</p>
          <Link
            to={location.pathname + location.search + "#customize"}
            className={styles.previewHelp}
            onClick={() => {
              document.getElementById("customize")?.focus({ preventScroll: true });
            }}
          >
            How to apply your brand <Icon name="arrow" size={18} />
          </Link>
        </div>
        <div>
          <label htmlFor="showroom-theme">
            Brand preview{" "}
            <select
              id="showroom-theme"
              value={theme}
              disabled={!hydrated}
              aria-describedby="palette-hint"
              onChange={(event) => setTheme(event.target.value)}
            >
              <option value="neutral">Forest</option>
              <option value="blue">Midnight blue</option>
              <option value="autaris">Autaris colors</option>
            </select>
          </label>
          <p id="palette-hint">Preview only. Changes are not saved.</p>
        </div>
      </aside>
      {selected ? (
        <div className={styles.detail}>
          <Link className={styles.back} to={returnTo}>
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
              <ButtonLink to={returnTo} variant="secondary">
                Explore sample vehicles <Icon name="arrow" />
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : (
        <Home
          {...SITE.home}
          availability="Local preview only. Search the sample collection below."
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
          sellActionLabel="View public selling page"
          collectionHref={returnTo}
          showCollectionLink={false}
          quickSearches={quickSearches}
          moreCollections={
            browsing ? (
              <>
                <section aria-labelledby="new-vehicles-heading">
                  <div className={styles.sectionHeading}>
                    <div>
                      <h2 id="new-vehicles-heading">New vehicles</h2>
                      <p>A separate collection for new arrivals. Illustrative inventory only.</p>
                    </div>
                  </div>
                  <div className={styles.grid}>
                    {vehicles.filter((vehicle) => vehicle.condition === "new").map(renderCard)}
                  </div>
                </section>
                <section aria-labelledby="brands-heading">
                  <div className={styles.sectionHeading}>
                    <div>
                      <h2 id="brands-heading">Explore by brand</h2>
                      <p>Fictional brands for this local preview.</p>
                    </div>
                  </div>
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
      )}
      <section
        id="customize"
        className={styles.brandCheck}
        aria-label="Brand configuration example"
        tabIndex={-1}
      >
        <h2>One foundation. Your identity.</h2>
        <p>
          The palette selector is temporary. To keep your branding, change the template files with
          your preferred coding assistant.
        </p>
        <Brand name="Northline Motors" />
        <details className={styles.customizationGuide}>
          <summary>Apply your brand to the template</summary>
          <ol>
            <li>Provide your business name, logo, landscape photo, colors, and approved text.</li>
            <li>
              Ask your assistant to update <code>src/app/config/site.ts</code> for content and
              images, and <code>src/theme/tokens.css</code> for colors. For a preview palette, use
              the matching values in <code>src/app/development/showroom.module.css</code>.
            </li>
            <li>
              Review the public homepage and this showroom on desktop and mobile, run the project
              checks, then save the change in Git. Changing the brand does not enable inventory.
            </li>
          </ol>
          <p>Ready-to-use request for your assistant:</p>
          <blockquote>{brandingPrompt}</blockquote>
          <div className={styles.copyPrompt}>
            <Button
              variant="secondary"
              pending={copying}
              pendingLabel="Copying…"
              onClick={copyPrompt}
            >
              Copy branding request
            </Button>
            <output aria-live="polite">{copyStatus}</output>
          </div>
          <p>
            For the complete guide and undo instructions, open <code>docs/customization.md</code> in
            this repository.
          </p>
        </details>
      </section>
    </>
  );
};
export default ShowroomRoute;
