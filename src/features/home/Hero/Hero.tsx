import React from "react";
import { Form, Link } from "react-router";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/home/Hero/Hero.module.css";

export interface HeroContent {
  title: string;
  description: string;
  availability: string;
  heroImage: string;
  heroImageAlt: string;
}
export interface HeroOptions {
  searchAction?: string;
  searchQuery?: string;
  searchFields?: React.ReactNode;
  onSearchSubmit?: React.FormEventHandler<HTMLFormElement>;
  sellHref?: string;
  quickSearches?: React.ReactNode;
}
interface HeroProps extends HeroContent, HeroOptions {
  collectionHref: string;
}

const Hero: React.FC<HeroProps> = ({
  title,
  description,
  availability,
  heroImage,
  heroImageAlt,
  searchAction = "/vehicles",
  searchQuery = "",
  searchFields,
  onSearchSubmit,
  sellHref = "/sell",
  collectionHref,
  quickSearches,
}) => (
  <section className={styles.hero} aria-labelledby="home-heading">
    <div className={styles.scene}>
      <div className={styles.heroInner}>
        <div className={styles.headline}>
          <h1 id="home-heading">{title}</h1>
          <p className={styles.introduction}>{description}</p>
        </div>
        <img
          className={styles.heroImage}
          src={heroImage}
          alt={heroImageAlt}
          width="1774"
          height="887"
          fetchPriority="high"
        />
        <div className={styles.actions}>
          <Link className={styles.heroLink} to={collectionHref}>
            Explore vehicles <Icon name="arrow" />
          </Link>
          <Link className={styles.textLink} to={sellHref}>
            Sell your car <Icon name="arrow" size={18} />
          </Link>
        </div>
      </div>
    </div>
    <div className={styles.finder}>
      <search aria-label="Vehicle search">
        <Form method="get" action={searchAction} onSubmit={(event) => onSearchSubmit?.(event)}>
          {searchFields}
          <div className={styles.searchLabel}>
            <label htmlFor="home-search">What are you looking for?</label>
            {availability && (
              <p id="home-search-availability" className={styles.availability}>
                {availability}
              </p>
            )}
          </div>
          <div className={styles.searchControl}>
            <Icon name="search" size={22} />
            <input
              key={searchQuery}
              id="home-search"
              name="q"
              type="search"
              defaultValue={searchQuery}
              placeholder="Make or model"
              maxLength={200}
              aria-describedby={availability ? "home-search-availability" : undefined}
            />
            <button type="submit" aria-label="Search vehicles">
              Search
            </button>
          </div>
        </Form>
      </search>
      <div className={styles.shortcuts}>
        <span className={styles.quickLabel}>Quick searches</span>
        {quickSearches ?? (
          <div className={styles.quickLinks}>
            <Link to="/vehicles">All vehicles</Link>
            <Link to="/vehicles?condition=used">Used vehicles</Link>
            <Link to="/vehicles?condition=new">New vehicles</Link>
          </div>
        )}
      </div>
    </div>
  </section>
);
export default Hero;
