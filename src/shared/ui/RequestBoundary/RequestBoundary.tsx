import React from "react";

import type { ReadState } from "@shared/ui/RequestBoundary/state";

import Button from "@shared/ui/Button/Button";
import EmptyState from "@shared/ui/EmptyState/EmptyState";
import Notice from "@shared/ui/Notice/Notice";
import styles from "@shared/ui/RequestBoundary/RequestBoundary.module.css";

interface RequestBoundaryProps {
  state: ReadState;
  children: React.ReactNode;
  loadingLabel?: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: React.ReactNode;
  onRetry?: () => void;
}

const RequestBoundary: React.FC<RequestBoundaryProps> = (props) => {
  const {
    state,
    children,
    loadingLabel = "Loading…",
    emptyTitle,
    emptyDescription,
    emptyAction,
    onRetry,
  } = props;
  let content: React.ReactNode;
  let announcement = "";

  switch (state.status) {
    case "loading":
      announcement = loadingLabel;
      content = (
        <div aria-busy="true" aria-label={loadingLabel}>
          <p className={styles.muted}>{loadingLabel}</p>
          <div className={styles.skeleton} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      );
      break;
    case "empty":
      announcement = emptyTitle;
      content = (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      );
      break;
    case "error":
      content = (
        <React.Fragment>
          <Notice tone="error" title="We couldn't load the information" message={state.message} />
          {onRetry && (
            <div>
              <Button onClick={onRetry} disabled={Boolean(state.retryDisabled)}>
                Try again
              </Button>
            </div>
          )}
        </React.Fragment>
      );
      break;
    case "ready":
      announcement = state.refreshing
        ? "Updating results. Showing previous results."
        : "Results loaded.";
      content = (
        <React.Fragment>
          {state.refreshing && (
            <p className={styles.muted}>Updating results. Showing previous results.</p>
          )}
          {state.refreshError && (
            <Notice
              tone="warning"
              title="Results could not be updated"
              message={state.refreshError}
            />
          )}
          <div aria-busy={Boolean(state.refreshing)}>{children}</div>
          {state.refreshError && onRetry && (
            <div>
              <Button onClick={onRetry} variant="secondary">
                Try again
              </Button>
            </div>
          )}
        </React.Fragment>
      );
      break;
  }

  return (
    <div className={styles.boundary}>
      <output className={styles.announcement} aria-live="polite" aria-atomic="true">
        {announcement}
      </output>
      {content}
    </div>
  );
};

export default RequestBoundary;
