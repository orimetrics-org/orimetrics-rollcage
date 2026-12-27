import React from "react";
import type { VehicleFacet, VehicleFacetKey } from "@orimetrics/sdk";
import { facets, optionLabel } from "@features/inventory/Browse/filters";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/Browse/InventoryFilters.module.css";

interface FacetGroupProps {
  name: VehicleFacetKey;
  options: VehicleFacet[];
  selected: readonly string[] | undefined;
}

const FacetGroup: React.FC<FacetGroupProps> = ({ name, options, selected = [] }) => {
  const [term, setTerm] = React.useState("");
  const [checked, setChecked] = React.useState(selected);
  const query = term.trim().toLowerCase();
  const matches = new Set(
    options.filter(({ label }) => label.toLowerCase().includes(query)).map(({ value }) => value),
  );
  const missing = checked.filter((value) => !options.some((option) => option.value === value));
  const label = facets[name];
  const retained = missing.map((value) => (
    <input key={value} type="hidden" name={name} value={value} />
  ));
  if (!options.length) {
    return <>{retained}</>;
  }

  return (
    <details className={styles.group} open={name === "brand" || selected.length > 0}>
      <summary>
        {label}
        {checked.length > 0 && <span className={styles.count}>{checked.length}</span>}
        <Icon name="chevron" size={17} />
      </summary>
      <div className={styles.options}>
        {options.length > 6 && (
          <input
            type="text"
            className={styles.find}
            aria-label={"Find " + label.toLowerCase()}
            placeholder={"Find " + label.toLowerCase()}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          />
        )}
        {retained}
        <div className={styles.choices}>
          {options.map(({ value, label: text, count }) => {
            const chosen = checked.includes(value);
            const title = optionLabel(name, text);
            return (
              <label key={value} hidden={!matches.has(value)}>
                <input
                  type="checkbox"
                  name={name}
                  value={value}
                  checked={chosen}
                  disabled={!chosen && checked.length >= 20}
                  aria-label={title}
                  onChange={() =>
                    setChecked(
                      chosen ? checked.filter((item) => item !== value) : [...checked, value],
                    )
                  }
                />
                {title}
                <span>{count.toLocaleString("en-US")}</span>
              </label>
            );
          })}
          {matches.size === 0 && <p>No matches</p>}
        </div>
      </div>
    </details>
  );
};

export default FacetGroup;
