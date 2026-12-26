import React from "react";
import { Link } from "react-router";
import Hero, { type HeroContent, type HeroOptions } from "@features/home/Hero/Hero";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/home/Home/Home.module.css";

export interface HomeContent extends HeroContent {
  sellTitle: string;
  sellDescription: string;
  collectionTitle: string;
  collectionDescription: string;
}
interface HomeProps extends HomeContent, HeroOptions {
  collection: React.ReactNode;
  collectionHref?: string;
  showCollectionLink?: boolean;
  moreCollections?: React.ReactNode;
}

const Home: React.FC<HomeProps> = ({
  sellTitle,
  sellDescription,
  collectionTitle,
  collectionDescription,
  collection,
  collectionHref = "/vehicles",
  showCollectionLink = true,
  moreCollections,
  ...hero
}) => (
  <>
    <Hero {...hero} collectionHref={collectionHref} />
    <div className={styles.content}>
      <section id="collection" className={styles.collection} aria-labelledby="collection-heading">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="collection-heading" tabIndex={-1}>
              {collectionTitle}
            </h2>
            <p>{collectionDescription}</p>
          </div>
          {showCollectionLink && (
            <Link className={styles.textLink} to={collectionHref}>
              View collection <Icon name="arrow" size={18} />
            </Link>
          )}
        </div>
        {collection}
      </section>
      {moreCollections}
      <section className={styles.sell} aria-labelledby="sell-heading">
        <div className={styles.sellCopy}>
          <h2 id="sell-heading" tabIndex={-1}>
            {sellTitle}
          </h2>
          <p>{sellDescription}</p>
        </div>
        <ButtonLink to="/sell">
          Sell your car <Icon name="arrow" />
        </ButtonLink>
      </section>
    </div>
  </>
);
export default Home;
