# Orimetrics Rollcage

A lightweight, brand-neutral React website template for Orimetrics dealerships.

**Under development:** the current application is a coming-soon page. Live inventory, inquiries,
and appraisal/photo submissions are planned. It does not yet connect to the SDK or send requests.
The interface and documentation are English-only.

## Run locally

Install Node.js 24 and Bun 1.4.4. Clone this repository, then run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed in your terminal. The server-rendered React app uses React Router,
plain CSS, and CSS Modules. There is no database or ERP login in this website.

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

Verification checks formatting, lint, types, a production build, and browser behavior on desktop
and mobile. Husky runs checks before commits and the complete suite before pushes. GitHub Actions
runs the same suite on main and pull requests. `bun run audit` checks dependency advisories separately.

## Production build

```sh
bun run build
bun run start
```

The Vercel adapter is enabled when the platform sets `VERCEL`; ordinary builds also run on Node.
Deployment and nontechnical customization guides will be added with their corresponding steps.
React Router stays on the adapter-supported v7 release line. The AJV override patches a transitive
Vercel build dependency; keep it until the adapter's dependency is updated and the audit passes
without it. CI verifies both the ordinary production build and the Vercel adapter build.

## Project guide

- [Product scope](PRODUCT.md)
- [Architecture](src/README.md)
- [Implementation progress](docs/implementation.md)
- [Agent and contribution instructions](AGENTS.md)

The SDK registry release and the template's reuse license must be resolved before customer release.
