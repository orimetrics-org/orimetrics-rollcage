import React from "react";

import { Link } from "react-router";
import type { Branch, Business } from "@features/dealerships/details";
import {
  addressCity,
  directions,
  directoryHref,
  hasDirectContact,
} from "@features/dealerships/details";
import Identity from "@features/dealerships/Identity";
import Contacts, { Direct } from "@features/dealerships/Contacts";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/dealerships/Dealerships.module.css";

interface DirectoryProps {
  company: Business;
  locations: Branch[];
  offset: number;
  total: number;
  previous: number | null;
  next: number | null;
}

const Directory: React.FC<DirectoryProps> = ({
  company,
  locations,
  offset,
  total,
  previous,
  next,
}) => {
  const heading = React.useRef<HTMLHeadingElement>(null);
  const lastOffset = React.useRef(offset);
  React.useEffect(() => {
    if (lastOffset.current !== offset) {
      heading.current?.focus();
      lastOffset.current = offset;
    }
  }, [offset]);
  return (
    <div className={styles.content}>
      <section aria-labelledby="locations">
        <div className={styles.heading}>
          <h2 id="locations" ref={heading} tabIndex={-1}>
            Find a location
          </h2>
          {locations.length > 0 && (
            <p>
              {total > locations.length && `${offset + 1}–${offset + locations.length} of `}
              {total} {total === 1 ? "dealership" : "dealerships"}
            </p>
          )}
        </div>
        {!locations.length && (
          <p className={styles.empty}>
            {offset
              ? "No locations on this page."
              : "There are no dealership locations to show right now."}
          </p>
        )}
        <div className={styles.grid}>
          {locations.map((location) => (
            <article key={location.href} className={styles.card} aria-label={location.name}>
              <div className={styles.identity}>
                <Identity business={location} />
                <div>
                  {location.city && (
                    <p className={styles.eyebrow}>
                      <Icon name="location" size={16} />
                      {location.city}
                    </p>
                  )}
                  <h3>{location.name}</h3>
                </div>
              </div>
              <div className={styles.info}>
                {location.address && (
                  <a
                    className={styles.address}
                    href={directions(location.address, addressCity(location, company))}
                    rel="noreferrer"
                  >
                    {location.address} <Icon name="arrow" size={17} />
                  </a>
                )}
                {hasDirectContact(location) && <Direct business={location} />}
              </div>
              <div className={styles.links}>
                <Link
                  className={styles.view}
                  to={location.href}
                  state={{ directory: directoryHref(offset) }}
                  aria-label={"View dealership " + location.name}
                >
                  View dealership <Icon name="arrow" size={18} />
                </Link>
                <Link
                  className={styles.vehicles}
                  to={location.inventoryHref}
                  aria-label={"Vehicles at " + location.name}
                >
                  <Icon name="car" size={19} /> Vehicles
                </Link>
              </div>
            </article>
          ))}
        </div>
        {(previous !== null || next !== null) && (
          <nav className={styles.pages} aria-label="Dealership pages">
            {previous !== null && (
              <Link to={directoryHref(previous)} rel="prev">
                <Icon name="arrow" /> Previous locations
              </Link>
            )}
            {next !== null && (
              <Link to={directoryHref(next)} rel="next">
                More locations <Icon name="arrow" />
              </Link>
            )}
          </nav>
        )}
      </section>
      <Contacts business={company} company />
    </div>
  );
};

export default Directory;
