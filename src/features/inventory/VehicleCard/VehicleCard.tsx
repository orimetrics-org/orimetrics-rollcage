import React from "react";
import { Link } from "react-router";
import Icon from "@shared/ui/Icon/Icon";
import VehicleImage from "@features/inventory/VehicleImage/VehicleImage";
import styles from "@features/inventory/VehicleCard/VehicleCard.module.css";

export interface VehicleSpecification {
  key: string;
  label: string;
  value: string;
  unit?: string;
  icon?: "calendar" | "gauge" | "transmission" | "fuel";
}

export interface VehicleCardProps {
  title: string;
  subtitle: string;
  price: string;
  specifications: readonly VehicleSpecification[];
  imageSrc: string | null;
  imageAlt: string;
  to: string;
  label?: string;
  linkId?: string;
  inventoryHref?: string;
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
  inventoryHref,
}) => {
  const priceId = React.useId();
  return (
    <article className={styles.card}>
      <Link
        id={linkId}
        className={styles.link}
        to={to}
        state={inventoryHref ? { inventoryHref } : undefined}
        aria-label={"View vehicle: " + title}
        aria-describedby={priceId}
      >
        <div className={styles.media}>
          <VehicleImage src={imageSrc} alt={imageAlt} />
          {label && <span className={styles.label}>{label}</span>}
        </div>
        <div className={styles.body}>
          <div className={styles.identity}>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            <h3>{title}</h3>
          </div>
          {specifications.length > 0 && (
            <ul className={styles.specifications} aria-label="Vehicle specifications">
              {specifications.map(({ key, label: name, value, icon }) => (
                <li key={key}>
                  {icon && <Icon name={icon} size={18} />}
                  <span>
                    <span className={icon ? styles.visuallyHidden : styles.specLabel}>{name} </span>
                    {value}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className={styles.footer}>
            <p id={priceId} className={styles.price}>
              {price}
            </p>
            <span className={styles.details} aria-hidden="true">
              <span>View vehicle</span>
              <Icon name="arrow" size={22} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};
export default VehicleCard;
