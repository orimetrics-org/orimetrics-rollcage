import React from "react";
import { Link } from "react-router";
import Hero, { type HeroContent, type HeroOptions } from "@features/home/Hero/Hero";
import Discovery, { type DiscoveryLinks } from "@features/home/Discovery/Discovery";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/home/Home/Home.module.css";

export interface HomeContent extends HeroContent {
  sellTitle: string;
  sellDescription: string;
  sellImage: string;
  collectionTitle: string;
  featuredTitle: string;
  brandTitle: string;
  typeTitle: string;
  collectionDescription: string;
}
interface HomeProps extends HomeContent, HeroOptions {
  collection: React.ReactNode;
  collectionHref?: string;
  collectionAction?: React.ReactNode;
  collectionCount?: number;
  moreCollections?: React.ReactNode;
  discovery: DiscoveryLinks | null;
}

const Home: React.FC<HomeProps> = ({
  sellTitle,
  sellDescription,
  sellImage,
  collectionTitle,
  featuredTitle,
  brandTitle,
  typeTitle,
  discovery,
  collectionDescription,
  collection,
  collectionHref = "/vehicles",
  collectionCount,
  collectionAction = (
    <Link className={styles.textLink} to={collectionHref}>
      {collectionCount && collectionCount > 1
        ? `View all ${collectionCount} vehicles`
        : "View collection"}
      <Icon name="arrow" size={18} />
    </Link>
  ),
  moreCollections,
  ...hero
}) => {
  const title = discovery ? featuredTitle : collectionTitle;
  return (
    <>
      <Hero {...hero} collectionHref={collectionHref} />
      <div className={styles.content}>
        <section
          id="collection"
          className={styles.collection}
          aria-labelledby={title ? "collection-heading" : undefined}
        >
          {title && (
            <div className={styles.sectionHeading}>
              <div>
                <div className={styles.titleRow}>
                  <h2 id="collection-heading" tabIndex={-1}>
                    {title}
                  </h2>
                  {!discovery && collectionCount !== undefined && (
                    <output className={styles.count} aria-live="polite">
                      {collectionCount} {collectionCount === 1 ? "result" : "results"}
                    </output>
                  )}
                </div>
                {collectionDescription && <p>{collectionDescription}</p>}
              </div>
              {collectionAction}
            </div>
          )}
          {collection}
        </section>
        {moreCollections}
        {discovery && <Discovery {...discovery} brandTitle={brandTitle} typeTitle={typeTitle} />}
        <section className={styles.sell} aria-labelledby="sell-heading">
          <img src={sellImage} alt="" width="1774" height="887" loading="lazy" />
          <div className={styles.sellCopy}>
            <h2 id="sell-heading" tabIndex={-1}>
              {sellTitle}
            </h2>
            <p>{sellDescription}</p>
            <ButtonLink to="/sell">
              Sell your car <Icon name="arrow" />
            </ButtonLink>
          </div>
        </section>
      </div>
    </>
  );
};
export default Home;
