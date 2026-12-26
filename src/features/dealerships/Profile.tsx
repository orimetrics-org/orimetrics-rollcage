import React from "react";
import { Link } from "react-router";
import type { Branch, Business } from "@features/dealerships/details";
import { addressCity, hasDetails } from "@features/dealerships/details";
import Contacts from "@features/dealerships/Contacts";
import type { VehicleCardProps } from "@features/inventory/index.inventory";
import { Collection } from "@features/inventory/index.inventory";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/dealerships/Dealerships.module.css";

interface ProfileProps {
  location: Branch;
  company: Business;
  inventory: { total: number; cards: VehicleCardProps[] } | null;
}

const Profile: React.FC<ProfileProps> = ({ location, company, inventory }) => {
  const empty = inventory?.total === 0;
  const more = inventory && inventory.total > inventory.cards.length;
  return (
    <div className={styles.content}>
      {hasDetails(location) ? (
        <Contacts business={location} city={addressCity(location, company)} />
      ) : (
        <Contacts business={company} company />
      )}
      <section aria-labelledby="inventory">
        <div className={styles.heading}>
          <h2 id="inventory">Vehicles at {location.name}</h2>
          <Link to={more ? location.inventoryHref : "/vehicles"}>
            {more ? `View all ${inventory.total} vehicles` : "Browse all vehicles"}{" "}
            <Icon name="arrow" />
          </Link>
        </div>
        {inventory && inventory.cards.length > 0 ? (
          <Collection
            cards={inventory.cards.map((card) => ({
              ...card,
              inventoryHref: location.inventoryHref,
            }))}
          />
        ) : (
          <p className={styles.empty}>
            {empty
              ? "There are no vehicles listed at this location right now."
              : "We couldn’t load this location’s vehicles. Please try again later."}
          </p>
        )}
      </section>
    </div>
  );
};

export default Profile;
