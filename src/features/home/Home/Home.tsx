import React from "react";
import { Form, Link } from "react-router";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/home/Home/Home.module.css";

interface HomeProps {
  title: string;
  description: string;
  availability: string;
  heroImage: string;
  heroImageAlt: string;
  sellTitle: string;
  sellDescription: string;
  collection: React.ReactNode;
  searchAction?: string;
  searchQuery?: string;
  collectionHref?: string;
  quickSearches?: React.ReactNode;
  moreCollections?: React.ReactNode;
}
const questions = [
  {
    question: "When can I browse the vehicle collection?",
    answer:
      "Our online collection is being prepared. Please check back soon for vehicle photos, specifications, prices, and availability.",
  },
  {
    question: "Will I be able to sell my car?",
    answer:
      "Online appraisal requests are coming soon. You will be able to share your vehicle details and photos for a dealership to review. An appraisal request is not a valuation or an offer.",
  },
  {
    question: "Can I reserve a vehicle online?",
    answer:
      "Online reservations are not available. Once vehicle inquiries are enabled, you will be able to ask the dealership about a vehicle and arrange the next steps.",
  },
];
const sellingSteps = [
  { title: "Share your vehicle", description: "Prepare its details, mileage, and recent photos." },
  {
    title: "Request an appraisal",
    description: "Once requests open, send your details for the dealership to review.",
  },
  {
    title: "Discuss the next steps",
    description:
      "An appraisal request starts a conversation. It is not an offer or a guaranteed valuation.",
  },
];
const buyingGuide = [
  {
    title: "Look at the details",
    description:
      "Compare the year, mileage, transmission, and specifications that fit your day-to-day driving.",
  },
  {
    title: "Take a closer look",
    description:
      "Review the photos and note any questions you want to ask about a vehicle’s condition.",
  },
  {
    title: "Talk it through",
    description:
      "Confirm availability and the next steps with the dealership before making a decision.",
  },
];
const Home: React.FC<HomeProps> = ({
  title,
  description,
  availability,
  heroImage,
  heroImageAlt,
  sellTitle,
  sellDescription,
  collection,
  searchAction = "/vehicles",
  searchQuery = "",
  collectionHref = "/vehicles",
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
            <Form className={styles.heroSearch} method="get" action={searchAction}>
              <label htmlFor="home-search">What are you looking for?</label>
              <div className={styles.searchControl}>
                <input
                  key={searchQuery}
                  id="home-search"
                  name="q"
                  type="search"
                  defaultValue={searchQuery}
                  placeholder="Search by make or model"
                  maxLength={120}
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
            <Link className={styles.textLink} to="/sell">
              Sell your car <Icon name="arrow" size={18} />
            </Link>
          </div>
          <p className={styles.availability}>{availability}</p>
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
            <h2 id="collection-heading">Explore the collection</h2>
            <p>Find the details that matter to your next drive.</p>
          </div>
          <Link className={styles.textLink} to={collectionHref}>
            View collection <Icon name="arrow" size={18} />
          </Link>
        </div>
        {collection}
      </section>
      {moreCollections}
      <section className={styles.sell} aria-labelledby="sell-heading">
        <div className={styles.sellCopy}>
          <h2 id="sell-heading">{sellTitle}</h2>
          <p>{sellDescription}</p>
          <ButtonLink to="/sell">
            About selling your car <Icon name="arrow" />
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
        <h2 id="guide-heading">Choose with a clearer picture</h2>
        <div className={styles.guideItems}>
          {buyingGuide.map(({ title: guideTitle, description: guideDescription }) => (
            <div key={guideTitle}>
              <h3>{guideTitle}</h3>
              <p>{guideDescription}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="questions" className={styles.questions} aria-labelledby="questions-heading">
        <div>
          <h2 id="questions-heading">A few things to know.</h2>
          <p>Before you start your next journey.</p>
        </div>
        <div className={styles.questionList}>
          {questions.map(({ question, answer }) => (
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
