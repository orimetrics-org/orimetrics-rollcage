# Rollcage development agreement

Read PRODUCT.md, src/README.md, and docs/implementation.md before changing architecture or scope.
The website and documentation are English-only. Follow the approved roadmap and its stop condition.

For each implementation step:

1. State its scope and acceptance criteria before editing.
2. Implement one coherent change; update its documentation.
3. Run `bun run fmt`, `bun run check:ci`, and behavior checks appropriate to the change.
   Recheck affected existing behavior. Inspect desktop and mobile renders for interface changes.
4. Review the diff for unrelated edits, secrets, regressions, and accidental sample data.
5. Commit with a concise verb-led message, then push to `main` when the session authorizes it.
   Never force push or bypass a failing check. Verify the local results before starting the next step.
6. Update docs/implementation.md in the same commit with scope, validation, and remaining work.

Keep check commands read-only; use `bun run fmt` explicitly. Run the dependency audit and Vercel adapter build locally before release.
Use Bun 1.4.4 and the lockfile. Browser tests use installed Chromium; install it with
`bunx playwright install chromium` on a new machine.

Use small feature owners and explicit integration surfaces. Avoid broad barrels, duplicate SDK
models, component kits, speculative services, global stores, and persistent remote-data caching.
React components use a leading `import React from "react"`, named props interfaces,
`React.FC<Props>` with destructured props, and a default export. Use React namespace hooks.
Use aliases, strict types, arrow functions, braces, and colocated CSS Modules. Framework-required
named exports such as loader, meta, headers, and ErrorBoundary remain in route modules.

For styling requests, prefer theme tokens and component styles. Preserve accessibility, routing,
request states, privacy consent, idempotency, and SDK behavior. Do not claim a live integration
or a successful submission when only a preview or fixture was tested.
