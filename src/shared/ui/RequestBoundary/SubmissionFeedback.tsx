import React from "react";

import type { SubmissionState } from "@shared/ui/RequestBoundary/state";

import Button from "@shared/ui/Button/Button";
import Notice from "@shared/ui/Notice/Notice";
import styles from "@shared/ui/RequestBoundary/RequestBoundary.module.css";

interface SubmissionFeedbackProps {
  state: SubmissionState;
  onRecover?: () => void;
  recovering?: boolean;
  recoveryPrompt?: React.ReactNode;
}

const SubmissionFeedback: React.FC<SubmissionFeedbackProps> = (props) => {
  const { state, onRecover, recovering = false, recoveryPrompt } = props;

  switch (state.status) {
    case "idle":
      return null;
    case "pending":
      return (
        <Notice
          title="Sending your request"
          message="Please wait for confirmation before sending another request."
        />
      );
    case "accepted":
      return <Notice tone="success" title="Request received" message={state.message} />;
    case "error":
      return <Notice tone="error" title="Your request needs attention" message={state.message} />;
    case "unknown":
      return (
        <div className={styles.boundary}>
          <Notice tone="warning" title="We couldn't confirm the result" message={state.message} />
          {recoveryPrompt}
          {onRecover && (
            <div>
              <Button onClick={onRecover} pending={recovering} pendingLabel="Confirming…">
                Retry same request
              </Button>
            </div>
          )}
        </div>
      );
  }
};

export default SubmissionFeedback;
