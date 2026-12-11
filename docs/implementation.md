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

Remote verification: the first main-branch GitHub Actions run passed, including a frozen install,
Node 24, Chromium, the dependency audit, and the Vercel adapter build.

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

## Following steps

2. Application foundations: site configuration, navigation, not-found handling, safe errors,
   route metadata, and regression checks.
3. Neutral global components: theme tokens, accessible controls, layout, and customization guides.
4. Request states: loading, refreshing, empty, error, success, and uncertain outcomes;
   development-only interactive verification and regression tests.
5. SDK handoff: document exact integration contracts and prerequisites. Do not install or connect
   the SDK, create fake production inventory, or submit inquiries/appraisals in this run.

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

## Later v1 milestones

Live inventory and vehicle details; dealership profiles; inquiries; appraisals and photo recovery;
production domain onboarding; metadata and sitemap from real inventory; final release validation.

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
