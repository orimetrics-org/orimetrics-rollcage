import React from "react";

import styles from "@shared/ui/Notice/Notice.module.css";

interface NoticeProps {
  title: string;
  message: string;
  tone?: "info" | "success" | "warning" | "error";
}

const Notice: React.FC<NoticeProps> = (props) => {
  const { title, message, tone = "info" } = props;
  const content = (
    <React.Fragment>
      <strong className={styles.title}>{title}</strong>
      <span>{message}</span>
    </React.Fragment>
  );

  if (tone === "error") {
    return (
      <div className={styles.notice} data-tone={tone} role="alert" aria-atomic="true">
        {content}
      </div>
    );
  }

  return (
    <output className={styles.notice} data-tone={tone} aria-live="polite" aria-atomic="true">
      {content}
    </output>
  );
};

export default Notice;
