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

Theme values live in `theme/tokens.css`. Use semantic variables rather than introducing component
colors or spacing scales. `/dev/components` composes examples in app/development and is conditionally
excluded from the production router. Its theme override resets on unmount; no preference or sample
form data is persisted. Production feature modules never import the preview.

The intake feature exposes `VehicleInquiry` and `AppraisalLocations` through `index.intake.ts`.
Routes scope each instance to its organization, origin and listing or dealership page.
The sell page requires an explicit selection and keys the form by dealership. `LoadIntake`
loads the SDK and controls on demand. `IntakePanel` owns eligibility and refresh, `IntakeForm`
owns submission and recovery, and `Turnstile` owns the widget lifecycle.

Within intake, `photos/PhotoPicker` manages local previews. The draft holds the original files
and declarations. Only an accepted receipt mounts `PhotoProgress`. Its `usePhotoTransfers` hook
serializes SDK calls, cancels pending work on unmount and manages cooldowns. The rules for
receipt matching, expiry and retries live in `photos/transfers.ts`. Keep these capabilities
in memory and out of route data, analytics, traces and persistent storage.

Home exposes `index.home.ts`; inventory exposes `index.inventory.ts` for VehicleCard, VehicleImage,
and InventoryUnavailable. App composition passes presentation props and collection content into
these components. No sample data or SDK model lives in a feature. The image component handles
missing URLs and failures, including failures before hydration. Oxlint enforces app/feature/shared
boundaries and restricts cross-feature private imports. Add an owner rule for each new feature.

Brand, Icon, and UnavailablePage are shared presentation. Site configuration owns business name,
header/footer logo paths, hero imagery, all home editorial groups, and footer prose. Home exports the `HomeContent`
presentation contract; application configuration supplies its values without reversing dependencies. The local `/dev/showroom` composes
fixtures, filters, sample details, and a temporary palette; it is excluded from the production router.
App loaders use the official SDK through `config/inventory.server.ts`. Home and browse share the same listing projection. No configured organization means no remote requests. The sell route renders paginated public locations and contacts even when online appraisals are off.

Home and the showroom use the full-width shell variant; other routes retain their contained layout.
Home owns the photographic/search hero, quick-search strip, selling steps, buying guidance, and FAQ.
Its collection, quickSearches, and moreCollections props are deliberate composition slots. Public
search uses GET `/vehicles?q=...`; its unavailable response remains HTTP 503. The showroom searches
locally with URL-based query/category/brand state and a separate new-vehicle collection. It demonstrates
three palettes, including Autaris colors; all preview overrides reset on unmount. Detail URLs retain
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

The showroom uses a development-only shell navigation variant: home/collection/selling/FAQ links
stay in the preview and preserve relevant collection filters. Only explicitly labelled public exits
leave it. Production and other development routes retain ordinary public navigation. Home's
`searchFields` composition slot supplies hidden category/brand inputs for the native preview GET
form; the public form still submits only `q`. `onSearchSubmit` lets the preview focus results after
navigation. `sellHref` and `sellActionLabel` let the preview name
its public selling-page exit without leaking sample destinations into the feature owner.

VehicleCard uses a concise vehicle-specific link name and a price description; its visible content
remains available in normal reading order. Brand links provide at least a 44px target. Local brand
instructions use native disclosure and link to a focusable guide within the page.
Active category/brand labels and independent clear actions remain beside the sample results;
category changes preserve other constraints. `showCollectionLink` suppresses the showroom's
redundant collection self-link. The local branding guide copies its visible request with explicit
success or manual-fallback feedback; it does not persist configuration.

## Search visibility

`config/environment.server.ts` checks deployment and request origins. `routing/publication.server.ts` matches the verified company, builds paths from public slugs and gives each loader its page metadata and headers together. Use the original request for the HTTP response and React Router's destination URL for client navigation. Keep data responses out of search. `routing/crawlers.server.ts` shares the same registration and path checks. No registration or inventory cache survives a request.
