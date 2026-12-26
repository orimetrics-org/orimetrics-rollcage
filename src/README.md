# Source ownership

- `app/` owns React Router entry points, route adapters, site configuration, and shell composition.
- `features/` owns visitor workflows. Create a feature only when it has an implementation.
- `shared/` owns reusable components and domain-independent utilities.
- `theme/` owns the global baseline and semantic design tokens.

Dependencies flow from app to features/shared and from features to shared. Shared code never
imports app or features. Features never import app. Cross-feature imports use deliberate public
entry points, never private component internals. Keep route adapters thin.

Use `@app`, `@features`, `@shared`, and `@theme` aliases, synchronized in tsconfig and Vite.
React Router generated `./+types` imports are the framework exception to source aliases.
Components own their CSS Modules. Global CSS owns only reset, tokens, and base element behavior.

Remote state belongs in route loaders; filters belong in URLs; transient controls belong in
local React state. Preserve SDK types and behavior when integration begins. Avoid adding a
state library or abstraction until a real feature needs it.

## Shared controls and theme

`shared/ui` owns native, controlled components with colocated CSS Modules. Page supplies one page
heading. Button defaults to `type="button"`; pending buttons are disabled. ButtonLink is navigation.
Field owns label/hint/error layout; TextField, Textarea, and SelectField pair native controls with
that layout and `aria-describedby`. Checkbox keeps its native keyboard and checked behavior.
Validation, form values, and requests belong to the consuming feature, never the shared control.

All routes share `theme/brand.css` for colors, fonts, and radii. Feedback colors, spacing,
layout sizes, and motion live in `theme/tokens.css`. Use semantic variables rather than introducing component
colors or spacing scales. `/dev/components` composes examples in app/development and is conditionally
excluded from the production router. The preview does not save sample form data. Production feature modules never import the preview.

The intake feature exposes `VehicleInquiry` and `AppraisalLocations` through `index.intake.ts`.
Routes scope each instance to its organization, origin and listing or dealership page.
The sell page requires an explicit selection and keys the form by dealership. `SITE.sell`
supplies the banner image and copy. `AppraisalLocations` uses the profile's paginated
locations and direct contacts. Its shortcuts link to the mounted appraisal headings.
`AppraisalFields` owns vehicle inputs and photo eligibility. `IntakeFields` shares contact
and consent controls with inquiries. `RequestConfirmation` owns the receipt and offers a
copy action only when an appraisal reference is present. `LoadIntake`
loads the SDK and controls on demand. `IntakePanel` owns eligibility and refresh, `IntakeForm`
owns submission and recovery, and `Turnstile` owns the widget lifecycle.

Within intake, `photos/PhotoPicker` manages local previews. The draft holds the original files
and declarations. Only an accepted receipt mounts `PhotoProgress`. Its `usePhotoTransfers` hook
serializes SDK calls, cancels pending work on unmount and manages cooldowns. The rules for
receipt matching, expiry and retries live in `photos/transfers.ts`. Keep these capabilities
in memory and out of route data, analytics, traces and persistent storage.

Home exposes `index.home.ts`; inventory exposes `index.inventory.ts` for InventoryBrowser, Collection, VehicleCard, VehicleDetails, VehicleImage,
and InventoryUnavailable. App composition passes presentation props and collection content into
these components. No sample data or SDK model lives in a feature. The image component handles
missing URLs and failures, including failures before hydration. Oxlint enforces app/feature/shared
boundaries and restricts cross-feature private imports. Add an owner rule for each new feature.

Brand, Icon, and UnavailablePage are shared presentation. Site configuration owns name and logo
overrides, the public color switch, hero imagery, all home editorial groups, and footer prose. Home exports the `HomeContent`
presentation contract; application configuration supplies its values without reversing dependencies. The local `/dev/showroom` composes
fixtures, filters, and sample details. It is excluded from the production router.
App loaders use the official SDK through `config/inventory.server.ts` and `config/dealerships.server.ts`. Home, inventory and dealership profiles share the same vehicle card projection. No configured organization means no remote requests. The sell route renders paginated public locations and contacts even when online appraisals are off.

`config/profiles.server.ts` validates branch identity and projects contact details. It
resolves WhatsApp messages on the server before `shared/ui/ContactLinks/WhatsAppLink`
encodes them. A missing branch profile drops the vehicle's WhatsApp link and falls back
to the company brand. `routing/publication.server.ts` separates public identity from the
registered website origin.

`config/branding.server.ts` projects the SDK's company and branch branding into a
`SiteBrand` for the current route. `root.tsx` applies the selected logo and the tones
from `theme/branding.ts` to the server-rendered document and on navigation. The sell
route reports the chosen slug through `AppraisalBrand` so the layout can reuse its
loaded locations. No separate browser profile request or saved preference is needed.

Home, the showroom, the sell page, the dealership routes, connected inventory and successfully loaded public vehicle details use the full-width shell.
Other pages keep their contained layout.
Home composes Hero, featured vehicles, brand and type links, and the selling section. The component and CSS in
`features/home/Hero/` own the photograph, headline, actions, search form, and quick searches.
The desktop header links to the field by its stable `home-search` ID on pages with a hero.
Home’s collection, quickSearches, and moreCollections props are deliberate composition slots. Public
search uses GET `/vehicles?q=...`; its unavailable response remains HTTP 503. The showroom searches
locally with URL-based query/category/brand state and a separate new-vehicle collection. Detail URLs retain
query/category/brand filters. Return navigation restores card focus and visibility, or the collection
heading when that card does not match. Resetting empty results focuses search. The public availability
notice sits beside the search label and describes the input through `aria-describedby`.
Unconfigured search results echo the submitted query and state that availability was not
checked. Edit your search returns to `/?q=...#home-search`, restoring the input and focusing it
after route navigation. This URL-based recovery also works without JavaScript; responses stay 503.

