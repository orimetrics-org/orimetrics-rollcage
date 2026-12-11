import React from "react";

import type { ReadState, SubmissionState } from "@shared/ui/RequestBoundary/state";

import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import SelectField from "@shared/ui/Field/SelectField";
import Page from "@shared/ui/Page/Page";
import RequestBoundary from "@shared/ui/RequestBoundary/RequestBoundary";
import SubmissionFeedback from "@shared/ui/RequestBoundary/SubmissionFeedback";
import styles from "@app/development/components.module.css";

const READ_OPTIONS = [
  { value: "ready", label: "Loaded" },
  { value: "loading", label: "Initial loading" },
  { value: "refreshing", label: "Refreshing" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
  { value: "limited", label: "Rate limited" },
  { value: "refresh-error", label: "Refresh error" },
] as const;

const SUBMISSION_OPTIONS = [
  { value: "idle", label: "Not submitted" },
  { value: "pending", label: "Sending" },
  { value: "accepted", label: "Accepted" },
  { value: "error", label: "Rejected" },
  { value: "unknown", label: "Unconfirmed" },
] as const;

const readPreviewState = (scenario: string): ReadState => {
  switch (scenario) {
    case "loading":
      return { status: "loading" };
    case "empty":
      return { status: "empty" };
    case "error":
      return { status: "error", message: "Please check your connection and try again." };
    case "limited":
      return {
        status: "error",
        message: "Too many requests. Please wait before trying again.",
        retryDisabled: true,
      };
    case "refreshing":
      return { status: "ready", refreshing: true };
    case "refresh-error":
      return {
        status: "ready",
        refreshError: "Showing previously loaded results. Try again for the latest information.",
      };
    default:
      return { status: "ready" };
  }
};

const submissionPreviewState = (scenario: string): SubmissionState => {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "accepted":
      return {
        status: "accepted",
        message: "Example acknowledgment received. No information was sent.",
      };
    case "error":
      return { status: "error", message: "Check the highlighted fields before trying again." };
    case "unknown":
      return {
        status: "unknown",
        message: "Your request may have arrived. Retry the same request to recover confirmation.",
      };
    default:
      return { status: "idle" };
  }
};

const StatePreview = (): React.JSX.Element => {
  const [readScenario, setReadScenario] = React.useState("ready");
  const [submissionScenario, setSubmissionScenario] = React.useState("idle");
  const [retryCount, setRetryCount] = React.useState(0);
  const [recoveryCount, setRecoveryCount] = React.useState(0);
  const [recovering, setRecovering] = React.useState(false);

  const retryRead = (): void => {
    setRetryCount((value) => value + 1);
    setReadScenario("ready");
  };

  const recoverSubmission = (): void => {
    setRecoveryCount((value) => value + 1);
    setRecovering(true);
  };

  return (
    <Page
      title="Request state preview"
      description="Local examples only. Select an outcome to inspect its presentation; no SDK requests are made."
    >
      <div className={styles.actions}>
        <ButtonLink to="/dev/components" variant="secondary">
          View components
        </ButtonLink>
        <ButtonLink to="/dev/error" variant="secondary">
          Preview route error
        </ButtonLink>
      </div>
      <div className={styles.columns}>
        <section className={styles.section} aria-labelledby="read-states-title">
          <h2 id="read-states-title">Loading information</h2>
          <SelectField
            label="Read outcome"
            value={readScenario}
            onChange={setReadScenario}
            options={READ_OPTIONS}
          />
          <RequestBoundary
            state={readPreviewState(readScenario)}
            loadingLabel="Loading example results…"
            emptyTitle="No results match your filters"
            emptyDescription="Try removing a filter to see more results."
            emptyAction={
              <Button onClick={() => setReadScenario("ready")} variant="secondary">
                Clear filters
              </Button>
            }
            onRetry={retryRead}
          >
            <p>Previously loaded example content.</p>
          </RequestBoundary>
          <output aria-live="polite">Retry actions: {retryCount}</output>
        </section>
        <section className={styles.section} aria-labelledby="submission-states-title">
          <h2 id="submission-states-title">Sending a request</h2>
          <SelectField
            label="Submission outcome"
            value={submissionScenario}
            onChange={(value) => {
              setSubmissionScenario(value);
              setRecovering(false);
            }}
            options={SUBMISSION_OPTIONS}
          />
          {submissionScenario === "idle" && (
            <p>Choose an outcome to preview submission feedback.</p>
          )}
          <SubmissionFeedback
            state={submissionPreviewState(submissionScenario)}
            onRecover={recoverSubmission}
            recovering={recovering}
          />
          {submissionScenario === "pending" && (
            <div>
              <Button pending pendingLabel="Sending…">
                Send request
              </Button>
            </div>
          )}
          {recovering && (
            <div>
              <Button
                variant="secondary"
                onClick={() => {
                  setSubmissionScenario("accepted");
                  setRecovering(false);
                }}
              >
                Simulate acknowledgment
              </Button>
            </div>
          )}
          <output aria-live="polite">Recovery actions: {recoveryCount}</output>
        </section>
      </div>
    </Page>
  );
};

export default StatePreview;
