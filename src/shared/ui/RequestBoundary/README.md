# Request presentation

RequestBoundary renders read outcomes. The feature owns the SDK call, data, cancellation,
timeouts, retry policy, and the ReadState value. It receives safe visitor copy, never raw errors.

- `loading` hides previous children and announces initial loading.
- `empty` is a successful read with no results; the feature supplies a meaningful explanation/action.
- `error` replaces content and optionally offers retry. Set retryDisabled for a rate-limit cooldown.
- `ready` renders children. `refreshing` retains and labels previous results; `refreshError` warns
  that they could not be updated. Retain data only for the same resource scope, not another
  organization, listing, or filter set. This is transient presentation, not a persistent cache.

SubmissionFeedback distinguishes idle, pending, accepted, confirmed rejection, and unknown outcome.
The containing form disables submission during pending and recovery. An unknown outcome must retain
the original payload, organization/listing/dealership, privacy acknowledgment, and idempotency key.
`onRecover` must replay that same logical submission. Only its Turnstile token may be refreshed.
Do not create another request, silently overwrite consent, or retry automatically.

`accepted` means intake was acknowledged. A feature must describe subsequent photo upload and
completion outcomes separately; successful intake is not a valuation, reservation, or completed photo
processing. The SDK integration will provide these workflows. These components make no requests.

Notice provides polite status output and assertive errors. Errors and state are conveyed through text
as well as color. The development-only `/dev/states` page lets contributors exercise every outcome.
