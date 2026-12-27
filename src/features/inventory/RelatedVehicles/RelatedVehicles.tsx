import React from "react";
import { Link } from "react-router";
import VehicleCard, { type VehicleCardProps } from "@features/inventory/VehicleCard/VehicleCard";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/RelatedVehicles/RelatedVehicles.module.css";

interface Group {
  label: string;
  href: string;
  cards: readonly VehicleCardProps[];
}

interface VehicleRowProps {
  group: Group;
  branch?: boolean;
  inventoryHref?: string | undefined;
}

const VehicleRow: React.FC<VehicleRowProps> = ({ group, branch = false, inventoryHref }) => {
  const heading = React.useId();
  const list = React.useId();
  const track = React.useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = React.useState(false);
  const [next, setNext] = React.useState(false);

  React.useEffect(() => {
    const row = track.current;
    if (!row) {
      return;
    }
    const measure = () => {
      setPrevious(row.scrollLeft > 1);
      setNext(row.scrollWidth - row.clientWidth - row.scrollLeft > 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, [group.cards.length]);

  const move = (direction: number) => {
    const row = track.current;
    const first = row?.children[0];
    const second = row?.children[1];
    if (first && second) {
      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
      row?.scrollBy({ left: direction * step });
    }
  };
  return (
    <section className={styles.section} data-branch={branch} aria-labelledby={heading}>
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <p className={styles.label}>
              <Icon name={branch ? "location" : "car"} size={19} />
              {group.label}
            </p>
            <h2 id={heading}>{branch ? "More from this dealership" : "Similar vehicles"}</h2>
          </div>
          <div className={styles.actions}>
            <Link to={group.href}>
              {branch ? "View dealership inventory" : "View all matches"}
              <Icon name="arrow" size={20} />
            </Link>
            {(previous || next) && (
              <div className={styles.controls}>
                <button
                  type="button"
                  aria-label="Previous vehicle"
                  aria-controls={list}
                  aria-disabled={!previous}
                  onClick={() => previous && move(-1)}
                >
                  <Icon name="arrow" size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next vehicle"
                  aria-controls={list}
                  aria-disabled={!next}
                  onClick={() => next && move(1)}
                >
                  <Icon name="arrow" size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div ref={track} id={list} className={styles.track}>
          {group.cards.map((card) => (
            <VehicleCard key={card.to} {...card} inventoryHref={inventoryHref ?? group.href} />
          ))}
        </div>
      </div>
    </section>
  );
};

interface RelatedVehiclesProps {
  similar: Group | null;
  dealership: Group | null;
  inventoryHref?: string;
}

const RelatedVehicles: React.FC<RelatedVehiclesProps> = ({
  similar,
  dealership,
  inventoryHref,
}) => (
  <>
    {similar && <VehicleRow group={similar} inventoryHref={inventoryHref} />}
    {dealership && <VehicleRow group={dealership} branch inventoryHref={inventoryHref} />}
  </>
);
export default RelatedVehicles;
