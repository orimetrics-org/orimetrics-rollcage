import React from "react";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/InventoryUnavailable/InventoryUnavailable.module.css";

const InventoryUnavailable = (): React.JSX.Element => (
  <div className={styles.unavailable}>
    <span className={styles.symbol}>
      <Icon name="car" size={32} />
    </span>
    <div>
      <h3>Our collection is on its way.</h3>
      <p>Vehicle photos, prices, and details will be available here soon.</p>
    </div>
    <span className={styles.status}>Coming soon</span>
  </div>
);
export default InventoryUnavailable;
