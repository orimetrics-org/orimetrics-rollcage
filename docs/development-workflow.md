# Development workflow

Work in coherent, verified steps. The current run ends at the SDK boundary: foundations, reusable
components, request states, and their guides are complete. Connecting the SDK requires a new scope.

## Each implementation step

1. Read `PRODUCT.md`, `src/README.md`, and `docs/implementation.md`. State the behavior being added,
   affected existing behavior, and acceptance criteria before editing.
2. Implement that scope and update the relevant guide. Keep shared presentation independent of
   feature requests and use the established dependency boundaries.
3. Format, verify, and inspect the result. Add behavioral coverage for meaningful new workflows or
   regression risks; avoid tests that merely repeat implementation details.
4. Review the diff. Include only intended changes, with no credentials, invented inventory, or
   misleading success claims. Update the implementation record with validation and limitations.
5. Commit with a short, verb-led message describing the result. The owner authorized direct pushes
   to `main` for this run. Push each tested step separately and wait for its GitHub Actions run.
6. Fix any failed check before beginning the next step. Preserve published history with a follow-up
   fix or revert; do not force push or bypass hooks.

## Verification commands

```sh
bun install --frozen-lockfile
bunx playwright install chromium
bun run fmt
bun run check:ci
bun run audit
```

`check:ci` checks formatting, Oxlint, strict types, the production build, and Playwright. The suite
starts its own production and development servers on ports 4173 and 5174. Keep those ports free.
On Linux systems missing browser libraries, use Playwright's `install --with-deps chromium` setup.
Check commands do not rewrite source; formatting is a separate, explicit action.

Husky runs format/lint/type checks before commits and the full suite before pushes. GitHub Actions
uses Node 24 and Bun 1.4.4, repeats the suite, audits dependencies, and builds the Vercel output.
Failed browser runs upload `browser-failures` artifacts to the workflow run.

## Review visible behavior

Run `bun run dev` and use `/dev/showroom` for sample inventory and branding, `/dev/components` for controls and token themes, `/dev/states` for read and
submission outcomes, and `/dev/error` for the safe error boundary. These local examples send no
requests and are excluded from production. The error example intentionally logs a diagnostic on
the development server while showing safe visitor copy.

For interface changes, inspect desktop and mobile, keyboard focus, readable contrast, long copy,
disabled controls, and relevant request states. Automated accessibility checks support this review;
they do not certify every assistive-technology experience.

The browser checks cover server-rendered HTML, navigation and focus, status codes, organization
scope, configuration, native fields, theme changes, development-route exclusion, state transitions,
image failure fallback, sample collection filters/details, mobile navigation, and automated accessibility. Submission checks exercise presentation callbacks only. Future SDK
features need their own request, cancellation, consent, idempotency, and upload regression coverage.

## Dependency changes

Keep one Bun lockfile and pin compatible versions. React Router v7 and Vite v7 match the installed
Vercel adapter. Upgrade the framework, adapter, and required tooling together, checking peer ranges,
ordinary builds, Vercel builds, and browser regressions. Keep the AJV override until the upstream
dependency is patched and removing it still passes the audit. Do not commit generated build output.
