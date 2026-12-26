import React from "react";
import { useNavigate } from "react-router";
import type { VehicleFilters, VehiclePage } from "@orimetrics/sdk";
import { parseVehicleFilters } from "@orimetrics/sdk";
import FacetGroup from "@features/inventory/Browse/FacetGroup";
import { facetKeys, parameters, rangeValue, ranges } from "@features/inventory/Browse/filters";
import Button from "@shared/ui/Button/Button";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/Browse/InventoryFilters.module.css";

interface InventoryFiltersProps extends Pick<VehiclePage, "facets" | "ranges"> {
  filters: VehicleFilters;
  pending: boolean;
}

const narrowScreen = () => window.matchMedia("(max-width: 60rem)");
const subscribe = (update: () => void) => {
  const media = narrowScreen();
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
};
const rangeKeys = Object.keys(ranges) as (keyof typeof ranges)[];
const categories = facetKeys.filter((key) => key !== "condition");

const validate = (query: URLSearchParams) => {
  for (const key of rangeKeys) {
    const { label, min, max } = ranges[key];
    const pair = new URLSearchParams();
    for (const name of [min, max]) {
      const value = query.get(name);
      if (value) {
        pair.set(name, value);
        try {
          parseVehicleFilters(pair);
        } catch {
          const reversed = name === max && Number(query.get(min)) > Number(value);
          const message = reversed
            ? "Minimum " + label.toLowerCase() + " exceeds the maximum."
            : "Enter a valid " + label.toLowerCase() + ".";
          return { key, name, message };
        }
      }
    }
  }
  return null;
};

const InventoryFilters: React.FC<InventoryFiltersProps> = ({
  filters,
  facets,
  ranges: available,
  pending,
}) => {
  const navigate = useNavigate();
  const modal = React.useSyncExternalStore(
    subscribe,
    () => narrowScreen().matches,
    () => false,
  );
  const dialog = React.useRef<HTMLDialogElement>(null);
  const panel = React.useRef<HTMLElement>(null);
  // Give the sidebar the space below the banner, then the full viewport as it
  // sticks. Keep the action row outside the scrolling fields at both heights.
  React.useEffect(() => {
    const sidebar = panel.current;
    if (!sidebar) {
      return;
    }
    const resize = () => {
      const top = Math.ceil(sidebar.getBoundingClientRect().top);
      sidebar.style.setProperty("--panel-top", top + "px");
    };
    resize();
    window.addEventListener("scroll", resize, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", resize);
      window.removeEventListener("resize", resize);
    };
  }, [modal]);
  const [error, setError] = React.useState<ReturnType<typeof validate>>(null);
  const [draft, setDraft] = React.useState({ version: 0, empty: false });
  const initial = draft.empty ? {} : filters;
  const resetDraft = (empty: boolean) => {
    setError(null);
    setDraft({ version: draft.version + 1, empty });
  };
  const total =
    categories.reduce((sum, key) => sum + (filters[key]?.length ?? 0), 0) +
    Object.values(ranges).filter(({ min, max }) => filters[min] != null || filters[max] != null)
      .length;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string" && value.trim()) {
        query.append(name, value.trim());
      }
    }
    const invalid = validate(query);
    setError(invalid);
    if (invalid) {
      const input = form.elements.namedItem(invalid.name);
      if (input instanceof HTMLInputElement) {
        input.closest("details")?.setAttribute("open", "");
        input.focus();
      }
      return;
    }
    dialog.current?.close();
    void Promise.resolve(navigate(query.size ? "/vehicles?" + query : "/vehicles")).then(() => {
      document.getElementById("inventory-count")?.focus({ preventScroll: true });
    });
  };

  const show = (
    <>
      <Icon name="sliders" size={18} /> Filters
      {total > 0 && <span className={styles.count}>{total}</span>}
    </>
  );
  const form = (
    <form
      method="get"
      action="/vehicles"
      className={styles.form}
      onSubmit={submit}
      onChange={() => setError(null)}
    >
      {Array.from(
        parameters(filters),
        ([name, value], i) =>
          ["q", "condition", "sort", "limit"].includes(name) && (
            <input key={i} type="hidden" name={name} value={value} />
          ),
      )}
      <div className={styles.header}>
        <Icon name="sliders" size={21} />
        <strong id="filters-title">Filters</strong>
        {modal ? (
          <button type="button" aria-label="Close filters" onClick={() => dialog.current?.close()}>
            <Icon name="close" size={22} />
          </button>
        ) : (
          <a href="#inventory-results" aria-label="Close filters">
            <Icon name="close" />
          </a>
        )}
      </div>
      <div className={styles.fields} key={draft.version}>
        {rangeKeys.map((key) => {
          const { label, unit, min, max } = ranges[key];
          const limits = available[key];
          const hints = [limits.min, limits.max].map((value) =>
            value == null ? "Any" : rangeValue(key, value),
          );
          return (
            <details
              key={key}
              className={styles.group}
              open={key === "priceUsd" || filters[min] != null || filters[max] != null}
            >
              <summary>
                {label} {unit && <span className={styles.unit}>{unit}</span>}
                <Icon name="chevron" size={17} />
              </summary>
              <div className={styles.bounds} data-wide={hints.some((hint) => hint.length > 10)}>
                {[min, max].map((name, index) => {
                  const low = name === min;
                  const side = low ? "Minimum" : "Maximum";
                  return (
                    <label key={name}>
                      {low ? "Min" : "Max"}
                      <input
                        type="text"
                        name={name}
                        inputMode={key === "year" ? "numeric" : "decimal"}
                        aria-label={side + " " + label.toLowerCase() + " " + unit}
                        aria-invalid={error?.name === name}
                        aria-describedby={error?.name === name ? "range-error" : undefined}
                        placeholder={hints[index]}
                        defaultValue={initial[name]}
                      />
                    </label>
                  );
                })}
              </div>
              {error?.key === key && (
                <p className={styles.error} id="range-error" role="alert">
                  {error.message}
                </p>
              )}
            </details>
          );
        })}
        {categories.map((name) => (
          <FacetGroup key={name} name={name} options={facets[name]} selected={initial[name]} />
        ))}
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.reset} onClick={() => resetDraft(true)}>
          Reset
        </button>
        <Button type="submit" pending={pending} pendingLabel="Updating…">
          Apply filters <Icon name="arrow" size={17} />
        </Button>
      </div>
    </form>
  );

  if (modal) {
    return (
      <>
        <button
          type="button"
          className={styles.open}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          {show}
        </button>
        <dialog
          ref={dialog}
          className={styles.dialog}
          aria-labelledby="filters-title"
          onClose={() => resetDraft(false)}
        >
          {form}
        </dialog>
      </>
    );
  }
  return (
    <>
      <a className={styles.open} href="#inventory-filters">
        {show}
      </a>
      <aside
        className={styles.panel}
        ref={panel}
        aria-labelledby="filters-title"
        id="inventory-filters"
      >
        {form}
      </aside>
    </>
  );
};

export default InventoryFilters;
