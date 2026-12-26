import React from "react";
import styles from "@features/inventory/InventoryUnavailable/InventoryUnavailable.module.css";

interface InventoryUnavailableProps {
  children: React.ReactNode;
}

const InventoryUnavailable: React.FC<InventoryUnavailableProps> = ({ children }) => (
  <div className={styles.unavailable}>
    <div className={styles.copy}>{children}</div>
    <img src="/images/collection-cover.webp" width="1774" height="887" alt="" loading="lazy" />
  </div>
);
export default InventoryUnavailable;
