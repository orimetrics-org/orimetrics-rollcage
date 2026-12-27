# Implementation record

The approved v1 includes inventory, inquiries, and appraisal requests with photo uploads.
All website copy and documentation are English-only. The original foundations milestone stopped before connecting SDK data. Later authorized integration steps are recorded below.

## Step 1 — Repository foundations

Scope: pin a compatible React Router/Vercel toolchain; establish server rendering, strict types,
linting, formatting, Git hooks, CI, and a production browser smoke check.

Acceptance: a fresh checkout installs from the lockfile, renders HTML before JavaScript,
hydrates on desktop/mobile, and passes the same verification locally and in CI.

Status: implemented and locally verified. Four production browser checks pass across desktop and
mobile. Formatting, lint, types, the Node build, the Vercel adapter build, and dependency audit pass.

Remote verification: the first main-branch GitHub Actions run passed, including a frozen install,
Node 24, Chromium, the dependency audit, and the Vercel adapter build.

Commit: `f16a00e` — Establish React website foundations and CI.

## Step 2 — Application foundations

Scope: centralize public site copy; validate optional deployment settings; add accessible navigation,
HTTP 404 and safe root error handling, unavailable vehicle routes, robots policy, and scoped ERP URL
compatibility. Vehicle routes return 503 until integration, rather than inventing empty inventory.

Acceptance: direct requests and client navigation work, keyboard focus follows page navigation,
unknown pages return 404, legacy links cannot cross organization boundaries, and no error reveals
private details. Existing production smoke checks remain green.

Status: implemented and locally verified. All 20 production checks pass across desktop/mobile,
including the original foundation checks. Desktop and mobile screenshots were visually inspected.
CI actions were updated to their maintained Node 24 releases after the first run reported deprecation.

Commit: `f9e9b86` — Add site routing, configuration, and safe error handling. Remote CI passed.

## Step 3 — Neutral components and customization

Scope: semantic theme tokens; shared Page, Button/ButtonLink, Field, TextField, Textarea, SelectField,
and Checkbox; a feature-owned home page; an isolated development component preview; and English LLM
customization instructions. Use native controls without a component kit or runtime styling library.

Acceptance: controls remain keyboard accessible, pending actions are disabled, field descriptions
and errors are associated, two token themes work without logic changes, and the development preview
is absent from production. Existing routing checks continue to pass.

Status: implemented and locally verified. All 30 checks pass, including production regressions,
native control behavior, preview exclusion, and automated accessibility in both themes at desktop
and mobile widths. The mechanical UI detector found no issues. The step 2 CI run passed before work began.

Commit: `d78e4f2` — Add neutral theme and accessible shared components. Remote CI passed.

## Step 4 — Request states and recovery presentation

Scope: reusable loading, empty, error, refresh, accepted, and uncertain-outcome presentation;
rate-limit-disabled retry; safe route-error recovery; and a development-only interactive state preview.
The consuming feature will own all SDK operations. No SDK is installed or connected in this step.

Acceptance: previous content is labelled during refresh, initial loading and empty/error are distinct,
uncertain outcomes have a separate recovery action, pending/recovery actions are disabled, and preview
routes stay out of production. Existing routing/component/accessibility checks must remain green.

Status: implemented and locally verified. All 44 checks pass, including prior routing and component
regressions, desktop/mobile accessibility, request-state transitions, and safe route-error recovery.
Screenshots were inspected at both widths. The mechanical UI detector reported no issues, and an
independent source/screenshot finish review found no material fixes. That review did not execute
SDK operations or replace the browser suite. The step 3 main-branch CI run passed before this step began.

Commit: `5871406` — Add request states and explicit recovery feedback. Remote CI passed all 44 checks,
the dependency audit, and the Vercel adapter build.

## Step 5 — Deployment and SDK handoff

Scope: nontechnical setup/deployment guidance; repeatable development workflow; implemented design
conventions; exact SDK integration contracts; and pinned Vercel build commands and Node runtime.
The repository is enabled as a GitHub template. No SDK connection or live deployment is part of this step.

Acceptance: instructions match actual scripts and current behavior, a clean install uses the lockfile,
all existing checks remain green, and both Node and Vercel builds pass. The handoff must distinguish
presentation previews from real requests and include inquiry recovery and appraisal photo workflows.

