import React from "react";

import LoadIntake from "@features/intake/LoadIntake";
import { VehicleImage } from "@features/inventory/index.inventory";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/intake/VehicleInquiry.module.css";

interface VehicleInquiryProps {
  organization: string;
  listing: string;
  origin: string;
  title: string;
  status: string;
  price: string;
  dealership: string;
  cover: string | null;
}

const VehicleInquiry: React.FC<VehicleInquiryProps> = ({
  organization,
  listing,
  origin,
  title,
  status,
  price,
  dealership,
  cover,
}) => (
  <div className={styles.layout}>
    <div className={styles.vehicle}>
      {cover && (
        <div className={styles.photo}>
          <VehicleImage src={cover} alt="" thumbnail />
        </div>
      )}
      <div className={styles.identity}>
        <p className={styles.status}>
          <Icon name="car" size={19} /> {status}
        </p>
        <p className={styles.title}>{title}</p>
        <p className={styles.price}>{price}</p>
      </div>
      <a href="#dealership" className={styles.destination}>
        <Icon name="location" size={19} /> {dealership} <Icon name="arrow" size={18} />
      </a>
    </div>
    <div className={styles.panel}>
      <LoadIntake kind="inquiry" organization={organization} slug={listing} origin={origin} />
    </div>
  </div>
);

export default VehicleInquiry;
