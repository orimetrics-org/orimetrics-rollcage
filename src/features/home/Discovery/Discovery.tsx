import React from "react";
import { Link } from "react-router";
import Icon from "@shared/ui/Icon/Icon";
import TypeIllustration from "@features/home/Discovery/TypeIllustration";
import styles from "@features/home/Discovery/Discovery.module.css";

interface Option {
  label: string;
  count: number;
  to: string;
}

export interface DiscoveryLinks {
  brands: readonly Option[];
  types: readonly Option[];
}

interface DiscoveryProps extends DiscoveryLinks {
  brandTitle: string;
  typeTitle: string;
}

interface GroupProps {
  title: string;
  options: readonly Option[];
  kind: "brand" | "type";
}

const visibleCount = 3;

const Group: React.FC<GroupProps> = ({ title, options, kind }) => {
  const heading = React.useId();
  if (!options.length) {
    return null;
  }
  const links = options.map(({ label, count, to }, index) => {
    const countId = heading + "-" + index;
    return (
      <Link key={to} to={to} className={styles.link} aria-label={label} aria-describedby={countId}>
        <span>
          <strong>{label}</strong>
          <span className={styles.count} id={countId}>
            {count} {count === 1 ? "vehicle" : "vehicles"}
          </span>
        </span>
        {kind === "type" && <TypeIllustration label={label} />}
        <Icon name="arrow" size={22} />
      </Link>
    );
  });
  return (
    <section aria-labelledby={heading} className={styles.group} data-kind={kind}>
      <h2 id={heading}>{title}</h2>
      <div className={styles.rows}>{links.slice(0, visibleCount)}</div>
      {links.length > visibleCount && (
        <details className={styles.more}>
          <summary>
            <span>
              Show all {links.length} {kind === "brand" ? "brands" : "vehicle types"}
            </span>
            <span>Show fewer {kind === "brand" ? "brands" : "vehicle types"}</span>
            <Icon name="arrow" size={18} />
          </summary>
          <div className={styles.rows}>{links.slice(visibleCount)}</div>
        </details>
      )}
    </section>
  );
};

const Discovery: React.FC<DiscoveryProps> = ({ brandTitle, typeTitle, brands, types }) =>
  brands.length || types.length ? (
    <div className={styles.discovery}>
      <Group title={brandTitle} options={brands} kind="brand" />
      <Group title={typeTitle} options={types} kind="type" />
    </div>
  ) : null;

export default Discovery;