## Request presentation

Notice and EmptyState render semantic feedback. RequestBoundary distinguishes initial loading,
empty results, failures, and ready content with optional refresh feedback. SubmissionFeedback
distinguishes pending, accepted, rejected, and uncertain outcomes with an explicit recovery action.
These components never fetch, submit, persist, or retry by themselves.

The consuming feature owns the request lifecycle and safe copy. Read the
[state contracts](shared/ui/RequestBoundary/README.md) before integrating requests. Use `/dev/states`
to inspect outcomes locally; the preview is excluded from production. Follow the
[SDK handoff](../docs/sdk-integration.md) for remaining integration scope.

SiteLayout passes the resolved dealership name and destinations to SiteFooter. The footer owns its
navigation, sign-off, decorative SVG and copyright line. Its native `#site-header` link returns
focus to the header without dropping the current query.

Showroom collection and selling links preserve the current filters. The footer Home link and
the selling section action open public pages. Production and other development routes retain ordinary public navigation. Home's
`searchFields` composition slot supplies hidden category/brand inputs for the native preview GET
form; the public form still submits only `q`. `onSearchSubmit` lets the preview focus results after
navigation. `sellHref` points to the local selling section.

The public homepage, inventory page and showroom use the same Collection and VehicleCard.
`config/cardSpecifications.ts` maps SDK specifications to up to three labelled values and
optional icons. Keep decimal price strings intact. Each vehicle link names the vehicle and
describes its price. Container queries place the image beside the details on wide cards.
The showroom passes its search field through `collectionAction` and the visible count through
`collectionCount`. Brand and category filters have separate clear actions.

On the public homepage, one `vehicles.list` call provides the three most recently published
listings, the total, and the brand and vehicle type facets. `config/browse.server.ts` turns
the facets into links for `features/home/Discovery`. The showroom builds the same link props
from its samples and routes them back to its local filters.

On connected inventory, `features/inventory/Browse/InventoryBrowser` composes search,
condition links, the filter panel, sorting, active selections, cards and pagination. The
same `InventoryFilters` GET form appears in a desktop sidebar and a mobile dialog. Without
JavaScript a fragment link reveals the inline mobile form. `Browse/filters.ts` defines
the controls and builds URLs with the SDK. The loader validates the supported fields
and supplies the current page's facets, ranges and paging information. Keep transient
panel edits local until submission. The vehicle link passes the results URL in router
state so the detail page can restore it without changing the public vehicle URL.
InventoryUnavailable presents the covered-car image on the homepage and `/vehicles`
only when the site lacks an inventory connection.

## Vehicle details

The public vehicle route and the showroom use `features/inventory/VehicleDetails.tsx`. The public
route supplies a decimal-string price and dealership contacts. It keys the view by organization,
listing and authorized origin. Only a hydrated page on that origin supplies a `VehicleInquiry`
to the dealership card. `VehicleDetails` mounts it on demand and returns visitors to the
same panel on subsequent clicks. `VehicleInquiry` pairs the listing summary with `LoadIntake`.
`InquiryMessage` edits the message string within the published character limit.
Sold vehicles omit the asking price, contact links and inquiry. The showroom supplies its own
status label, return URL and heading ref. Keep its sample data in `app/development/showroom.tsx`.

`config/cardSpecifications.ts` formats every available value for details and selects three
for browsing. In details the fields with icons appear in the summary and other fields in the
specifications list. Missing values drop out. Zero mileage stays visible.

`config/vehicleCard.server.ts` puts the cover first and obtains gallery and thumbnail URLs from
the SDK. The gallery uses native thumbnail links with a full image destination. Hydration adds
selection, swipe, keyboard controls and a modal dialog. The current slide belongs to the
gallery instance, keyed by listing through VehicleDetails. Gallery changes leave form state intact.

`config/relatedVehicles.server.ts` selects distinct, published alternatives through two
independent SDK queries. The detail route renders `RelatedVehicles` after the vehicle and
its inquiry panel. Each row reuses `VehicleCard`, links to the corresponding inventory
filter and keeps the visitor's original inventory query across vehicle changes. Local
showroom matches use only the sample collection.

## Dealerships

`features/dealerships/index.dealerships.ts` exposes the banner, directory and profile.
The directory and sell page share validation and pagination with separate projections.
The server selects safe contact and branding fields, builds local links and fetches branch
inventory. `Contacts` presents general and location-specific contacts. `Identity` supplies
the logo or initials. `SITE.dealerships` owns the heading, introduction and shared banner.
Available and reserved vehicle details link back to the dealership. Sold vehicles omit
that link. See the [profile contract](../docs/sdk-integration.md#dealership-directory-and-profiles).

## Search visibility

`config/environment.server.ts` checks deployment and request origins. `routing/publication.server.ts` matches the verified company, builds paths from public slugs and gives each loader its page metadata and headers together. Use the original request for the HTTP response and React Router's destination URL for client navigation. Keep data responses out of search. `routing/crawlers.server.ts` shares the same registration and path checks. No registration or inventory cache survives a request.
