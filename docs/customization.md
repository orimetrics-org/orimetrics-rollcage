# Customize your website

Start with one small change, preview it, then save a working version before asking for another.
The development showroom uses samples. A configured deployment reads published listings through the SDK.

## Change the name and words

Open `src/app/config/site.ts`. Change the values inside `SITE`; you do not need to edit React
components to replace the homepage's editorial content or footer prose. Leave `name` at its default
to use the public business name on connected pages. A custom name controls the header and footer.
Connected search titles use the published organization and vehicle names. See [launch settings](deployment.md#launch-in-search).

| Content                                          | Configuration field                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| Business name and page description               | `name`, `description`                                               |
| Hero headline, introduction, search availability | `home.title`, `home.description`, `home.availability`               |
| Featured vehicles and introduction               | `home.featuredTitle`, `home.collectionDescription`                  |
| General collection heading                       | `home.collectionTitle`                                              |
| Brand and vehicle type headings                  | `home.brandTitle`, `home.typeTitle`                                 |
| Selling section                                  | `home.sellTitle`, `home.sellDescription`, `home.sellImage`          |
| Dealership directory and profile photograph      | `dealerships.title`, `dealerships.description`, `dealerships.image` |
| Footer introduction and closing line             | `footer.description`, `footer.closingLine`                          |

Keep the existing object structure and edit the quoted text.
Use plain text, not HTML. Type checking catches missing fields, but cannot verify business claims.

`home.availability` appears beside the search label or below it on narrow screens and is also announced as the input's
accessible description. Keep it explicit that search is unavailable until real inventory is connected.
The showroom and connected homepage omit this notice.

Functional labels such as Search, Reset filters, navigation links, and unavailable/error states stay
with the components or routes that own their behavior. They are not dealership marketing copy.
Ask your agent for a tested functional change if those need to change; editing copy never enables
inventory, reservations, appraisals, or submissions.

## Public branding

With an organization slug configured, the site automatically uses the public company logo
and colors from Orimetrics. A company with one active dealership can use that location's
logo or colors to fill missing company settings. With multiple locations, the homepage,
general inventory, directory and unselected appraisal page use the company identity.

Opening a dealership, filtering inventory to one location, viewing an available or reserved
vehicle, or selecting an appraisal location applies that dealership's branding. Missing
settings inherit from the company. Clearing the location restores the company identity.
The business name stays consistent across locations.

The header and footer pair a compact logo with the business name. Wide wordmarks stand
alone once loaded. If the image fails, visitors see initials and the business name.
To use your own wordmark, set `SITE.logoSrc` to a path in `public/` such as
`/images/your-logo.svg`. Set `SITE.footerLogoSrc` for a separate footer version.
Local wordmarks sit directly on dark backgrounds. Leave both settings at `null` to
follow the published logo. Set `SITE.faviconSrc` to a square icon in `public/` for browser tabs.
By default the tab uses the header logo, then the published logo or the Midnight Blue car icon.

On verified, indexed pages, link previews use the page title, company name and canonical URL.
Each vehicle uses its published cover photo. Without a usable vehicle photo, the preview omits
the image. Check the homepage and other page banners before turning on indexing.

The primary color sets the dark surfaces. The accent supplies highlights, actions and
focus outlines. The site adjusts shades to keep text legible and can build the palette
from either color alone. Without usable colors it keeps Midnight Blue. Set
`SITE.usePublicColors` to `false` to keep the [local theme](#change-the-visual-style)
while still using public logos. Check transparent logos, hero text and buttons on a phone
and computer after publishing changes.

## Dealerships

Set the directory heading, introduction and shared banner in `SITE.dealerships`. Use a
wide photograph with the main subject on the right. The starter showroom is an illustration.
Replace it with approved photography and check the desktop and phone crops.

Orimetrics supplies the public company and dealership names, cities, addresses, contact
options, social accounts, colors and logos. Review each location under **Public presence**,
including inherited company details. Check that the published address opens the right
destination in Google Maps. Each directory card uses its own logo or initials and color strip.

## Footer

The footer follows the header logo unless you supply a dedicated `footerLogoSrc` for its
216 × 48px space. Use a short sign-off for `footer.description`. The copyright line includes the
business name automatically. Set `footer.closingLine` to any additional wording. Leave either
text field empty to omit it.

The decorative [coupe outline](../src/app/layout/SiteFooter/coupe.svg) takes its colors from the
theme. To change the silhouette, replace the SVG with a transparent design in the same 700 × 136
view box. To omit it, remove the `.identity::after` rules in the
[footer styles](../src/app/layout/SiteFooter/SiteFooter.module.css). Check the logo and long
names on a phone as well as a wide screen.

## Replace the hero

In `src/app/config/site.ts`, set `home.heroImage` to your photograph and `home.heroImageAlt`
to a short description. A wide 2:1 composition works well. Keep the vehicle in the right half,
with space above the roof and below the wheels. The desktop headline occupies the left side.
On phones, the image crops from the right and sits between the headline and the actions.
Check both layouts after each photo change.

Use a short headline in `home.title`. Insert `\n` for a deliberate line break. The first line
uses the heavier weight and subsequent lines use the highlight color. Keep `home.description`
to a single sentence. The `--color-hero-shade` variable in `src/theme/brand.css` controls the
backdrop and derives from the brand’s dark surface. Check that both headline colors remain
legible against the photo.

The supplied photograph is illustrative and does not represent inventory. Keep your actual
business information accurate. Website configuration is public: never add passwords or private keys.

## Appraisal section

The final homepage panel uses `home.sellImage` in `src/app/config/site.ts`. Choose a decorative
2:1 photograph with the focal point just left of center. The photo fades into the dark
background on the right and stacks above the text on phones. Keep the image free of text.
Set `home.sellTitle` to a short headline and `home.sellDescription` to one sentence. The
**Sell your car** link opens `/sell`. The section shares its colors and typography with the hero.

## Change the visual style

Start in [brand.css](../src/theme/brand.css). Midnight Blue is the default theme.
To replace it, keep the variable names and change their values. The public site and local previews
load this file automatically. No component edits or theme registration are needed.

Keep layout sizes, spacing, motion, and feedback colors in [tokens.css](../src/theme/tokens.css).
For a client who wants a different layout density, adjust those shared sizes separately.

Component-specific layout lives beside the component in a `.module.css` file. The global baseline
lives in `src/theme/global.css`. The shell lives in `src/app/layout/SiteLayout/`.
The template self-hosts one compact Manrope variable font, with system fallbacks and no font service
requests. To use your brand font, add its licensed WOFF2 file, update the font-face in brand.css,
and set `--font-body` / `--font-heading`. Keep its license and a fallback.

Change `--color-accent`, `--color-accent-hover`, and `--color-on-accent` for buttons and selection.
Change `--color-inverse`, `--color-on-inverse`, `--color-inverse-muted`, and `--color-inverse-border`
for the header, hero overlay, selling panel, and footer. Keep readable contrast across all of them. Borders, spacing,
and corner radii use shared tokens, so rebranding does not require rebuilding each section.
Use `--color-highlight`, `--color-highlight-hover`, and `--color-on-highlight` for primary actions
on dark surfaces. These roles keep those actions readable independently of the main accent.

## Vehicle cards and collections

Featured vehicles are the three most recently published listings, including any marked
reserved. Keep the introduction consistent with that order. The collection link uses the
full inventory count. The brand and vehicle type groups show the names and counts published
by Orimetrics. Groups without options are omitted. The first three links in each group are
visible immediately. A disclosure opens the rest, even without JavaScript.

The [discovery styles](../src/features/home/Discovery/Discovery.module.css) and
[vehicle illustrations](../src/features/home/Discovery/TypeIllustration.tsx) use the brand
palette. A type without a matching side profile uses a generic front view. The illustrations
are navigation aids. Each listing uses its own published photos.

The homepage, inventory and showroom use the same [collection grid](../src/features/inventory/Collection.module.css)
and [card styles](../src/features/inventory/VehicleCard/VehicleCard.module.css). In `brand.css`,
`--color-card-edge` sets the card outline and price divider. `--color-card-surface` sets the
background for empty collections, missing photos and the [covered car](assets.md#covered-car).
Both colors follow the main palette by default.

Listings use each vehicle’s cover photo or first available photo. Check the crop on a phone
and a wide screen with a single result. To change which specifications appear first, edit
[cardSpecifications.ts](../src/app/config/cardSpecifications.ts). Keep the labels with their
icons and verify zero mileage, long titles and missing values with the client’s font.

## Vehicle details

The public vehicle page and showroom share [detail styles](../src/features/inventory/VehicleDetails.module.css)
and [gallery styles](../src/features/inventory/VehicleGallery/VehicleGallery.module.css).
The backdrop, prices, buttons and selected thumbnail use the inverse and highlight colors
in `brand.css`. Test the cover photo, labels and focus rings with the client’s palette.
The main image crops to 3:2. The expanded gallery shows the complete image.

Check the gallery and a missing-photo listing on a phone. Review the dealership contact area
with a long address and the inquiry form open. The [showroom images](assets.md#showroom-galleries)
belong only to local samples. Published listings use the dealership’s own photos and alt text.

Configure the WhatsApp number and greeting in the Orimetrics public profile. A plain
greeting works on vehicle, dealership and appraisal pages. A vehicle-specific greeting
can use `{{vehicleTitle}}`, `{{price}}` and `{{vehicleUrl}}`. For example, “Is
{{vehicleTitle}} still available at {{price}}? {{vehicleUrl}}” opens as an editable draft.
Check the number on each branch and verify the listing link on the registered domain.
Pages without a selected vehicle omit the entire vehicle-specific greeting.

The [related vehicle rows](../src/features/inventory/RelatedVehicles/RelatedVehicles.module.css)
reuse inventory cards. Check the type and branch labels, focus outlines and scroll
controls on the client's palette. Open `/dev/showroom?vehicle=sample-suv` in development
to preview both rows without a connected dealership.

The [inquiry panel](../src/features/intake/VehicleInquiry.module.css) uses the same inverse
surface and highlight as the vehicle summary. Adapt the optional questions in
[InquiryMessage](../src/features/intake/InquiryMessage.tsx) to the dealership’s services.
Keep the captions short and write each question as a single line that the visitor can edit.
Check the [inquiry previews](sdk-integration.md#2-vehicle-inquiries) with and without a photo.

## Preview the site

Run `bun run dev` and open `/dev/showroom` to review the full design with sample vehicle cards,
search, brand and type links, featured and new vehicles, and details. The preview is clearly labelled,
sends nothing, and is excluded from production. Detail links retain the search/category/brand
filters, including after reload. Both return links and browser Back restore collection focus; an
empty-result reset returns keyboard focus to search. Clearing a brand preserves other filters;
collection links retain the current browsing context. Both search fields preserve category and brand.
Active category and brand labels stay beside the results, with separate clear actions. Changing
category also preserves the brand and search text.
The footer Home link opens the public homepage. The selling section links to `/sell`.
Without a slug, searches report unavailable inventory, show the submitted text, and offer Edit your
search to restore it. Preserve this honest recovery behavior when changing copy or styling.

Sample content lives only in `src/app/development/showroom.tsx`.

Open `/dev/components` after the printed local address. This local-only page
shows buttons, labels, validation, and disabled controls. Its sample form does
not send information or save it. The preview route is excluded from production builds.
Use `/dev/states` to check feedback colors and messages after a style change. Read [DESIGN.md](../DESIGN.md)
for the current visual conventions.

The homepage moves from the search hero and quick searches to inventory and a selling section. Its content width stays aligned with the header/footer.
`Home` accepts collection, quick-search, and additional-collection content from app composition;
keep SDK requests in route loaders. Public search uses a native GET form and stays
usable without JavaScript, including when inventory is connected.

For the client-specific handoff, see [Autaris migration](autaris-migration.md).

## Ask an LLM for a change

Start with the [branding request](../README.md#copy-this-into-your-coding-assistant). Give the assistant your copy and approved public assets. Keep the organization slug and launch switches in your host settings. For later edits, ask for one change at a time. Try one of these requests.

> Change our primary button color to our brand blue, #1947b3, with white text. Update the theme
> tokens, keep readable hover and keyboard-focus states, and check the home page and component
> preview on desktop and mobile. Preserve routing, configuration, and all form behavior.

> Replace the business name, homepage introduction, selling section, and footer
> with the text I provide. Keep editorial changes in `src/app/config/site.ts`, preserve the typed
> structure and truthful search-availability notice, and leave functional labels and routes intact.
> Check desktop/mobile wrapping and run the project checks. Do not invent business claims.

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

Style-only changes must preserve API calls, cancellation, privacy
consent, idempotency keys, upload recovery, and the distinction between accepted requests and photos.
