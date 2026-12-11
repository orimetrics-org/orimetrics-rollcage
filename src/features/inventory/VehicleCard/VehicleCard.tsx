import React from "react";
import { Link } from "react-router";
import Icon from "@shared/ui/Icon/Icon";
import VehicleImage from "@features/inventory/VehicleImage/VehicleImage";
import styles from "@features/inventory/VehicleCard/VehicleCard.module.css";

export interface VehicleCardProps {
  title: string;
  subtitle: string;
  price: string;
  specifications: readonly string[];
  imageSrc: string | null;
  imageAlt: string;
  to: string;
  label?: string;
  linkId?: string;
}
const VehicleCard: React.FC<VehicleCardProps> = ({
  title,
  subtitle,
  price,
  specifications,
  imageSrc,
  imageAlt,
  to,
  label,
  linkId,
}) => {
  const priceId = React.useId();
  return (
    <article className={styles.card}>
      <Link
        id={linkId}
        className={styles.link}
        to={to}
        aria-label={"View vehicle: " + title}
        aria-describedby={priceId}
      >
        <div className={styles.media}>
          <VehicleImage src={imageSrc} alt={imageAlt} />
          {label ? <span className={styles.label}>{label}</span> : null}
        </div>
        <div className={styles.body}>
          <h3>{title}</h3>
          <p className={styles.subtitle}>{subtitle}</p>
          <p id={priceId} className={styles.price}>
            {price}
          </p>
          <ul className={styles.specifications} aria-label="Vehicle specifications">
            {specifications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <span className={styles.details}>
            View vehicle <Icon name="arrow" size={18} />
          </span>
        </div>
      </Link>
    </article>
  );
};
export default VehicleCard;
