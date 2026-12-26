import React from "react";

import type { Business } from "@features/dealerships/details";
import styles from "@features/dealerships/Dealerships.module.css";

interface IdentityProps {
  business: Business;
}

const Identity: React.FC<IdentityProps> = ({ business }) => {
  const { logo, name, primary, accent } = business;
  const [failed, setFailed] = React.useState<string | null>(null);
  const inspect = React.useCallback(
    (image: HTMLImageElement | null) => {
      if (image?.complete && image.naturalWidth === 0) {
        setFailed(logo);
      }
    },
    [logo],
  );
  const initials = name
    .split(/\s+/u)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("");
  return (
    <span
      className={styles.mark}
      aria-hidden="true"
      data-branded={Boolean(primary || accent)}
      style={
        {
          "--primary": primary ?? undefined,
          "--accent": accent ?? undefined,
        } as React.CSSProperties
      }
    >
      {initials}
      {logo && failed !== logo && (
        <img
          ref={inspect}
          src={logo}
          referrerPolicy="no-referrer"
          alt=""
          width="80"
          height="64"
          onError={() => setFailed(logo)}
        />
      )}
    </span>
  );
};

export default Identity;
