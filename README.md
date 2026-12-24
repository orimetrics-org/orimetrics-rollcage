# Orimetrics Rollcage

A lightweight, brand-neutral React website template for Orimetrics dealerships.

## Start here

1. [Create an Orimetrics account](https://app.orimetrics.com/auth/register), select your organization and publish a vehicle you want the public to see. Check its price, photos and the dealership's public contact details.
2. [Make your own website copy](https://github.com/orimetrics-org/orimetrics-rollcage/generate). Sign in to GitHub, name the repository and choose **Private**. Keep ownership of your GitHub, hosting and domain accounts.
3. Open **your copy** in a coding assistant. Attach your public logo and a licensed hero image. Paste the request below, replacing the brackets. Review its desktop and mobile previews before merging changes.
4. Import the copy into a [Node 24 host](docs/deployment.md). Set one environment variable in the host's project settings, then redeploy. Copy the value from **Public website** in Orimetrics organization settings. For example, for an app address containing `/o/example-motors/`, enter `example-motors` as the value of `ORIMETRICS_ORGANIZATION_SLUG`.
5. Open the preview address in a private window. Search for the vehicle, verify the dealership and open its detail page. Connect your own domain with HTTPS. Ask Orimetrics to verify the address for customer links and QR codes. Test a QR link before printing it.
6. [Launch in search](docs/deployment.md#launch-in-search) when the public site is ready. On the verified production deployment, set `SITE_URL` to the full HTTPS origin and `ORIMETRICS_INDEXING_ENABLED=true`, then redeploy. Change the switch to `false` and redeploy to return to preview. Each visitor form has its own switch.

### Copy this into your coding assistant

> Read AGENTS.md and docs/customization.md. Customize this copy for [dealership name] in [city]. Use [colors], [tone], my supplied logo and my approved photo. First ask for anything missing. Work in src/app/config/site.ts, src/theme/tokens.css and public/images. Keep inventory, navigation, availability, accessibility, inquiry and appraisal verification, photo recovery, privacy consent and the SDK intact. Never invent stock, prices, reviews or contact details. Do not ask for passwords, API keys or customer files. Show a phone and desktop preview and run the documented checks. Explain how I can undo the changes. Wait for my approval before publishing.

### What works

The included SDK reads published inventory without an API key. Visitors can search, filter by condition, browse pages, view photos and contact the listed dealership. Changes to **published** inventory appear on the next request. Visitors can choose a dealership on `/sell` and request a review of their car. Photos are optional when the dealership accepts them. The [vehicle inquiry](docs/deployment.md#vehicle-inquiries) and [appraisal](docs/deployment.md#appraisal-requests) forms each require a verified website and are off by default. Search indexing is off by default.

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

Open `/dev/showroom` for the full dealership design with clearly labelled sample listings, filters,
vehicle details, new/used sections, brand browsing, and Forest/Midnight blue/Autaris palettes. These vehicles and prices are illustrative, never public
inventory. Without a slug, vehicle pages return 503. A connected site with no published vehicles shows zero results.

For other local previews, open `/dev/components` to try controls and two token themes, or `/dev/states`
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
