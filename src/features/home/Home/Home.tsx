import React from "react";
import { Form, Link } from "react-router";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/home/Home/Home.module.css";

export interface HomeContent {
  title: string;
  description: string;
  availability: string;
  heroImage: string;
  heroImageAlt: string;
  sellTitle: string;
  sellDescription: string;
  collectionTitle: string;
  collectionDescription: string;
  sellingSteps: readonly { title: string; description: string }[];
  guide: { title: string; items: readonly { title: string; description: string }[] };
  faq: {
    title: string;
    description: string;
    items: readonly { question: string; answer: string }[];
  };
}
interface HomeProps extends HomeContent {
  collection: React.ReactNode;
  searchAction?: string;
  searchQuery?: string;
  searchFields?: React.ReactNode;
  onSearchSubmit?: React.FormEventHandler<HTMLFormElement>;
  sellHref?: string;
  sellActionLabel?: string;
  collectionHref?: string;
  showCollectionLink?: boolean;
  quickSearches?: React.ReactNode;
  moreCollections?: React.ReactNode;
}
const Home: React.FC<HomeProps> = ({
  title,
  description,
  availability,
  heroImage,
  heroImageAlt,
  sellTitle,
  sellDescription,
  collectionTitle,
  collectionDescription,
  sellingSteps,
  guide,
  faq,
  collection,
  searchAction = "/vehicles",
  searchQuery = "",
  searchFields,
  onSearchSubmit,
  sellHref = "/sell",
  sellActionLabel = "About selling your car",
  collectionHref = "/vehicles",
  showCollectionLink = true,
  quickSearches,
  moreCollections,
}) => (
  <div className={styles.home}>
    <section className={styles.hero} aria-labelledby="home-heading">
      <img
        className={styles.heroImage}
        src={heroImage}
        alt={heroImageAlt}
        width="1536"
        height="1024"
        fetchPriority="high"
      />
      <div className={styles.heroInner}>
        <div className={styles.heroContent}>
          <h1 id="home-heading">{title}</h1>
          <p className={styles.introduction}>{description}</p>
          <search aria-label="Vehicle search">
            <Form
              className={styles.heroSearch}
              method="get"
              action={searchAction}
              onSubmit={(event) => onSearchSubmit?.(event)}
            >
              {searchFields}
              <label htmlFor="home-search">What are you looking for?</label>
              <p id="home-search-availability" className={styles.availability}>
                {availability}
              </p>
              <div className={styles.searchControl}>
                <input
                  key={searchQuery}
                  id="home-search"
                  name="q"
                  type="search"
                  defaultValue={searchQuery}
                  placeholder="Search by make or model"
                  maxLength={120}
                  aria-describedby="home-search-availability"
                />
                <button type="submit" aria-label="Search vehicles">
                  <Icon name="search" />
                  <span>Search</span>
                </button>
              </div>
            </Form>
          </search>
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
    </section>
    <div className={styles.quickBar}>
      <div className={styles.quickInner}>
        <span className={styles.quickLabel}>Quick searches</span>
        {quickSearches ?? (
          <div className={styles.quickLinks}>
            <Link to="/vehicles">All vehicles</Link>
            <Link to="/vehicles?condition=used">Used vehicles</Link>
            <Link to="/vehicles?condition=new">New vehicles</Link>
            <Link to="/sell">Sell your car</Link>
          </div>
        )}
      </div>
    </div>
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
          <ButtonLink to="/sell">
            {sellActionLabel} <Icon name="arrow" />
          </ButtonLink>
        </div>
        <ol className={styles.sellSteps}>
          {sellingSteps.map(({ title: stepTitle, description: stepDescription }, index) => (
            <li key={stepTitle}>
              <span className={styles.stepNumber}>0{index + 1}</span>
              <div>
                <h3>{stepTitle}</h3>
                <p>{stepDescription}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.guide} aria-labelledby="guide-heading">
        <h2 id="guide-heading">{guide.title}</h2>
        <div className={styles.guideItems}>
          {guide.items.map(({ title: guideTitle, description: guideDescription }) => (
            <div key={guideTitle}>
              <h3>{guideTitle}</h3>
              <p>{guideDescription}</p>
            </div>
          ))}
        </div>
      </section>
      <section
        id="questions"
        className={styles.questions}
        aria-labelledby="questions-heading"
        tabIndex={-1}
      >
        <div>
          <h2 id="questions-heading">{faq.title}</h2>
          <p>{faq.description}</p>
        </div>
        <div className={styles.questionList}>
          {faq.items.map(({ question, answer }) => (
            <details key={question}>
              <summary>
                {question}
                <Icon name="plus" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  </div>
);
export default Home;
