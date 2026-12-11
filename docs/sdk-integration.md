# SDK integration handoff

**Stop condition reached:** this repository does not install or call `@orimetrics/sdk`. Its read and
submission components render outcomes supplied by a future feature. This guide defines the next
implementation work, including the approved v1 appraisals and photo uploads. Everything stays English-only.

The contracts below were checked against SDK commit `d558ed1febca7d8fe39fae5890329be63bdd11cf`.
Recheck the released package and its documentation before integrating:
[SDK README](https://github.com/orimetrics-org/orimetrics-sdk/blob/d558ed1febca7d8fe39fae5890329be63bdd11cf/README.md)
and [transport behavior](https://github.com/orimetrics-org/orimetrics-sdk/blob/d558ed1febca7d8fe39fae5890329be63bdd11cf/docs/transport.md).

## Prerequisites

- Choose the SDK distribution/version. The inspected checkout is `0.0.0` with publishing disabled.
  Its README describes a built archive for prerelease use; registry installation needs a published
  release. A clean template checkout must install without a sibling repository or developer-local path.
- Supply the public API origin, one organization slug, and a test organization with known listings
  and dealerships. Verify the browser-first SDK's fetch, AbortController, and Blob behavior in the
  selected Node SSR runtime before choosing loader integration.
- Resolve the template reuse license before customer release. No license was invented in this run.
- Configure API CORS for website origins, `Content-Type`, `Idempotency-Key`, and photo-completion
  `Authorization`; expose `X-Request-ID` and `Retry-After`. Configure storage PUT CORS for
  `Content-Type` and `If-None-Match`, and allow the website hostname in Turnstile.
- Have an operator register the verified website origin in Orimetrics. The current engine exposes
  registration through a controlled command, without a website mutation HTTP endpoint. Domain/DNS
  verification and hosting are separate from recording that origin. See the
  [engine registration contract](https://github.com/orimetrics-org/orimetrics-engine/blob/d71aedeeb3212a9cb59a537648dbebf3b3c143a7/src/features/organization/public-profile/README.md).

## 1. Add read-only data

Add validated public SDK configuration and compose a client through `createOrimetricsClient`.
Use only supported package exports and SDK types. Keep permanent keys and ERP credentials out of
the website. Preserve `credentials: omit`, `cache: no-store`, and `redirect: error`; the SDK has no
automatic retries or persistent cache. Do not add a second fetch layer that bypasses it.

Keep route adapters in `app/`, visitor workflows and their data logic in feature owners, and
domain-independent presentation in `shared/`. Create owners only as their functionality arrives.
Pass route request cancellation to SDK calls, discard obsolete responses, and map errors to safe
visitor text. Retain `requestId` for diagnostics without logging visitor data or tokens. Honor
`retryAfterMs`; canceled reads should not flash a failure message.

| Workflow                | SDK surface                                                           | Website responsibility                                                                         |
| ----------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Company and dealerships | `organization.getProfile`, `dealerships.getProfile`, logo URL helpers | Nullable contacts/branding, paginated dealerships, safe external links, accurate fallback copy |
| Inventory               | `vehicles.list`                                                       | URL filters, pagination, server facets/ranges, loading/empty/error/refresh states              |
| Vehicle details         | `vehicles.get`, `vehicles.photoUrl`                                   | Gallery, unavailable photos, server availability, useful HTTP status and metadata              |

Use `parseVehicleFilters`, `serializeVehicleFilters`, and `updateVehicleFilters` for supported
inventory filters. Parse only inventory parameters: unknown parameters throw `TypeError`, so separate
marketing parameters before parsing. Keep back/forward navigation, shared URLs, and offset resets
correct. Filtering, visibility, facets, and availability belong to the server. Preserve decimal-string
money and nullable data instead of introducing duplicate models or floating-point calculations.

Replace the current 503 placeholders only when real reads are connected. Preserve the existing scoped
ERP-link redirects and query strings. Treat 404, an empty successful search, and API unavailability as
different outcomes. `RequestBoundary` may retain results during refresh only within the same resource
scope; it is not an offline cache. See [presentation contracts](../src/shared/ui/RequestBoundary/README.md).

Acceptance: prove SSR and hydration with real SDK-compatible data; browser refresh and filter history;
empty inventory; missing/sold/reserved vehicles; null profile fields; API failure, 429 and deadlines;
cancellation and stale-response races; organization isolation; desktop/mobile and keyboard behavior.
Use deterministic transport fixtures in CI, then verify a read-only flow against the chosen environment.

## 2. Add inquiries

Load `inquiries.getForm` for the selected listing. Respect `enabled`, server limits, the displayed
privacy-notice URL/version, and the supplied Turnstile site key/action. Collect explicit consent,
validate with the SDK, and disable duplicate submission while pending or recovering.

Create one idempotency key per logical submission before dispatch. Retain the original organization,
listing, key, business payload, and consent for an uncertain outcome. An explicit recovery replays
that request; only its Turnstile token may be refreshed. Do not validate recovery against a newer
form version in a way that blocks acknowledgment, silently replace consent, or generate a new key.

Use `SubmissionFeedback` to distinguish pending, accepted, confirmed rejection, and unknown outcome.
Timeouts, cancellation after dispatch, network failures, and unreadable acknowledgments may leave
the result unknown. Cancellation cannot undo a write. An accepted inquiry acknowledges intake;
it does not reserve the vehicle or promise a message was delivered.

Acceptance: enabled/disabled forms, field validation, consent and challenge failures, duplicate clicks,
429 cooldown, accepted and rejected submissions, and uncertain recovery that retains the same request.
Verify each state without exposing contact data, challenge tokens, or raw internal errors.

## 3. Add appraisals and photos

Use the selected dealership's `appraisals.getForm` configuration and its own consent and Turnstile
context. An appraisal requests review; it does not calculate a valuation or create an offer.

1. Collect contact and vehicle information. Validate using server limits and SDK validation.
2. If photos are selected, validate count, types, and sizes from the form configuration. Declare
   their metadata in the original submission and retain the original files and metadata together.
3. Call `appraisals.submit` once per logical request, with the same uncertainty/idempotency rules
   used for inquiries. Keep the returned reference and photo receipts.
4. Pair receipt entries with their files and metadata, reconciling later receipts by photo slug.
   For `upload_available`, call `uploadPhoto` with the raw File/Blob, then `completePhoto`.
5. Render per-photo `temporarily_unavailable`, `upload_closed`, and `completion_accepted` outcomes.
   Recover photo failures separately. An accepted appraisal remains accepted if a photo fails.

Replaying the original appraisal may recover upload instructions; it never extends their expiry.
Photo completion acknowledges queueing, not finished image processing. Never create another appraisal
to retry a photo. Do not log or persist signed URLs, completion tokens, or challenge tokens. Any future
cross-reload recovery mechanism needs an explicit privacy/lifecycle design; it is not supplied by these
presentation components.

Acceptance: no-photo submission; invalid files; accepted appraisal with partial photo failures;
upload/retry/expiry/completion states; lost acknowledgments; original file/metadata matching; and no
duplicate appraisal during recovery. Verify storage CORS and completion authorization in a test environment.

## 4. Release the connected website

Use real profile and listing data for titles, descriptions, canonical URLs, and a sitemap. `SITE_URL`
is currently only validated: it does not generate canonical tags or enable indexing. Remove the
temporary noindex metadata, response header, and disallow-all robots policy together only after the
production origin, real content, routing, and visibility behavior have been verified. Preserve no-store
on public data according to the SDK contract.

Verify the complete flow on the actual host and production-like API/storage/Turnstile configuration,
including ERP-generated links. Run all existing regressions alongside the new feature tests. Record
exactly which checks used fixtures and which exercised the deployed environment before customer release.
