# Move the Autaris public site to Rollcage

Rollcage now follows the Autaris public homepage structure: a dark navigation bar, full-width
photographic hero with search, quick searches, inventory collections, brand browsing, selling
steps, buying guidance, and FAQ. The template remains brand-neutral and English-only.

This is a layout foundation, not a completed client migration. SDK integration, real inventory,
contact information, submissions, production indexing, and domain cutover remain pending.
The existing Autaris application stays unchanged.

## Review the layout now

Run `bun run dev`, open `/dev/showroom`, and choose **Autaris colors**. The charcoal, cream, and
orange palette applies to the same components used by the default template. A darker orange
supports readable text and selected controls on light surfaces; bright orange uses charcoal text
on actions within dark surfaces. The palette resets when leaving the preview.

The preview contains three used sample vehicles, one new sample vehicle, fictional brands,
URL-based search and category/brand filters, and local vehicle details. All of these are explicitly
illustrative. No sample listings or prices enter the production router. The public search currently
navigates to the honest inventory-unavailable page and preserves the query for future integration.

## Apply the client identity in its own repository

1. Create the Autaris client repository from Rollcage using GitHub's **Use this template**.
2. Update `src/app/config/site.ts` with the actual business name, approved copy, and hero photograph.
   Supply a logo readable on dark navigation and a footer lockup via `logoSrc` and `footerLogoSrc`.
3. Copy the token values from the `data-showroom-theme="autaris"` block in
   `src/app/development/showroom.module.css` into the matching roles in `src/theme/tokens.css`.
   Do not import the development preview into the public application.
4. If retaining the PoC typography, self-host its licensed Sora and Barlow Condensed fonts and
   update the body/heading tokens. Preserve the font licenses. This template currently uses Manrope.
5. Confirm the client language before replacing the English copy. The existing Autaris PoC is
   Spanish; translation is a separate client-content decision, not part of this layout change.
6. Run the complete checks and review home, unavailable pages, controls, request states, and
   narrow/mobile layouts with the final logos, fonts, and copy.

## Map the PoC capabilities before cutover

The source reference is the existing `autaris-motors-frontend` PoC. This is an inventory of its
public behavior, not a promise that Rollcage already implements it.

| PoC surface                                               | Rollcage destination / remaining work                                                                                                                                                                                                   |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` with featured used vehicles, new vehicles, and brands | Home exposes collection and additional-collection slots. Populate them with SDK data and preserve loading, unavailable, and successful-empty distinctions.                                                                              |
| `/catalog` and its query filters                          | Implement `/vehicles` with SDK-supported filters. Add a deliberate `/catalog` compatibility redirect and translate its parameters; the PoC uses `title`, while Rollcage search currently uses `q`. Do not discard saved links silently. |
| `/vehicles/:slug` and old ObjectID links                  | Keep canonical slugs where possible. Establish a verified mapping for old IDs and changed slugs. Preserve unavailable, sold, missing, and outage distinctions.                                                                          |
| `/q/vehicles/:id/:token`                                  | Preserve token validation/revocation semantics or a compatible resolver. A static redirect cannot replace validation of a revocable QR.                                                                                                 |
| Vehicle gallery and contact actions                       | Connect real photos, dealership contacts, inquiry submission, consent, duplicate prevention, and recovery using the SDK contract.                                                                                                       |
| `/sell` with appraisal photos                             | Implement details, photos, accepted-request vs. completed-upload states, and upload recovery. Follow the SDK handoff rather than copying PoC backend calls.                                                                             |
| Footer contacts/social links and privacy                  | Use verified business settings and client-approved privacy content. Review optional analytics and saved shopping preferences before enabling persistence.                                                                               |
| Registration, login, and staff screens                    | Decide which public contact actions still require a visitor account. Staff operations belong to the ERP; do not port the PoC admin application into this public template.                                                               |
| Canonicals, sitemap, robots, and domain                   | Keep previews non-indexable. Enable real metadata and sitemap only after current inventory and canonical domain are verified; plan the host/domain cutover and rollback.                                                                |

## Integration and release order

Follow [SDK integration prerequisites](sdk-integration.md) first. Then connect inventory and
vehicle details, dealership contact data, inquiries, and appraisal/photo workflows. Validate
legacy links and privacy behavior against the PoC before staging the Autaris client deployment.
Use a preview deployment for acceptance, then authorize the production domain cutover separately.

Acceptance must cover real records and submissions in the intended environment, failed and
uncertain requests, sold/withdrawn inventory, photo recovery, mobile browsing, direct/legacy URLs,
and production metadata. Template browser tests alone do not establish migration readiness.
