import React from "react";
import { Link } from "react-router";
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
const Home: React.FC<HomeProps> = ({
  title,
  description,
  availability,
  heroImage,
  heroImageAlt,
  sellTitle,
  sellDescription,
  collection,
}) => (
  <div className={styles.home}>
    <section className={styles.hero} aria-labelledby="home-heading">
      <div className={styles.heroContent}>
        <h1 id="home-heading">{title}</h1>
        <p className={styles.introduction}>{description}</p>
        <div className={styles.actions}>
          <ButtonLink to="/vehicles">
            Explore vehicles <Icon name="arrow" />
          </ButtonLink>
          <Link className={styles.textLink} to="/sell">
            Sell your car <Icon name="arrow" size={18} />
          </Link>
        </div>
        <p className={styles.availability}>{availability}</p>
      </div>
      <figure className={styles.heroFigure}>
        <img src={heroImage} alt={heroImageAlt} width="1536" height="1024" fetchPriority="high" />
        <figcaption>Space for wherever life takes you.</figcaption>
      </figure>
    </section>
    <section className={styles.collection} aria-labelledby="collection-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="collection-heading">Find your kind of drive.</h2>
          <p>Start with the details that matter to you.</p>
        </div>
        <Link className={styles.textLink} to="/vehicles">
          View collection <Icon name="arrow" size={18} />
        </Link>
      </div>
      {collection}
    </section>
    <section className={styles.sell} aria-labelledby="sell-heading">
      <div>
        <h2 id="sell-heading">{sellTitle}</h2>
        <p>{sellDescription}</p>
        <ButtonLink to="/sell" variant="secondary">
          About selling your car <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div className={styles.sellNote}>
        <Icon name="car" size={48} />
        <p>Your next journey can start with the car you have now.</p>
        <span>Appraisals · Coming soon</span>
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
);
export default Home;
