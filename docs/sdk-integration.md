# SDK integration handoff

Rollcage includes the [SDK source revision 6486c16](https://github.com/orimetrics-org/orimetrics-sdk/commit/6486c16501e4c9f46bf4a33a6994a12b9392e987) as a local package archive under `vendor/`. Keep it with the lockfile. No registry release or sibling checkout is needed. Maintainers updating it should run the SDK checks and build, pack with `bun pm pack --ignore-scripts`, rename the archive with the new commit, update the dependency and lockfile, and verify a clean install.

Server loaders call `createHostedClient` with the public slug. The API host is fixed. Only for local integration tests, `ORIMETRICS_LOCAL_API` accepts a loopback HTTP origin with a port. Never set it on a hosted site. The browser loads vehicle photos from the public API. Listings, details, search and pagination are connected. An absent slug keeps the preview disconnected.

## Check a local Engine

Start a local Engine with a disposable database. Choose an existing canonical organization
slug. For the most coverage, use a company with an active dealership and a published
vehicle that accepts inquiries. From the Rollcage directory, run the following commands
with the local port and slug for that database.

```sh
bun --no-env-file install --frozen-lockfile
bun --no-env-file run build
ORIMETRICS_LOCAL_API=http://127.0.0.1:3000 \
ORIMETRICS_ORGANIZATION_SLUG=example-motors \
  bun --no-env-file run test:engine
```

The check requires a loopback HTTP origin and a port. It limits the SDK and production
Node router to anonymous GET requests for that organization and checks that rendered
pages stay uncached and excluded from search. It reads the company, inventory, branch,
sorted branch inventory, vehicle page, QR redirect and available form configuration.
The output identifies checks skipped for empty stock, missing locations or disabled inquiries.
Run it again with published stock to cover those paths.

This check never submits a form or uploads a file. The [hosted checklist](deployment.md#operator-checklist)
covers the registered domain, browser origins, Turnstile, storage and delivery to staff.
Keep `ORIMETRICS_LOCAL_API` out of hosted configuration.

## Homepage discovery

The homepage requests `vehicles.list({ limit: 3, sort: "newest" })`. Rollcage features those
listings in publication order. The public contract has no editorial featured flag. Use the
response's `total`, `facets.brand` and `facets.vehicleType` for inventory-wide counts. Neither
a second inventory request nor a full catalog download is needed.

Each facet link displays the public label and encodes the option value in `/vehicles`.
Home and inventory both accept searches up to 200 characters. The company profile supplies
the public name and branding even on empty results and read-only previews.

## Inventory filters and sorting

A single `vehicles.list` call supplies the current page, total, option counts and numeric
ranges. The server maps `q` to `search`, omits blank search and range inputs, and passes
only inventory parameters to `parseVehicleFilters`. Invalid combinations return HTTP 400
before the listing request. Filtering and sorting apply to the entire published collection.

| Storefront parameters                                                             | Behavior                                                                                                        |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `q`                                                                               | Search title, brand and model                                                                                   |
| `condition`, `availability`                                                       | New or used, available or reserved                                                                              |
| `brand`, `model`, `vehicleType`, `fuelType`, `transmission`, `city`, `dealership` | Repeat option values for alternatives in one group. Different groups narrow the results together.               |
| `priceMin`, `priceMax`                                                            | Inclusive USD decimal strings                                                                                   |
| `yearMin`, `yearMax`                                                              | Inclusive model years                                                                                           |
| `mileageMinKm`, `mileageMaxKm`                                                    | Inclusive distances in kilometres, including zero. The API normalizes odometer readings for filtering.          |
| `sort`                                                                            | `newest` (publication order), `price_asc`, `price_desc`, `year_asc`, `year_desc`, `mileage_asc`, `mileage_desc` |
| `limit`, `offset`                                                                 | 12 per page by default. Changing the selection, search, sort or page size restarts at the first result.         |

Use facet values in URLs and display their labels. Counts and ranges come from the response
and can change with the other filters. Keep selected values removable even if they disappear
from the next response. Range hints describe the available vehicles and allow wider searches.
Use `facets.condition` for the Used and New counts, including zero for an omitted option.
These counts reflect the other filters across all pages.

Rollcage checks page continuity, sorting, identities, availability and prices before showing
cards. Sold vehicles retain their detail pages without a sales price, contact links or inquiry
form. Dollar amounts are grouped for display while submitted amounts and WhatsApp substitutions
retain their decimal strings. A stale offset redirects to the first page and preserves other
parameters. The same rule applies to the directory and appraisal locations. A single historical
dealership selection follows the verified current slug.

## Dealership directory and profiles

`/dealerships` and `/sell` share an `organization.getProfile` reader with six locations per
page. Check the organization, offset, total, branch identities and page continuity. The
directory includes the company contact information separately from the resolved details
for each branch. Keep the registration origin in the server's launch checks.

`/dealerships/:dealershipSlug` calls `dealerships.getProfile` and expects a single active
branch. A historical slug redirects to its encoded local profile when the API path confirms
the canonical slug and organization. Archived or missing profiles return 404. A failed or
inconsistent read returns 503. Request the three newest vehicles with the branch slug in
the `dealership` filter. Suppress the preview if the listing request fails or returns
vehicles belonging to another dealership. A separate link opens the filtered inventory.

Allow HTTPS social links without credentials. Keep phone extensions readable. Use
the published address and optional city for directions. Keep an inherited company address
unchanged even when the branch has a different city. Dealership pages and Sell your car
use plain WhatsApp greetings. A template requiring a vehicle leaves the message empty.

## Public branding

Read `organization.getProfile({ limit: 1 })` alongside inventory and listing requests.
Validate the company slug and name independently of website registration. Only a matching
registration and the existing launch switches can enable indexing or visitor submissions.
Use the directory and sell page's existing profile reads for their branding. A single
dealership filter can use `dealerships.getProfile` for local overrides. Vehicle pages
share the WhatsApp profile read. Optional branding reads have a two-second timeout.

Publish only the name, SDK logo URL and validated six-digit hex colors to the layout.
Use `organization.logoUrl()` or `dealerships.logoUrl(slug)` when a logo is present.
Never use the raw logo path as a browser URL. Resolve each field separately. Only a
company response with one active dealership can fill company defaults from a branch.
See [public branding](customization.md#public-branding) for page scope and local overrides.

## Listing photos and WhatsApp

Use the `card` variant and the cover photo's alt text, falling back to the listing title.
The gallery strip uses `thumbnail` and links to `gallery`. The listing date comes from
`publishedAt` in UTC. Keep the branch city in the subtitle and use the published address
verbatim, falling back to the city only when no street address is available.

For available and reserved listings, the server reads the selling branch profile with a
two-second timeout. Check the organization and exact branch slug. A failed lookup or a
missing international WhatsApp number leaves other listing actions available. Sold
vehicles skip the lookup.

Resolve `{{vehicleTitle}}` and `{{price}}` from the published title and USD asking price.
For `{{vehicleUrl}}`, use the encoded listing path on the registered origin only when it
matches the served `SITE_URL`. Exclude query parameters. An unresolved or malformed
template leaves a number-only link. Encode the final text once. The visitor chooses
whether to open WhatsApp and whether to send the message.

## Related vehicles

After verifying the requested listing, start two independent `vehicles.list` reads in
parallel with the branch contact lookup. Each read has a two-second timeout and uses
the route's abort signal. Keep both collections optional and uncached.

- **Similar vehicles** uses the published `vehicleType`, falling back to `brand` when
  the type is missing. Without either, skip this read. Among the twelve newest matches,
  prioritize the same brand and model, then the smallest USD price difference in cents.
  Preserve publication order on ties.
- **More from this dealership** uses the selling branch's exact slug. Fetch the seven
  newest listings to allow for the current vehicle and three overlaps. Sold pages can
  show similar vehicles but skip this read because their dealership may be historical.

Check company, match and availability before projecting cards. Show available or reserved
listings with their published status. Exclude the current vehicle and all previously
shown slugs. Each row shows up to three cards and links to the full filtered inventory.
Omit empty or failed rows. No general inventory query fills a gap.

## Before enabling visitor submissions

- Verify the credential-free public API policy for the registered website origin, `Content-Type`, `Idempotency-Key`, and photo-completion
  `Authorization`; expose `X-Request-ID` and `Retry-After`. Configure storage PUT CORS for
  `Content-Type` and `If-None-Match`, and allow the website hostname in Turnstile.
- Have an operator register the verified website origin in Orimetrics. The current engine exposes
  registration through a controlled command, without a website mutation HTTP endpoint. Domain/DNS
  verification and hosting are separate from recording that origin. See the
  [operator checklist](deployment.md#operator-checklist).

## 1. Read-only integration rules

The server validates the site settings and creates a hosted client or a local
`createOrimetricsClient` for development.
Use only supported package exports and SDK types. Keep permanent keys and ERP credentials out of
the website. Preserve `credentials: omit`, `cache: no-store`, and `redirect: error`; the SDK has no
automatic retries or persistent cache. Do not add a second fetch layer that bypasses it.

Keep route adapters in `app/`, visitor workflows and their data logic in feature owners, and
domain-independent presentation in `shared/`. Create owners only as their functionality arrives.
Pass route request cancellation to SDK calls, discard obsolete responses, and map errors to safe
visitor text. Retain `requestId` for diagnostics without logging visitor data or tokens. Honor
`retryAfterMs`; canceled reads should not flash a failure message.

| Workflow                | SDK surface                                                                    | Website responsibility                                                                         |
| ----------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Company and dealerships | `organization.getProfile`, `dealerships.getProfile`, logo URL helpers          | Nullable contacts/branding, paginated dealerships, safe external links, accurate fallback copy |
| Inventory               | `vehicles.list`                                                                | URL filters, pagination, server facets/ranges, loading/empty/error/refresh states              |
| Vehicle details         | `vehicles.get`, `vehicles.photoUrl`, `vehicles.list`, `dealerships.getProfile` | Gallery, listing date, availability, contacts, WhatsApp and related vehicles                   |

Use `parseVehicleFilters`, `serializeVehicleFilters`, and `updateVehicleFilters` for supported
inventory filters. Parse only inventory parameters: unknown parameters throw `TypeError`, so separate
marketing parameters before parsing. Keep back/forward navigation, shared URLs, and offset resets
correct. Filtering, visibility, facets, and availability belong to the server. Preserve decimal-string
money and nullable data instead of introducing duplicate models or floating-point calculations.

Preserve scoped ERP redirects and query strings. Treat 404, an empty search and a failed read
as different outcomes. On temporary failures, return HTTP 503 and a retry link to the same page.
Forward `Retry-After` and pause the interactive retry control for that interval. A 429 without
an interval uses 30 seconds. Retrying requires an explicit visitor action.

Only canonical pages publish Open Graph metadata. The sitemap rejects overlapping inventory
pages so a moving result set cannot silently omit a listing. Recheck server rendering, hydration,
navigation, filters, organization isolation, keyboard access and mobile layouts after SDK changes.

## 2. Vehicle inquiries

The [opt-in](deployment.md#vehicle-inquiries) is independent of indexing. The browser checks
its exact origin before loading the form module. It uses the hosted SDK to check the company's
registered origin and listing form on demand. Keep customer origins separate from credentialed
staff access. The client checks supplement server authorization.

To exercise this locally after a frozen install, run `bun run build` and then
`bun run test:e2e inquiry`. The tests serve the local build under a simulated HTTPS address,
intercept browser API calls and substitute a deterministic widget. Review the desktop and mobile
`inquiry.png` and `inquiry-gallery.png` files under `test-results`. The loopback API override applies only to server inventory and dealership profile reads. Never use a real visitor or live challenge to run these tests.

The widget loads after acknowledgement. Leaving the page ends in-memory recovery. A confirmed
notice conflict requires a fresh acknowledgement, retaining only compatible draft fields. A
conflict after a lost acknowledgement leaves delivery uncertain and directs the visitor to
the dealership. Never put the draft, verification token or retry key in logs or browser storage.

Load `inquiries.getForm` for the selected listing. Respect `enabled`, server limits, the displayed
privacy-notice URL/version, and the supplied Turnstile site key/action. Collect explicit consent,
validate with the SDK, and disable duplicate submission while pending or recovering.

Offer one email and one phone when enabled, each with an optional label. Require at least
one contact. Both forms offer a country and calling code picker for local numbers. They
validate the complete phone number with `libphonenumber-js/max` in the on-demand form module.
Keep its version in sync with Engine when updating phone metadata. Send the original
number with a two-letter country code for local numbers. Engine performs final validation
and normalization. The preferred channel may be
email with an email address, phone or WhatsApp with a number, or null for no preference.
After a form change, clear disabled contacts, their labels and any unavailable preference.

The question buttons only edit the optional message. Hide questions that exceed the
published limit and disable additions that would overflow the current draft. Send the
trimmed message or null through `inquiries.submit`. Asking about a test drive or financing
does not schedule an appointment or start a credit application.

Create one idempotency key per logical submission before dispatch. Retain the original organization,
listing, key, business payload, and consent for an uncertain outcome. An explicit recovery replays
that request; only its Turnstile token may be refreshed. Do not validate recovery against a newer
form version in a way that blocks acknowledgment, silently replace consent, or generate a new key.

Use `SubmissionFeedback` for pending, rejected and uncertain outcomes. Only an accepted
response shows `RequestConfirmation`. The inquiry receipt contains no reference number.
Timeouts, cancellation after dispatch, network failures, and unreadable acknowledgments may leave
the result unknown. Cancellation cannot undo a write. An accepted inquiry acknowledges intake;
it does not reserve the vehicle or promise a message was delivered.

Acceptance: enabled/disabled forms, field validation, consent and challenge failures, duplicate clicks,
429 cooldown, accepted and rejected submissions, and uncertain recovery that retains the same request.
Verify each state without exposing contact data, challenge tokens, or raw internal errors.

## 3. Appraisal requests

The [appraisal opt-in](deployment.md#appraisal-requests) controls the form independently.
The server pages through `organization.getProfile` on `/sell` and checks the registered origin.
The browser requires an explicit branch choice and checks the returned organization and branch
before showing the form. Changing locations disposes of the draft and challenge. Pending,
uncertain and accepted requests keep their original destination.

The selected dealership's `appraisals.getForm` controls the privacy notice, verification,
contact options, message length and photo policy. `appraisals.submit` requires the make,
model, model year, city and condition. Blank optional fields are omitted.

| Optional fields               | Public representation                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| VIN and license plate         | Trimmed strings, up to 100 characters each                                                                                                      |
| Mileage                       | A whole number including zero, with `km` or `mi`. The default unit is sent only with a reading.                                                 |
| Seller's asking price         | Positive USD decimal string with up to two decimal places. Preserve trailing cents.                                                             |
| Contact labels and preference | Up to one phone and one email, each with an optional label. The preferred channel must have a matching contact. WhatsApp uses the phone number. |
| Photo descriptions            | Trimmed `altText` up to 500 characters with each file declaration. Keep the description with its file during policy refresh and recovery.       |

The receipt acknowledges the request. Any valuation or offer comes from the dealership.
The copy action writes only the reference to the clipboard on explicit request. Keep the reference in memory for
follow-up. A missing reference leaves the outcome uncertain. Apply the inquiry recovery rules
above with the selected dealership in place of the listing. After `bun run build`, run
`bun run test:e2e inquiry appraisal` to check both flows with synthetic data.

### Optional photos

After a confirmed 422 on an appraisal with photos, offer both verification and an optional
form refresh. A refresh resets consent and checks the selected files against current limits.
Keep compatible fields, files and descriptions. Explain removed files and let the seller
choose what to remove if the new count is lower. During uncertain delivery, keep the
original request and key even if a retry returns 422.

Use the form’s count, size and MIME type limits. The SDK also caps submissions at 12 photos.
Declare file names, types and byte lengths on the original submission. Keep each original
`File` paired with its declaration. Match the first receipt by position and later receipts by
photo slug. A different reference, count or set of slugs cannot authorize a transfer.

| Receipt state             | Website behavior                                                                                                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `upload_available`        | Validate the completion destination before sending bytes. Call `uploadPhoto` with the raw file and original declaration, then `completePhoto` after a successful write. |
| `temporarily_unavailable` | Offer explicit verification and replay the unchanged submission with the original dealership, key and a fresh challenge token.                                          |
| `upload_closed`           | Stop and direct the visitor to the dealership with the accepted reference.                                                                                              |
| `completion_accepted`     | Report queueing and skip further transfers. The public API does not report the final processing result.                                                                 |

Run one transfer at a time. After an uncertain PUT, retry the original file with the signed
write-once headers. A 412 response allows an explicit completion check. A lost completion
response only needs a completion retry. Observe `expiresAt` for uploads and
`completionExpiresAt` for confirmations. Replaying the appraisal never extends those windows.
Keep the appraisal accepted throughout. Recovery ends on navigation or reload.

Keep signed URLs, tokens, files and visitor data out of logs, storage and snapshots.
Run `bun run test:e2e appraisal-photos` after the build for intercepted SDK calls and fixture
storage with network traces disabled. Verify real storage CORS, completion authorization
and private processing separately in an isolated hosted environment.

## 4. Release the connected website

Follow [the owner launch checks](deployment.md#launch-in-search). The server compares the actual serving origin with `SITE_URL` and the canonical organization’s registered website on each eligible request. Local API overrides and nonproduction Vercel environments cannot grant search or intake. Forwarded hostnames never select a website. A failed profile check leaves inventory readable without launch privileges.

Public HTML, router data and crawler resources use `no-store`. The inventory and vehicle loaders fetch a minimal public profile alongside inventory when needed. The sell and dealership loaders reuse their profile for registration. The sitemap requests up to 100 dealerships or listings per page and rechecks registration before returning XML. Four site pages, all branch profiles and the inventory share a 50,000 URL limit. Inconsistent pagination, upstream failure, the ten-second deadline or exceeding capacity returns 503 without a partial sitemap.

Verify the complete flow on the actual host and production-like API/storage/Turnstile configuration,
including ERP-generated links. Run all existing regressions alongside the new feature tests. Record
exactly which checks used fixtures and which exercised the deployed environment before customer release.
