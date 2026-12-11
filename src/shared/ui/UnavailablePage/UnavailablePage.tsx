import React from "react";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@shared/ui/UnavailablePage/UnavailablePage.module.css";

interface UnavailablePageProps {
  title: string;
  description: string;
  returnTo: string;
  returnLabel: string;
}
const UnavailablePage: React.FC<UnavailablePageProps> = ({
  title,
  description,
  returnTo,
  returnLabel,
}) => (
  <section className={styles.page}>
    <div className={styles.symbol}>
      <Icon name="car" size={36} />
    </div>
    <h1>{title}</h1>
    <p>{description}</p>
    <ButtonLink to={returnTo} variant="secondary">
      {returnLabel} <Icon name="arrow" />
    </ButtonLink>
  </section>
);
export default UnavailablePage;
