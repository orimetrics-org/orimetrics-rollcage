import React from "react";
import Icon from "@shared/ui/Icon/Icon";
import type { VehicleCardProps } from "@features/inventory/VehicleCard/VehicleCard";
import VehicleCard from "@features/inventory/VehicleCard/VehicleCard";
import styles from "@features/inventory/Collection.module.css";

interface CollectionProps {
  cards: readonly VehicleCardProps[];
  filtered?: boolean;
  emptyAction?: React.ReactNode;
}

const Collection: React.FC<CollectionProps> = ({ cards, filtered = false, emptyAction }) =>
  cards.length ? (
    <div className={styles.grid}>
      {cards.map((card) => (
        <VehicleCard key={card.to} {...card} />
      ))}
    </div>
  ) : (
    <div className={styles.empty}>
      <Icon name="search" size={32} />
      <h3>{filtered ? "No vehicles match" : "No vehicles to show right now."}</h3>
      {emptyAction}
    </div>
  );

export default Collection;
