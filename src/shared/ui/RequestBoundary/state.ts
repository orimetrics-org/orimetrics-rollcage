/** Presentation state only. The feature owns data, cancellation, and retry policy. */
export type ReadState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string; retryDisabled?: boolean }
  | { status: "ready"; refreshing?: boolean; refreshError?: string };

/** An unknown outcome must never be treated as a confirmed rejection. */
export type SubmissionState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "accepted"; message: string }
  | { status: "error"; message: string }
  | { status: "unknown"; message: string };
