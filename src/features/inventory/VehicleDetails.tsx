import React from "react";
import type { VehicleListing } from "@orimetrics/sdk";
import VehicleImage from "@features/inventory/VehicleImage/VehicleImage";
import ContactLinks from "@shared/ui/ContactLinks/ContactLinks";
import Page from "@shared/ui/Page/Page";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import styles from "@features/inventory/Inventory.module.css";

interface VehicleDetailsProps {
  item: Pick<
    VehicleListing,
    "title" | "description" | "askingPriceUsd" | "availability" | "specifications"
  > & {
    dealership: Pick<
      VehicleListing["dealership"],
      "name" | "city" | "address" | "publicPhone" | "publicEmail"
    >;
  };
  inquiry?: React.ReactNode;
  images: readonly { src: string; alt: string }[];
}

const VehicleDetails: React.FC<VehicleDetailsProps> = ({ item, images, inquiry }) => {
  const { dealership, availability } = item;
  return (
    <Page
      title={item.title}
      description={
        availability === "sold" ? "Sold" : `USD ${item.askingPriceUsd} · ${availability}`
      }
    >
      <div className={styles.details}>
        <div className={styles.gallery}>
          {images.length ? (
            images.map(({ src, alt }, index) => (
              <VehicleImage
                key={src}
                src={src}
                alt={alt}
                loading={index === 0 ? "eager" : "lazy"}
              />
            ))
          ) : (
            <VehicleImage src={null} alt="" />
          )}
        </div>
        <div className={styles.summary}>
          <p>{item.description}</p>
          <dl>
            {Object.entries(item.specifications).map(([key, value]) =>
              value !== null && value !== "" ? (
                <div key={key}>
                  <dt>{key.replace(/([A-Z])/gu, " $1")}</dt>
                  <dd>{value}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <h2>{dealership.name}</h2>
          <p>{[dealership.address, dealership.city].filter(Boolean).join(", ")}</p>
          {availability !== "sold" && (
            <>
              <ContactLinks phone={dealership.publicPhone} email={dealership.publicEmail} />
              {inquiry}
            </>
          )}
        </div>
      </div>
      <div>
        <ButtonLink to="/vehicles" variant="secondary">
          Back to vehicles
        </ButtonLink>
      </div>
    </Page>
  );
};
export default VehicleDetails;
