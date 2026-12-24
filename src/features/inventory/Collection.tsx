import React from "react";
import type { VehicleCardProps } from "@features/inventory/VehicleCard/VehicleCard";
import VehicleCard from "@features/inventory/VehicleCard/VehicleCard";
import styles from "@features/inventory/Inventory.module.css";

interface CollectionProps {
  cards: readonly VehicleCardProps[];
}

const Collection: React.FC<CollectionProps> = ({ cards }) =>
  cards.length ? (
    <div className={styles.grid}>
      {cards.map((card) => (
        <VehicleCard key={card.to} {...card} />
      ))}
    </div>
  ) : (
    <p>No vehicles to show right now. Try a different search or check back later.</p>
  );

export default Collection;
