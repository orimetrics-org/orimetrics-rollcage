import React from "react";

import styles from "@shared/ui/EmptyState/EmptyState.module.css";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = (props) => {
  const { title, description, action } = props;
  const titleId = React.useId();

  return (
    <section className={styles.empty} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      <p>{description}</p>
      {action && <div>{action}</div>}
    </section>
  );
};

export default EmptyState;
