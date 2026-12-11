# Implementation record

The approved v1 includes inventory, inquiries, and appraisal requests with photo uploads.
All website copy and documentation are English-only. The user confirmed that this run stops before
connecting SDK data, after foundations, reusable components, and states.

## Step 1 — Repository foundations

Scope: pin a compatible React Router/Vercel toolchain; establish server rendering, strict types,
linting, formatting, Git hooks, CI, and a production browser smoke check.

Acceptance: a fresh checkout installs from the lockfile, renders HTML before JavaScript,
hydrates on desktop/mobile, and passes the same verification locally and in CI.

Status: implemented and locally verified. Four production browser checks pass across desktop and
mobile. Formatting, lint, types, the Node build, the Vercel adapter build, and dependency audit pass.
The first push will run the same production checks in GitHub Actions.

## Following steps

2. Application foundations: site configuration, navigation, not-found handling, safe errors,
   route metadata, and regression checks.
3. Neutral global components: theme tokens, accessible controls, layout, and customization guides.
4. Request states: loading, refreshing, empty, error, success, and uncertain outcomes;
   development-only interactive verification and regression tests.
5. SDK handoff: document exact integration contracts and prerequisites. Do not install or connect
   the SDK, create fake production inventory, or submit inquiries/appraisals in this run.

## Later v1 milestones

Live inventory and vehicle details; dealership profiles; inquiries; appraisals and photo recovery;
production domain onboarding; metadata and sitemap from real inventory; final release validation.
