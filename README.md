# Orimetrics Rollcage

A lightweight, brand-neutral React website template for Orimetrics dealerships.

**Foundations complete; SDK integration is next.** The template includes routing, safe error pages,
a polished dealership layout, reusable vehicle cards and accessible controls, theme tokens,
request-state presentation, automated checks, and guides.
Live inventory, inquiries, and appraisal/photo submissions are planned. It does not connect to the SDK
or send requests. The interface and documentation are English-only.

To start a business website, choose **Use this template** on GitHub to create your own repository.
See the [deployment guide](docs/deployment.md) for Vercel setup and the remaining customer-release decisions.

## Run locally

Install Node.js 24 and Bun 1.4.4. Clone this repository, then run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed in your terminal. The server-rendered React app uses React Router,
plain CSS, and CSS Modules. There is no database or ERP login in this website.

Edit `src/app/config/site.ts` to change the business name and home copy. Copy `.env.example` to
`.env` only if you want to set an optional site origin or organization slug. A domain must be
an HTTPS origin; leave it empty for local development. The organization slug enables matching ERP
vehicle links. The origin is validated but canonical metadata is deferred to integration. Neither
setting connects the SDK. No private key or password belongs in this project.

`/vehicles`, `/vehicles/:listingSlug`, and `/sell` deliberately return HTTP 503 until SDK integration.
Unknown pages return HTTP 404. The unfinished template sends noindex instructions and disallows
crawling. Enabling production indexing is a later release step, after real content and canonical URLs.

Open `/dev/showroom` for the full dealership design with clearly labelled sample listings, filters,
vehicle details, new/used sections, brand browsing, and Forest/Midnight blue/Autaris palettes. These vehicles and prices are illustrative, never public
inventory. The public home page honestly says the collection is coming soon.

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
across desktop and mobile. Husky runs checks before commits and the complete suite before pushes. GitHub Actions
runs the same suite on main and pull requests. `bun run audit` checks dependency advisories separately.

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
without it. CI verifies both the ordinary production build and the Vercel adapter build.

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

The SDK registry release and the template's reuse license must be resolved before customer release.
