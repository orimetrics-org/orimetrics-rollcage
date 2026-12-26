import React from "react";
import styles from "@shared/ui/Brand/Brand.module.css";

interface BrandProps {
  name: string;
  logoSrc?: string | null;
  variant?: "header" | "footer";
}
const Brand: React.FC<BrandProps> = ({ name, logoSrc, variant = "header" }) => (
  <span className={styles.brand} data-variant={variant}>
    {logoSrc ? (
      <img src={logoSrc} alt={name} width="180" height="40" />
    ) : (
      <>
        <span className={styles.mark} aria-hidden="true">
          {name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")}
        </span>
        <span>{name}</span>
      </>
    )}
  </span>
);
export default Brand;
