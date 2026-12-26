import React from "react";
import { Link, useLocation } from "react-router";

import type { Branch } from "@features/dealerships/details";
import { useHydrated } from "@shared/hooks/useHydrated";
import Identity from "@features/dealerships/Identity";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/dealerships/Dealerships.module.css";

interface BannerProps {
  image: string;
  title: string;
  description?: string;
  location?: Branch;
  unavailable?: "setup" | "failed";
}

const Banner: React.FC<BannerProps> = ({ image, title, description, location, unavailable }) => {
  const { pathname, search, state } = useLocation();
  const from: unknown = useHydrated() && state?.directory;
  const directory =
    typeof from === "string" && /^\/dealerships\?offset=\d{1,6}$/u.test(from)
      ? from
      : "/dealerships";
  const detail = pathname !== "/dealerships" && pathname !== "/dealerships/";
  let intro = description;
  if (unavailable === "setup") {
    intro = "Our dealership details will be available soon.";
  } else if (unavailable === "failed") {
    intro = "We couldn’t load the dealership details. Please try again later.";
  }
  return (
    <div className={styles.banner} data-unavailable={Boolean(unavailable)}>
      <img src={image} alt="" fetchPriority="high" />
      <div className={styles.inner}>
        <div className={styles.intro}>
          {detail && (
            <Link to={directory} className={styles.back}>
              <Icon name="arrow" size={18} /> All dealerships
            </Link>
          )}
          {location ? (
            <div className={styles.identity}>
              <Identity business={location} />
              <div>
                {location.city && (
                  <p className={styles.eyebrow}>
                    <Icon name="location" size={17} />
                    {location.city}
                  </p>
                )}
                <h1>{title}</h1>
              </div>
            </div>
          ) : (
            <h1>{title}</h1>
          )}
          {intro && <p className={styles.description}>{intro}</p>}
          {location && (
            <div className={styles.actions}>
              <ButtonLink to={location.inventoryHref}>
                View inventory <Icon name="arrow" size={19} />
              </ButtonLink>
            </div>
          )}
          {unavailable && (
            <div className={styles.actions}>
              {unavailable === "failed" && (
                <ButtonLink to={pathname + search}>Try again</ButtonLink>
              )}
              <ButtonLink to="/">
                Return home <Icon name="arrow" size={18} />
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Banner;
