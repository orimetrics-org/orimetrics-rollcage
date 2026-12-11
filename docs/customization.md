# Customize your website

Start with one small change, preview it, then save a working version before asking for another.
The current template stops before live SDK integration; the vehicle pages are intentionally unavailable.

## Change the name and words

Open `src/app/config/site.ts`. Change the business name, description, and home text.
Set `logoSrc` to a file in `public/` (for example `/images/your-logo.svg`); `footerLogoSrc` can use
a version made for the dark footer. Both navigation and footer now use dark surfaces. A missing logo falls back to the business name and initials.
Set `home.heroImage` and `home.heroImageAlt` to your own landscape photograph and description.
The supplied photograph is illustrative and does not represent inventory. Keep your actual
business information accurate. Website configuration is public: never add passwords or private keys.

## Change the visual style

Open `src/theme/tokens.css`. The first group controls the brand: button colors, fonts, and corners.
The remaining groups control readable text, surfaces, spacing, and content width. Prefer changing
these values over editing every component. Keep accent text readable against both button colors.

Component-specific layout lives beside the component in a `.module.css` file. The global baseline
lives in `src/theme/global.css`. The shell lives in `src/app/layout/SiteLayout/`.
The template self-hosts one compact Manrope variable font, with system fallbacks and no font service
requests. To use your brand font, add its licensed WOFF2 file, update the font-face in global.css,
and set `--font-body` / `--font-heading`. Keep its license and a fallback.

Change `--color-accent`, `--color-accent-hover`, and `--color-on-accent` for buttons and selection.
Change `--color-inverse`, `--color-on-inverse`, `--color-inverse-muted`, and `--color-inverse-border`
for the header, hero overlay, selling panel, and footer. Keep readable contrast across all of them. Borders, spacing,
and corner radii use shared tokens, so rebranding does not require rebuilding each section.
Use `--color-highlight`, `--color-highlight-hover`, and `--color-on-highlight` for primary actions
on dark surfaces. These roles keep those actions readable independently of the main accent.

Run `bun run dev` and open `/dev/showroom` to review the full design with sample vehicle cards,
search, category/brand filters, new/used collections, details, and Forest/Midnight blue/Autaris palettes. The preview is clearly labelled,
sends nothing, and is excluded from production. Its palette selector is a local design aid; it does
not add a customer-facing setting. Sample content lives only in `src/app/development/showroom.tsx`.

Open `/dev/components` after the printed local address. This local-only page
shows buttons, labels, validation, disabled controls, and two example themes. Its sample form does
not send information or save it. The preview route is excluded from production builds.
Use `/dev/states` to check feedback colors and messages after a style change. Read [DESIGN.md](../DESIGN.md)
for the current visual conventions; the blue/serif preview is an example, not the production brand.

The homepage uses the Autaris browsing order: full-width photo/search, quick searches, inventory,
selling steps, buying guidance, and FAQ. Its content width stays aligned with the header/footer.
`Home` accepts collection, quick-search, and additional-collection content from app composition;
keep any future SDK requests in route loaders. Public search uses a native GET form and stays
usable without JavaScript, but inventory remains unavailable until integration.

For the client-specific handoff, see [Autaris migration](autaris-migration.md).

## Ask an LLM for a change

Give the agent this repository, your brand requirements, and one specific change. Ask it to read
`AGENTS.md`, `PRODUCT.md`, and `src/README.md` first. Examples:

> Rebrand the site using our supplied name, logo, hero photo, and colors. Update site configuration
> and semantic theme tokens, including the dark footer. Keep sample listings confined to the local
> showroom. Check the home, showroom, unavailable pages, and existing request states on desktop and
> mobile, then run the project checks.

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
