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
