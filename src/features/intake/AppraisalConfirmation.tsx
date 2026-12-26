import React from "react";

import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/intake/Intake.module.css";

interface AppraisalConfirmationProps {
  reference: string;
  message: string;
}

const AppraisalConfirmation: React.FC<AppraisalConfirmationProps> = ({ reference, message }) => {
  const [copied, setCopied] = React.useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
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
        <h3 className={styles.heading}>
          <Icon name="check" size={26} />
          Request received
        </h3>
        <p>{message}</p>
      </div>
      <button type="button" onClick={() => void copy()}>
        <Icon name={copied === "copied" ? "check" : "copy"} size={17} />
        {copied === "copied" ? "Reference copied" : "Copy reference"}
      </button>
      {copied === "failed" && (
        <output>Couldn’t copy the reference. Select it above to copy it manually.</output>
      )}
    </div>
  );
};
export default AppraisalConfirmation;
