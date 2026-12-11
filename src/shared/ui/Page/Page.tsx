import React from "react";

import styles from "@shared/ui/Page/Page.module.css";

interface PageProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

const Page: React.FC<PageProps> = (props) => {
  const { title, description, children } = props;
  const titleId = React.useId();

  return (
    <section className={styles.page} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h1 id={titleId}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </header>
      {children && <div className={styles.content}>{children}</div>}
    </section>
  );
};

export default Page;
