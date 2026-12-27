# Orimetrics Rollcage

A lightweight, brand-neutral React website template for Orimetrics dealerships.

## Start here

Follow the guide in [English](https://www.orimetrics.com/docs/) or [Spanish](https://www.orimetrics.com/es/documentacion/). The starter website is in English.

1. [Create an Orimetrics account](https://app.orimetrics.com/auth/register). [Prepare your public contacts and inventory](docs/deployment.md#prepare-orimetrics) and copy your organization slug.
2. [Create a private GitHub copy](https://github.com/orimetrics-org/orimetrics-rollcage/generate) in your own account. Review your public logo and colors in Orimetrics. Give your coding assistant the request below and an approved photo. Check the result on a phone and computer.
3. [Import your copy into a Node 24 host](docs/deployment.md). Set only `ORIMETRICS_ORGANIZATION_SLUG` to your slug and redeploy. Search for your published vehicle in a private window. Check the price, photos, location and contact links.
4. Connect your domain over HTTPS. Give Orimetrics the exact address and slug for [verification and QR setup](docs/deployment.md#operator-checklist). Scan a new code before printing.
5. **Stop at read-only preview for now.** Local checks passed. Hosted verification is still open. Leave [inquiries](docs/deployment.md#vehicle-inquiries), [appraisals](docs/deployment.md#appraisal-requests) and [search indexing](docs/deployment.md#launch-in-search) off until cleared. You can enable or pause each separately.

Annual Pro and Enterprise include one initial configuration. You arrange hosting, domain costs and ongoing maintenance. Custom development is separate.

### Copy this into your coding assistant

> Read AGENTS.md and docs/customization.md. Brand my copy for [business] in [city] using [colors], [tone] and the approved assets I supply. Ask what is missing. Edit only site copy, theme tokens and public brand images. Keep samples local, preserve routing, the SDK, consent, retries, photo recovery and accessibility. Leave domain, indexing and form switches untouched. Never invent listings or contacts or request secrets or customer data. Run the documented checks, show phone and desktop previews and explain how to undo the edits. Wait for approval before publishing.

### What works

The included SDK reads published inventory without an API key. The homepage features the three newest listings and lets visitors explore by brand or vehicle type. Each option shows its inventory-wide count. Visitors can [filter inventory](docs/sdk-integration.md#inventory-filters-and-sorting) by vehicle, price, year, mileage, location and availability, sort the results, share a search, view photos and contact the listed dealership. Changes to **published** inventory appear on the next request.

The [dealership directory](docs/customization.md#dealerships) at `/dealerships` shows public locations and company contacts. Each dealership has a shareable page with its contact options, directions, social accounts and latest vehicles.

On eligible vehicle pages, visitors can [send an inquiry](docs/sdk-integration.md#2-vehicle-inquiries) about the listing. They can write a message, add questions about availability, a test drive or financing, label their contact details and choose how they would like to hear back.

On `/sell`, visitors can choose a dealership, describe their vehicle, include mileage and an asking price, and choose how to be contacted. Participating locations can receive photos with descriptions. Sellers can copy the request reference and track each photo through upload and confirmation. The [vehicle inquiry](docs/deployment.md#vehicle-inquiries) and [appraisal](docs/deployment.md#appraisal-requests) forms each require a verified website and are off by default. Search indexing is off by default.

## Run locally

Install Node.js 24 and Bun 1.4.4. Clone this repository, then run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed in your terminal. The server-rendered React app uses React Router,
plain CSS, and CSS Modules. There is no database or ERP login in this website.

For connected development, set the same slug when starting the server, for example
`ORIMETRICS_ORGANIZATION_SLUG=example-motors bun run dev` with your real slug. Leave it unset for a design preview. No private keys, cookies or passwords belong here.

Midnight Blue is the default theme. Connected websites automatically use the [public logo and colors](docs/customization.md#public-branding)
from Orimetrics. Edit [brand.css](src/theme/brand.css) for theme defaults, fonts and corner radii
and [site.ts](src/app/config/site.ts) for branding overrides, photos and copy.

Open `/dev/showroom` for the full dealership design with clearly labelled sample listings, filters,
vehicle details, new/used sections, and brand browsing. These vehicles and prices are illustrative, never public
inventory. Without a slug, vehicle pages return 503. A connected site with no published vehicles shows zero results.

For other local previews, open `/dev/components` to try the branded controls, or `/dev/states`
to exercise loading, empty, error, refresh, accepted, and uncertain outcomes. These examples send no
requests and are excluded from production. `/dev/error` exercises the safe error boundary.

## Check a change

On a new machine, install the test browser once:

```sh
bunx playwright install chromium
```

Then run:

```sh
bun run fmt
bun run check:ci
```

Verification checks formatting, lint, types, and a production build, then runs browser checks
across desktop and mobile. Husky runs checks before commits and the complete suite before pushes. Run verification locally before pushing. `bun run audit` checks dependency advisories separately.

To check the installed SDK against a running local Engine, follow the
[read-only rehearsal](docs/sdk-integration.md#check-a-local-engine). It uses the production Node
build and anonymous reads. The standard test suite runs independently of Engine.

## Production build

```sh
bun run build
bun run start
```

The Vercel adapter is enabled when the platform sets `VERCEL`; ordinary builds run on Node 24.
`vercel.json` pins Bun for installation/build commands. See [deployment](docs/deployment.md) for setup
and [customization and LLM guidance](docs/customization.md) for style changes.
React Router stays on the adapter-supported v7 release line. The AJV override patches a transitive
Vercel build dependency; keep it until the adapter's dependency is updated and the audit passes
without it. Run `VERCEL=1 bun run build` locally to verify the adapter after the ordinary build.

## Project guide

- [Product scope](PRODUCT.md)
- [Architecture](src/README.md)
- [Customization and LLM prompts](docs/customization.md)
- [Design conventions](DESIGN.md)
- [Image prompts and font license](docs/assets.md)
- [Deployment](docs/deployment.md)
- [Development workflow](docs/development-workflow.md)
- [SDK integration handoff](docs/sdk-integration.md)
- [Autaris client migration](docs/autaris-migration.md)
- [Implementation progress](docs/implementation.md)
- [Agent and contribution instructions](AGENTS.md)

The source is [MIT licensed](LICENSE). Retain the notice and [third-party asset licenses](docs/assets.md). Replace illustrations with your own approved imagery.
