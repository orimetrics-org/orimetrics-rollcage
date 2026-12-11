# Customize your website

Start with one small change, preview it, then save a working version before asking for another.
The current template stops before live SDK integration; the vehicle pages are intentionally unavailable.

## Change the name and words

Open `src/app/config/site.ts`. Change the business name, description, and home text. Keep your actual
business information accurate. Website configuration is public: never add passwords or private keys.

## Change the visual style

Open `src/theme/tokens.css`. The first group controls the brand: button colors, fonts, and corners.
The remaining groups control readable text, surfaces, spacing, and content width. Prefer changing
these values over editing every component. Keep accent text readable against both button colors.

Component-specific layout lives beside the component in a `.module.css` file. The global baseline
lives in `src/theme/global.css`. The shell lives in `src/app/layout/SiteLayout/`.
System fonts keep the starting template small and avoid external font requests. Add licensed,
self-hosted fonts if your brand needs them, and retain a fallback.

Run `bun run dev` and open `/dev/components` after the printed local address. This local-only page
shows buttons, labels, validation, disabled controls, and two example themes. Its sample form does
not send information or save it. The preview route is excluded from production builds.
Use `/dev/states` to check feedback colors and messages after a style change. Read [DESIGN.md](../DESIGN.md)
for the current visual conventions; the blue/serif preview is an example, not the production brand.

## Ask an LLM for a change

Give the agent this repository, your brand requirements, and one specific change. Ask it to read
`AGENTS.md`, `PRODUCT.md`, and `src/README.md` first. Examples:

> Change our primary button color to our brand blue, #1947b3, with white text. Update the theme
> tokens, keep readable hover and keyboard-focus states, and check the home page and component
> preview on desktop and mobile. Preserve routing, configuration, and all form behavior.

> Change the business name to the name I provide and replace the home description with my text.
> Keep the change in site configuration. Do not invent inventory, reviews, or business claims.

> Make the layout more compact using the spacing tokens. Preserve touch targets, readable labels,
> error messages, and keyboard access. Show me before/after previews and run the project checks.

> Add a new public page following the existing app/features/shared ownership. Give it a route and
> useful metadata, then test direct links, browser navigation, mobile layout, and not-found behavior.

## Verify and undo

Ask the agent to run `bun run fmt` and `bun run check:ci`. Review the visible result as well as the
test output. Automated accessibility checks help, but do not replace keyboard and visual review.
Pending buttons must stay disabled; required fields and associated errors must remain clear.

Save each working change in a separate Git commit. To undo a published change, ask your agent to
revert that commit, run the checks again, and push the revert. Avoid rewriting shared Git history.

When SDK integration is added, style-only changes must preserve API calls, cancellation, privacy
consent, idempotency keys, upload recovery, and the distinction between accepted requests and photos.
