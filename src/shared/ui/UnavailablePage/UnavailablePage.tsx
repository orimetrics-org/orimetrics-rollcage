import React from "react";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import RetryLink from "@shared/ui/Button/RetryLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@shared/ui/UnavailablePage/UnavailablePage.module.css";

interface UnavailablePageProps {
  title: string;
  description: string;
  returnTo: string;
  returnLabel: string;
  retryAfterSeconds?: number;
}
const UnavailablePage: React.FC<UnavailablePageProps> = ({
  title,
  description,
  returnTo,
  returnLabel,
  retryAfterSeconds,
}) => (
  <section className={styles.page}>
    <div className={styles.symbol}>
      <Icon name="car" size={36} />
    </div>
    <h1>{title}</h1>
    <p>{description}</p>
    <div className={styles.actions}>
      {retryAfterSeconds !== undefined && <RetryLink retryAfterSeconds={retryAfterSeconds} />}
      <ButtonLink to={returnTo} variant="secondary">
        {returnLabel} <Icon name="arrow" />
      </ButtonLink>
    </div>
  </section>
);
export default UnavailablePage;