Status: implemented and locally verified. All 44 checks, formatting, lint, types, dependency audit,
and both build modes pass. The exact pinned Vercel install/build commands were exercised. Documentation
links and JSON files were validated, and the design record was checked against implemented tokens.
The step 4 main-branch CI run passed before this step began. The final push runs the same remote checks;
see the [main-branch workflow history](https://github.com/orimetrics-org/orimetrics-rollcage/actions/workflows/ci.yml).

The agreed implementation scope is complete. No SDK package was installed, no live API submission
was made, and no hosted deployment was created. The current automated checks validate foundation
behavior and local state presentation, not live integration.

## Step 6 — Polished dealership interface and local showroom

Scope: a photographic home page, responsive navigation, reusable brand/vehicle presentation,
appraisal availability page, selling panel, FAQ, and footer. Centralize brand colors, logo paths,
hero imagery, and main copy. Add a clearly labelled local showroom with sample vehicle cards,
category filters, search, details, image fallback, and an alternative palette. Preserve every
existing routing and request-state contract. No SDK connection or real submissions.

Acceptance: public pages show honest unavailable inventory/appraisals, and sample listings never
appear in the production router or home HTML. Rebranding uses configuration and semantic tokens.
Desktop, mobile, tablet, narrow layouts, keyboard controls, and both palettes remain usable;
previous foundation and state tests continue to pass. Node and Vercel builds must succeed.

Validation: all 56 browser checks pass, including the previous routing, control, and request-state
regressions. New checks cover sample filtering/search, details and focus, early image failures,
keyboard navigation, FAQ, palette cleanup, production sample exclusion, and reflow at 320, 390,
768, 1266, and 1440 pixels. Automated accessibility checks pass in both palettes. Photo failures
before hydration and early controlled-select changes were fixed after regression tests exposed them.
The dependency audit and both Node/Vercel builds pass. A fresh independent screenshot/source review
returned ship with no material fixes; that review did not execute the browser suite or SDK operations.

Generated WebP assets and the self-hosted Manrope font have provenance in [assets.md](assets.md).
No new runtime dependency was added. The mechanical design scan found 29 advisory type/radius
differences against the previous design record and no non-advisory findings; the record is refreshed
to the implemented system. Verification for this step originally used the hosted workflow.
SDK integration remains deferred.

## Step 7 — Align the layout with Autaris

Scope: use the existing Autaris PoC and public website as the layout reference. Add dark navigation,
a full-width photographic hero with native GET search, quick searches, a compact collection rhythm,
two-column selling steps, and buying guidance. Extend the local showroom with separate used/new
collections, fictional-brand browsing, URL-based search, and an Autaris color preview. Document the
client migration path without connecting the SDK, changing the PoC, or deploying a client site.

Acceptance: public search preserves its query and lands on honest unavailable inventory, including
without JavaScript. Sample listings remain development-only. Desktop/mobile layouts, the three
palettes, native navigation, previous request states, and legacy URL handling continue to work.

Validation: all 62 browser checks pass, including previous regression coverage and new search,
no-JavaScript, history, and brand-filter checks. Automated accessibility passes for Forest, Midnight
blue, and Autaris palettes. Renders were inspected at desktop, intermediate, mobile, and 320px widths.
Formatting, lint, types, the Node/Vercel builds, and dependency audit pass. No dependency or image
asset was added. The design scan found four advisory type-size differences against the prior record;
these intentional new roles are captured in the refreshed design documentation. A fresh independent
screenshot/source review returned ship with no material fixes; it did not execute the browser suite
or validate live SDK operations.

The [Autaris migration guide](autaris-migration.md) records the remaining SDK, client identity/content,
legacy catalog and QR compatibility, privacy, and production cutover work. SDK integration remains
deferred. The main-branch push runs the full browser suite again through Husky and remote CI.

## Step 8 — Complete customization and preserve browsing context

Scope: address all three critique priorities together. Move homepage editorial groups and footer
prose into typed site configuration, document the owner/LLM editing surface, retain public search
with explicit availability copy beside its label, and preserve local browsing context through details.
No SDK connection or client deployment.

Acceptance: owners can replace collection introductions, selling steps, buying advice, FAQs, and
footer prose without editing JSX. Both detail return links preserve query/category/brand after reload,
restore card focus and visibility, and fall back to the collection heading when needed. Browser
history, empty-result recovery, and JavaScript-free public GET search continue to work. Collection
links preserve filters; clearing a brand leaves other filters intact. Sample inventory stays local.

Validation: all 66 browser checks pass across desktop/mobile, including the previous routing,
request-state, accessibility, palette, and production sample-exclusion regressions. Added checks cover
filtered detail reload/return, browser Back/Forward focus, direct detail entry, mismatched filter
fallback, and the visibility/accessible description of search availability with and without JavaScript.
Reset and clear-brand recovery restore search focus. Manual inspection covered 390, 768, and 1440px;
the existing reflow checks also cover 320 and 1266px. Formatting, lint, types, Node/Vercel builds, and
the dependency audit pass. No runtime dependency or image asset was added. The initial sandboxed
browser attempt could not bind its localhost port; the permitted local-server run completed normally.

The customization guide now maps each editorial group to its configuration field and distinguishes
business copy from functional labels and unavailable-state behavior. DESIGN.md and its component
preview reflect the availability note's new position and typography. The main-branch push runs the
full suite again through Husky and remote CI. SDK integration remains deferred.

## Step 9 — Unify showroom navigation and search

Scope: keep sample browsing within the local showroom, make public exits explicit, give both
search fields the same filter policy, and connect the palette preview to practical branding guidance.
Improve keyboard focus, brand touch targets, and vehicle-card accessible names. No SDK connection.

Acceptance: header, hero, and footer collection links retain filters; selling and FAQ links remain
local. Hero and collection searches preserve category/brand, and hero submission focuses results.
Branding help preserves the current detail and filters, explains that palettes are temporary, and
provides an assistant prompt plus configuration paths. Public search and unavailable routes remain
honest; preview data and navigation stay excluded from production.

Validation: all 72 browser checks pass across desktop/mobile, including previous routing, request
states, accessibility, palettes, production exclusion, and reflow coverage. New checks exercise
combined filters across both searches, browser history, local navigation, explicit public exits,
branding-help focus and detail preservation, native disclosure, card price descriptions, and 44px
brand targets. Desktop/mobile renders were inspected. Formatting, lint, types, Node/Vercel builds,
and the dependency audit pass. No runtime dependency or image asset was added.

The customization guide, source ownership guide, and design record document the preview behavior.
The main-branch push reruns the full suite through Husky and remote CI. SDK integration remains deferred.

## Step 10 — Keep filter context visible and simplify owner handoff

Scope: repeat active category and brand beside the sample results, clear each independently,
preserve other constraints when changing category, remove the showroom collection self-link, and
add a Copy action to the branding request. Retain the explicitly requested active public search
and its availability text. No SDK integration.

Acceptance: returning to a card leaves its filter context available nearby; category changes and
clearing preserve brand/query. Copy confirms only a successful clipboard write, with a manual
fallback if access is unavailable. Public collection links remain intact.

Validation: all 78 browser checks pass, including filter context after detail return, independent
clearing, category switching through no matches, clipboard contents and failure recovery, and all
previous routing, request-state, accessibility, palette, reflow, and production-exclusion checks.
Formatting, lint, types, Node/Vercel builds pass. Desktop/mobile screenshots and mobile guide/copy
feedback were inspected. A transition race in the previous reflow test now explicitly waits for the
public route before clicking its navigation; an old self-link assertion follows the new behavior.
No dependencies or assets were added. The main-branch push reruns the suite and remote CI.

## Step 11 — Preserve public search intent through unavailable results

Scope: keep the approved active public search while acknowledging its submitted query on the
unavailable page. Offer Edit your search with the original text restored and keyboard focus on the
input. Direct inventory visits retain Return home; no inventory lookup is performed.

Acceptance: query recovery works through normal navigation, reload, and JavaScript-free GET forms.
The unavailable response remains HTTP 503 with the existing headers, and clearly states that no
availability was checked. Special characters render safely and long queries wrap without overflow.

Validation: all 82 browser checks pass across desktop/mobile, including restored value/focus,
reload, JavaScript-free recovery, long/special-character queries, and all earlier regressions.
Desktop/mobile unavailable-result screenshots were inspected. Formatting, lint, types and
Node/Vercel builds pass. No dependency or asset was added. The main-branch push reruns the full
suite and remote CI. The pre-push run exposed an existing component-preview hydration race;
client-only preview controls now wait for attached handlers, with JavaScript-disabled coverage.
SDK integration remains deferred.

## Step 12 — Acknowledge public quick-search choices

Scope: carry the Used vehicles and New vehicles quick-search choices into the unavailable page's
heading. Make the no-lookup explanation explicit for visits without a typed query. Keep the active
public search, existing return navigation, and SDK boundary.

Acceptance: both shortcuts acknowledge the selected condition after navigation and reload, including
without JavaScript. Recognized conditions can appear alongside a typed query; unknown conditions
fall back to the general heading. No stock or successful lookup is implied.

Validation: all 86 browser checks pass across desktop/mobile, covering category acknowledgment,
HTTP 503 on reload, focus, safe unknown-condition handling, JavaScript-free shortcuts, and existing
query recovery, showroom, accessibility, and request-state regressions. Desktop/mobile renders were
inspected. Formatting, lint, types, and the Node build pass. No dependency or asset was added. The
main-branch push used the former hosted workflow for the full suite, Vercel build and audit.
SDK integration remains deferred.

## Local verification

Removed the hosted workflow. Keep the Husky checks and run the full browser suite, audit and
Vercel adapter build locally using [the development workflow](development-workflow.md).
Local checks passed on Bun 1.4.4 and Node 24, including all 86 Chromium cases, the dependency audit and both production builds.
This change affects verification only. The remaining product milestones are unchanged.

## Self-service inventory setup

Scope and acceptance: a fresh template copy reads public inventory with one organization slug. Include the reviewed SDK archive, MIT notice, branding prompt and independent hosting guidance. Preserve the disconnected preview and organization-specific QR behavior.

Validation: a clean exported tree passed a frozen install, audit, formatting, lint, types, Node 24 and Vercel builds and 92 Playwright cases on desktop and mobile. Reviewed responsive renders. The loopback API exercised no-JavaScript navigation, active filters, paging, contact details, sold listings, mismatched organizations, missing pages and unavailable responses. No customer data, production organization, deployment or live submission was used.

## Vehicle inquiries

Scope and acceptance: let visitors ask about eligible available and reserved vehicles on a verified website. Leave the form off by default. Preserve read-only browsing and contact links when the form is unavailable. Check the registered organization, exact website origin, privacy version and Turnstile challenge. Keep one logical request across uncertain retries and never treat a lost response as a rejection.

Validation: Node 24 and Bun 1.4.4 passed formatting, lint, type checks, the production build and 116 Chromium checks. Reviewed desktop and phone renders, keyboard focus and automated accessibility results. A clean export passed a frozen install, dependency audit, Node and Vercel builds and the 22 inquiry checks. These used an intercepted API and simulated widget, including an SDK timeout, duplicate clicks, changed notices, blocked verification and cooldowns. No live submissions or provider changes. Public browser permissions and hosted verification remain release prerequisites.

## Dealership appraisal requests without photos

The connected sell page lists public contacts and paginated dealerships. Online requests require a separate opt-in, registered origin and explicit selection. Inquiries and appraisals share verification, contact validation, consent refresh and recovery. Uncertain retries retain the original request, UUID and destination. The receipt stays on the page.

A clean export passed the frozen install, dependency audit, formatting, lint, type checks, Node and Vercel builds and 130 Chromium checks, including 14 appraisal and 22 inquiry cases. Reviewed phone and desktop renders, keyboard focus and automated accessibility checks. Synthetic tests cover empty and multi-page profiles, wrong organizations, stale selection, disabled admission, missing scripts, changed notices, duplicate clicks, cooldowns and lost responses. No live submissions or provider changes. Hosted access and verification remain release prerequisites.

## Optional appraisal photos

The selected dealership controls photo availability. Validate batches before sending and release previews on removal. Pair files with receipt entries in order, then reconcile by slug. Run one signed write or completion at a time. Keep the accepted reference visible across partial failures, honor separate deadlines and reuse the original request for explicit instruction recovery.

A clean export passed the frozen install, dependency audit, formatting, lint, type checks, Node and Vercel builds and all 152 Chromium checks. These included 22 photo checks covering invalid metadata, branch isolation, reordered receipts, interruptions, expiry and independent recovery. Reviewed desktop and mobile layouts, keyboard removal and accessibility with synthetic files. Tests intercept API, verification and storage requests. Hosted browser permissions, signed storage and private image processing still need an isolated rehearsal.

## Reversible website launch

Keep inventory available with a public slug alone. Search indexing and each visitor form require separate opt-ins on the exact registered HTTPS website. Generate public canonical metadata and a paginated sitemap, keep redirects and duplicates out of search and preserve read-only browsing during registration failures. See [launch and rollback](deployment.md#launch-in-search).

A clean export passed the frozen install, audit, formatting, lint, strict types, Node 24 and Vercel builds, eight server tests and 158 Chromium checks. Reviewed desktop and phone renders. Tests exercised invalid and inherited settings, rollback, domain changes, escaped links, scope, availability, interrupted pagination, raw headers, QR destinations and navigation. SDK traffic, HTTPS termination and provider interactions were simulated. No customer registration, production indexing or domain changes.

## Fresh template rehearsal

**Ready for customization and read-only preview. Hosted release remains blocked.** The owner and operator steps are in [deployment](deployment.md). Keep forms and indexing off.

- **Passed locally** — A new private GitHub template copy of `be02cc8` installed with the frozen lockfile and bundled SDK `6486c16` in isolation. Audit, Node 24, the Vercel adapter build, eight server tests and 158 Chromium checks passed.
- **Failed, then passed** — Replacing the example brand and copy broke checks tied to starter text. Assertions now use site configuration. Repeated the builds and full suite with a synthetic brand, reviewed phone and desktop previews and checked that sample listings stayed out of public inventory.
- **Passed locally** — With isolated routing to Engine `34cf374` and disposable PostgreSQL, a single slug loaded inventory. Matching QR links redirected, a foreign organization returned 404 and the showroom stayed hidden. Dropping the first inquiry acknowledgement and retrying left one inquiry. One no-photo appraisal reached the same dealership. Returning to preview removed the sitemap. HTTPS and Turnstile were simulated. Partial photo recovery used fixtures. Removed the generated repository and disposable test data.
- **Blocked on hosting** — Verify real HTTPS, isolated API routing, QR scans, Turnstile, private R2 uploads and processing, dealership receipts in the staff app and visibility rollback before release. The bundled hosted client targets production. A local read override cannot isolate submissions. Never point rehearsal writes at production.

## Shared Midnight Blue branding

The public site and development previews now share the original Midnight Blue showroom palette.
Removed alternate palettes and selectors. Client colors, font declarations, and radii live in
`src/theme/brand.css`. Shared layout, feedback, and motion remain in `src/theme/tokens.css`.

Formatting, lint, strict types, the production build, eight server tests, and 158 Chromium checks
passed locally. Reviewed desktop and phone renders of the home page, showroom, and controls.
The showroom test compares brand values across navigation without fixing them to starter colors.
For each client, apply approved assets and values in their copy and recheck contrast and layout.

## Dealership homepage and showroom

Removed the buying guide, FAQ, selling instructions, and local branding walkthrough. The selling
section links to appraisals. Keep customization instructions in the documentation and mark sample
vehicles on their cards and detail pages. Preserve unavailable inventory notices and form feedback.

Formatting, lint, types, the build, eight server tests, and 154 Chromium checks passed on the final run.
Reviewed desktop and phone renders of the homepage, showroom, and vehicle details.
The browser suite checks showroom navigation, the absence of branding instructions, and one, two,
and three cards per row at phone, tablet, and desktop widths. Client copy and real inventory still
depend on site configuration and a verified organization.

## Photographic hero and vehicle search

The homepage and showroom share a responsive Hero component. The desktop layout places the
vehicle beside the headline and the phone layout gives the photograph its own row. Search
and quick searches share the dark surface. The desktop header links directly to the field.
The [customization guide](customization.md#replace-the-hero) covers the image and copy settings.

Formatting, lint, strict types, production build, eight server checks, and 156 Chromium tests
passed. Checked the layout from 320px to 2560px, including a longer title. Reviewed desktop
and mobile renders of the homepage and showroom. New checks cover image loading, mobile
positioning, action destinations, and keyboard focus from the desktop search link.
Replace the illustrative image and verify the crop and contrast for each dealership.

## Vehicle cards and inventory browsing

The homepage, inventory and local showroom now share a responsive collection. The cards emphasize
photos, availability, comparable specifications and exact asking prices. A single listing fills the
row. On the inventory page, native search and condition links keep the other filter and reset
pagination. Missing photos, empty results and unconfigured inventory have distinct presentations.
The [customization guide](customization.md#vehicle-cards-and-collections) covers the shared styles.

Formatting, lint, strict types, production build, eight server tests and 160 Chromium checks passed
locally. Ran the full suite on an isolated loopback network after host network changes interrupted
earlier runs. Checked desktop and phone renders, keyboard access, search without JavaScript,
image failures, zero mileage, filters and paging. Checked widths from 320px to 1440px with long
titles and missing specifications. Only local fixtures were used. Verify real listing photos,
titles and specification coverage with each dealership before launch.

## Vehicle detail and photo gallery

The public detail route and local showroom share a full-width Midnight Blue summary, lead
photograph, thumbnails and expanded gallery. Keep the cover first, preserve each nonempty
specification and show the exact asking price unless the vehicle is sold. The lower section
presents the description, additional specifications and public dealership contacts. Eligible
inquiries retain their existing controls. The [additional gallery views](assets.md#showroom-galleries)
are exclusive to the local sample listings.

Formatting, lint, strict types, production build, eight server tests and 162 Chromium checks
passed locally. Checked all four showroom vehicles at ten widths from 320px to 1920px, including
touch navigation, keyboard wraparound and focus recovery. Reviewed desktop and mobile renders
for public test listings and the expanded inquiry form. Verified no-photo, broken-photo and
one-, five- and twelve-photo layouts, native thumbnail links without JavaScript, and sold
and reserved states. Only simulated listings and requests were used. Check the dealership’s
photo crops, alt text and published contact information before launch.

## Homepage appraisal section

The homepage and local showroom share a photographic appraisal section. The title, supporting
copy and link to `/sell` sit together beside the image on wide screens and below it on phones.
The photograph and wording are configurable in `SITE.home`. The showroom keeps its existing
`#sell-heading` focus target.

Formatting, lint, strict types, production build, eight server tests and 164 Chromium checks
passed on a full rerun after a simulated response was disposed during the appraisal pagination
test. Reviewed desktop and mobile renders and checked widths from 320px to 1920px, including
a longer heading. Browser checks cover image loading, mobile positioning and keyboard navigation
to the appraisal page. Verify the image crop and appraisal wording with each dealership before launch.

## Shared dealership footer

SiteFooter pairs a larger dealership identity and a theme-colored coupe outline with three
full-width links. The [footer settings](customization.md#footer) control the logo and both
lines of copy. Keep public destinations and showroom filters intact. Back to top must return
keyboard focus to the header without clearing a search or leaving the current vehicle.

Formatting, lint, strict types, production build, eight server tests and 168 Chromium checks
passed. The full rerun used three workers after a mobile photo test timed out. New tests cover
keyboard focus, link sizes and public navigation without JavaScript. Reviewed the homepage
and vehicle details on desktop and mobile. Checked widths from 320px to 1920px, a long name
and a replacement logo. Checked Back to top on inventory, appraisal and missing pages as well
as a filtered showroom detail. Before launch, verify the dealership’s logo contrast, sign-off
and copyright line.

## Homepage inventory discovery

One public SDK listing request supplies three featured vehicles in newest publication order,
the inventory total and the brand and vehicle type links. Omit empty groups and keep sample
vehicles in the local showroom. On `/vehicles`, selected brand and type values persist across
search, condition links and pagination. Each selection can be cleared independently.
The [SDK notes](sdk-integration.md#homepage-discovery) describe the query mapping.

Formatting, lint, strict types, production build, ten server tests and 172 Chromium checks
passed locally. Reviewed desktop and mobile renders using simulated SDK responses and the
showroom. Checked widths from 320px to 1920px, long labels, one or both groups missing,
expanded choices, encoded links, keyboard focus, accessibility and browsing without JavaScript.
Before launch, verify published names, counts, type illustrations and listing order against
the dealership’s inventory.

## Inventory filters and sorting

The connected inventory page uses one SDK request for results, option counts and available
ranges. The reusable filter form works in a desktop sidebar and a mobile sheet, with an inline
fallback when scripts are disabled. Search, condition links, all nine categories, three
inclusive ranges, seven sort orders and pagination share a URL. Show active selections even
when a search has no matches. The vehicle detail return link restores the results through
router state. The banner is configured separately from published vehicle photos.

Formatting, lint, strict types, the production build, 12 server tests and 184 Chromium
checks passed locally. Reviewed desktop and mobile layouts from 320px through 1920px with simulated inventory,
including long option lists, large amounts and accessibility checks. Tested SDK query
forwarding, invalid bounds, precise amounts, zero mileage, multi-selection, removal,
keyboard dismissal, history, page size and navigation with JavaScript disabled.
Before launch, verify the inventory, pricing, odometer units and option labels with the
dealership's published data. See the [inventory contract](sdk-integration.md#inventory-filters-and-sorting).

## Sell your car and vehicle appraisals

The selling page has a configurable banner, responsive dealership selection, direct contacts
and a branch-specific form with section links. Support all public vehicle fields, labelled
contacts and optional photos with descriptions. Keep the destination fixed during delivery,
show a copyable receipt reference and distinguish queued photos from failed transfers.
Preserve contact-only browsing without JavaScript and an honest disconnected state.

Formatting, lint, strict types, the production build, 13 server tests and 194 Chromium
checks passed locally. Reviewed desktop and mobile renders, single and multiple locations,
long names and photo previews at widths from 320px through 1920px. Checked accessibility,
data validation, exact USD amounts, zero mileage, optional field omission, changing privacy
notices, clearing a draft, photo recovery and duplicate prevention with synthetic requests.
The registered origin, verification, storage and staff receipt of actual submissions still
require an isolated hosted rehearsal.

## Dealership directory and profiles

The header and footer now link to `/dealerships`. Each active branch has a shareable
profile with public branding, address, directions, contact options, social accounts and
up to three recent listings. Available and reserved vehicle pages link to the selling
dealership. Preserve company contacts, inventory filters and navigation without JavaScript.
Keep the directory and profiles under the existing registration and indexing rules.

Formatting, lint, strict types, the Node and Vercel builds, 22 server tests and 206
Chromium checks passed locally. Reviewed desktop, tablet and phone layouts from
320px to 2430px using simulated public
responses. Checked single and multiple locations, empty results, long names, logo failure,
keyboard focus, contact links, inherited addresses, incorrect profiles, inventory outages,
historical slugs and sitemap pagination. Verify published details, brand assets, map
destinations and inventory against the dealership's own site before launch.

## Vehicle inquiry form and confirmation

The dealership card opens an inline inquiry alongside the vehicle photo, price,
availability and location. The visitor can return to the gallery or direct contacts
without losing the draft. The form supports optional contact labels, a preferred reply
channel, local and international phone numbers and editable questions within the
listing's message limit. A changed notice requires fresh consent. A confirmed request
clears the draft and leaves a receipt on the page.

Formatting, lint, strict types, Node and Vercel builds, 22 server tests and 222 Chromium
checks passed locally. The 38 inquiry checks cover keyboard access, channel and message
limits, gallery navigation, consent changes, verification failures and safe retries.
Reviewed desktop, tablet and phone layouts from 320px to 1920px, including long names,
missing images, labelled contacts and confirmation. The local checks use synthetic data,
an intercepted SDK transport and a simulated challenge. Verify the registered origin,
live challenge and staff receipt in an isolated hosted rehearsal before enabling inquiries.

## Public website audit follow-up

Available and reserved vehicles now offer a branch-specific WhatsApp draft when the
selling location publishes a number. Dealership and appraisal links keep plain greetings.
Vehicle pages display the listing date and preserve inherited addresses. Cards use the
cover description and gallery strips request thumbnail images. Home and inventory share
the 200-character search limit. Inventory shows condition counts and keeps the public
company name on empty searches.

Sellers can refresh photo limits after a confirmed validation rejection. Compatible photos,
descriptions and draft fields survive the refresh. Sellers choose which files to remove
when the count drops. Uncertain submissions retain the original request and key.

Validation covers formatting, lint, strict types, Node and Vercel builds, 29 server tests
and 234 Chromium checks. Reviewed the dealership actions at ten viewport widths from
320px to 1920px and the filters and photo recovery on desktop and mobile. Local fixtures
simulate registration, API responses and verification. Check the published number,
greeting, listing URL and appraisal policy on the registered site before launch.

## Related vehicles on listing pages

Similar vehicles and More from this dealership reuse the inventory cards below the
inquiry panel. Each section links to its full filtered inventory and displays up to
three distinct listings. The original inventory filters survive navigation between
vehicles. Sparse inventory and failed reads leave the rest of the listing usable.

Local checks cover formatting, lint, strict types, Node and Vercel builds, 32 server tests
and 242 Chromium checks. Reviewed synthetic inventory from 320px to 1920px, including
a single match, long labels, independent touch scrolling, keyboard controls and an
open inquiry draft. Verify matching and branch inventory on the registered website
before launch.

## Public website branding

The shared header, footer and page colors now follow the published company identity.
Dealership profiles, inventory filtered to one location, active vehicle pages and the
selected appraisal use the branch's resolved branding. Missing images fall back to
initials. The theme derives readable action, highlight and background tones from
validated colors and retains Midnight Blue without a palette. Local settings can
override the name and logos or keep the site's own colors.

Validation covers formatting, lint, strict types, Node and Vercel builds, 36 server
tests and 250 Chromium checks. Reviewed desktop and mobile fixtures from 320px to
1920px, including light and dark logos, wide wordmarks, long names, extreme colors,
navigation, failed reads and the default palette. A separate local build with custom
logos, name and colors passed all 36 server tests and eight branding checks. Verify
the real company and branch artwork and colors on the hosted site before launch.

## SDK and Engine readiness (ORI-213)

Verify the redesigned storefront against the bundled SDK and a local Engine. A dealership
must be able to start with a public slug, explore stock and recover from missing inventory.
Eligible visitors must be able to contact the right location without duplicate requests.
Keep Midnight Blue, public data boundaries and the separate hosted launch checks intact.

- Saved links recover from stale offsets and former dealership slugs. Inconsistent pages
  fail safely. The sitemap rejects overlapping stock and sold details omit stale sales data.
- Retry links keep filters and respect the API cooldown. Vehicle prices retain exact cents,
  and share previews use the vehicle's own cover only on verified canonical pages.
- Inquiries and appraisals validate phones against the same metadata as Engine. Visitors
  choose a country for local numbers and can correct errors without losing the draft.
- The appraisal picker rounds its megabyte hint down to one decimal place. It still accepts
  the exact byte limit from Engine and rejects a file one byte larger.
- The production build omits showroom media and generation prompts. Development prepares
  SDK dependencies up front so the first showroom visit preserves other tabs.
- [The local Engine check](sdk-integration.md#check-a-local-engine) uses the built router,
  anonymous SDK reads and an explicit loopback origin. It reports skipped workflows.

Validation covered a frozen install, dependency audit, formatting, lint, strict types,
Node and Vercel builds, 41 server tests and 258 Chromium checks. The bundled SDK matched
the build from `6486c16`. All 12 public operations were compatible with Engine `2a18bf8`.
A separate rehearsal used disposable PostgreSQL databases, synthetic records and isolated
HTTPS. It covered fresh and upgraded accounts, no stock or locations, branded pages,
QR redirects, CORS, staff receipt of one inquiry after a lost response, appraisals with
and without photos, and recovery after a lost upload response. Two photos reached the ready
state. Local doubles handled verification, object storage and image processing.

The registered domain, hosted Turnstile, private storage, deployed worker and dealership
delivery still need the hosted rehearsal under ORI-170. No production settings changed.

## Remaining v1 milestones

Rehearse a fresh deployment and verify ownership, QR destinations, production metadata and visitor forms before any customer cutover. See [integration notes](sdk-integration.md).
