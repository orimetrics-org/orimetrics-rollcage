import React from "react";

import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/intake/Intake.module.css";

interface RequestConfirmationProps {
  reference: string | undefined;
  message: string;
}

const RequestConfirmation: React.FC<RequestConfirmationProps> = ({ reference, message }) => {
  const [copied, setCopied] = React.useState<"idle" | "copied" | "failed">("idle");
  const Heading = reference ? "h3" : "h2";
  const copy = async () => {
    if (!reference) {
      return;
    }
    try {
      await navigator.clipboard.writeText(reference);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  };
  return (
    <div className={styles.receipt}>
      <div aria-live="polite" aria-atomic="true">
        <Heading className={styles.heading}>
          <Icon name="check" size={reference ? 26 : 38} />
          Request received
        </Heading>
        <p>{message}</p>
      </div>
      {reference ? (
        <button type="button" onClick={() => void copy()}>
          <Icon name={copied === "copied" ? "check" : "copy"} size={17} />
          {copied === "copied" ? "Reference copied" : "Copy reference"}
        </button>
      ) : (
        <a href="#main-content">
          <Icon name="arrow" size={18} /> Back to vehicle
        </a>
      )}
      {copied === "failed" && (
        <output>Couldn’t copy the reference. Select it above to copy it manually.</output>
      )}
    </div>
  );
};
export default RequestConfirmation;
