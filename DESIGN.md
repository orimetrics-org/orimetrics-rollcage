---
name: Orimetrics Rollcage
description: A brand-neutral dealership template with an Autaris-inspired photographic hero and familiar browsing controls.
colors:
  accent: "#244585"
  accent-hover: "#193365"
  on-accent: "#ffffff"
  background: "#fdfdfb"
  surface: "#f2f3ef"
  text: "#202622"
  muted: "#60675f"
  border: "#dce0d8"
  control-border: "#858585"
  focus: "#244585"
  inverse: "#142138"
  on-inverse: "#f8faf6"
  inverse-muted: "#c4cede"
  inverse-border: "#495770"
  highlight: "#d4e1f7"
  highlight-hover: "#e4ecfb"
  on-highlight: "#142138"
  error: "#962b25"
  error-surface: "#fff2f0"
  success: "#245e3b"
  success-surface: "#edf7f0"
  warning: "#744800"
  warning-surface: "#fff6e5"
typography:
  display:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(3rem, 6vw, 5.625rem)
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: -0.045em
  display-mobile:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.5rem, 13.2vw, 4.25rem)
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: -0.045em
  headline:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2rem, 1.3rem + 2vw, 3.5rem)
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: -0.025em
  headline-unavailable:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2rem, 4vw, 3.25rem)
    fontWeight: 550
    lineHeight: 1.18
    letterSpacing: -0.025em
  headline-detail:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.5rem, 4.1vw, 3.75rem)
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: -0.045em
  title:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(1.75rem, 1.35rem + 1vw, 2.5rem)
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  title-callout:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.5rem, 4.1vw, 3.75rem)
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: -0.045em
  title-card:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(1.375rem, 6.4cqi, 1.75rem)
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: -0.035em
  title-discovery:
    fontSize: clamp(1.25rem, 2vw, 1.625rem)
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: -0.035em
  body:
    fontFamily: '"Manrope", system-ui, sans-serif'
    lineHeight: 1.6
  introduction:
    fontSize: clamp(1rem, 1.3vw, 1.1875rem)
    lineHeight: 1.6
  description:
    fontSize: 1.125rem
    lineHeight: 1.6
  section-description:
    fontSize: 0.9375rem
    lineHeight: 1.6
  label:
    fontWeight: 600
  navigation:
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.6
  supporting:
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.6
  caption:
    fontSize: 0.75rem
    lineHeight: 1.6
  compact-label:
    fontSize: 0.8125rem
    lineHeight: 1.6
  badge:
    fontSize: 0.6875rem
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: 0.04em
  price:
    fontSize: clamp(1.375rem, 6.25cqi, 1.75rem)
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.035em
  detail-price:
    fontSize: clamp(1.75rem, 2.4vw, 2.25rem)
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: -0.03em
  brand:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: 1.05rem
    fontWeight: 750
    letterSpacing: -0.025em
  footer-brand:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(1.375rem, 2vw, 1.75rem)
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: -0.04em
  footer-link:
    fontSize: clamp(1.25rem, 1.75vw, 1.5rem)
    fontWeight: 550
    lineHeight: 1.6
    letterSpacing: -0.03em
rounded:
  control: 0.375rem
  finder: 0.625rem
  surface: 1rem
  loading-bar: 0.25rem
spacing:
  "1": 0.25rem
  "2": 0.5rem
  "3": 0.75rem
  "4": 1rem
  "6": 1.5rem
  "8": 2rem
  "12": 3rem
  "16": 4rem
  "24": 6rem
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: 0.8rem 1.25rem
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-inverse:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.on-highlight}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: 0.8rem 1.25rem
  button-inverse-hover:
    backgroundColor: "{colors.highlight-hover}"
  button-secondary:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: 0.8rem 1.25rem
  button-secondary-hover:
    backgroundColor: "{colors.surface}"
  text-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: 0.625rem 0.75rem
  hero-search-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.finder}"
    padding: 0 0.5rem 0 1rem
  checkbox:
    size: 1.125rem
  nav-link:
    textColor: "{colors.inverse-muted}"
    typography: "{typography.navigation}"
    height: 3rem
  notice-info:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
    padding: 1rem 1.5rem
  notice-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success}"
    rounded: "{rounded.surface}"
    padding: 1rem 1.5rem
  notice-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.warning}"
    rounded: "{rounded.surface}"
    padding: 1rem 1.5rem
  notice-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
    rounded: "{rounded.surface}"
    padding: 1rem 1.5rem
  empty-state:
    padding: 2rem 0
  loading-indicator:
    backgroundColor: "{colors.border}"
    height: 1rem
    rounded: "{rounded.loading-bar}"
  nav-link-current:
    textColor: "{colors.on-inverse}"
  filter-chip:
    textColor: "{colors.on-inverse}"
    typography: "{typography.navigation}"
    rounded: "{rounded.finder}"
    padding: 0.5rem
  filter-chip-selected:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.on-highlight}"
  vehicle-card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
  vehicle-card-body:
    padding: clamp(1rem, 6cqi, 1.5rem)
  vehicle-badge:
    backgroundColor: "{colors.inverse}"
    textColor: "{colors.on-inverse}"
    typography: "{typography.badge}"
    rounded: "{rounded.control}"
    padding: 0.4rem 0.75rem
  inventory-unavailable:
    textColor: "{colors.inverse}"
    rounded: "{rounded.surface}"
    padding: clamp(1.5rem, 4vw, 4rem)
  inverse-callout:
    textColor: "{colors.on-inverse}"
    rounded: "{rounded.surface}"
---

# Design System: Orimetrics Rollcage

## Overview

**Creative North Star: "Brand neutral, lightweight, and easy to customize"**

The template gives a dealership an Autaris-inspired, image-led starting point. A full-width
photographic hero, two weights of Manrope, a dark header, and clear search controls establish
the browsing hierarchy. Warm white content regions use a compact section rhythm, fine rules,
and familiar controls. Midnight Blue is the starting palette for each client.

Keep default brand values in `src/theme/brand.css`, component rules in their colocated CSS
Modules, and local name and logo overrides, copy and hero imagery in `src/app/config/site.ts`.
The public home uses published listings when connected. Without an organization, a short
notice explains that search is unavailable. Sample vehicles, prices, and fictional brands
belong only in the local showroom.

**Key Characteristics:**

- Warm white and navy surfaces, with highlight actions on dark regions and independent feedback colors.
- Self-hosted Manrope, a two-tone headline, fluid headings, and compact supporting information.
- A full-width photograph, a search field alongside quick searches, inventory, and a short selling section.
- Native GET search, a collapsible mobile navigation, visible focus, and honest status feedback.

## Colors

The values above describe Midnight Blue. With public branding enabled, `src/theme/branding.ts`
derives a dark surface from the primary color and action and highlight tones from the accent.
It adjusts lightness for contrast, retaining published colors that already fit their role.
Components continue to use semantic tokens. Feedback colors stay independent of the palette.

### Primary

Midnight Blue `accent` and deeper `accent-hover` distinguish primary actions. `on-accent` supplies
their text. The accent also colors the inset search button, text selection, native checkboxes,
and caret. `focus` resolves to the accent in the default theme.

### Secondary

`highlight` and `highlight-hover` pair with `on-highlight` for Explore vehicles and the selling
action. The hero and appraisal headings use `highlight` after the first line. The selected
showroom category also uses this color.

### Neutral

Warm white `background` holds the page, cards, and fields. Pale green-grey `surface` distinguishes
neutral notices and disabled fields. Card edges and price dividers use `--color-card-edge`.
Empty collections and missing photos use `--color-card-surface`. These two roles blend brand
colors with the page background. Use `text` for main copy and `muted` for descriptions and hints.
`border` separates regions and the stronger `control-border` outlines interactive fields.

Deep `inverse` anchors the header, photographic hero, selling section, and footer. Pair it with
`on-inverse` for prominent copy, `inverse-muted` for supporting copy, and `inverse-border` for
internal dividers. These surfaces use the light foreground as their focus outline.

Error, success, and warning each retain their existing readable text and pale-surface pair.
These are semantic feedback roles, not secondary brand accents. Pair color with an explanation.

**The Semantic Tokens Rule.** Customize brand roles in `src/theme/brand.css`; keep action,
hover, text, and focus contrast readable together.

All previews use the same brand file as the public site. Shared layout, motion, and feedback
values live in `src/theme/tokens.css`. Sidecar tonal ramps are generated panel swatches, not additional application tokens.

## Typography

**Display and Body Font:** self-hosted Manrope, with system-ui and sans-serif fallbacks.
The local variable font supports weights (200–800), uses `font-display: swap`, and serves Latin
text. Native controls inherit the body font. Body size follows the browser default.

- **Display:** preserve the configured case and line breaks in a single `h1`. The first line
  uses weight 650 and `on-inverse`. Subsequent lines use weight 400 and `highlight`.
  Both desktop and mobile use tight tracking, balanced wrapping, and a 1.06 line height.
- **Headline:** ordinary page headings retain the general fluid `h1` role. Unavailable pages
  use the lighter `headline-unavailable` role. Vehicle details use `headline-detail`.
- **Title:** section headings use the fluid `title` role. The inverse callout uses `title-callout`.
  Vehicle titles scale with the card width. Brand and type links use `title-discovery`.
- **Body and description:** paragraphs retain a maximum width of (65ch). The hero introduction
  scales from 1rem to 1.1875rem and balances lines on smaller screens. Page descriptions
  use `description`. Collection support text uses `section-description`.
- **Labels and support:** header navigation, the hero field label, and quick search labels use
  semibold text. Footer navigation uses `footer-link`. Hints and errors use `supporting`.
- **Captions and compact labels:** `caption` covers media captions. `compact-label` covers
  the availability notice, mobile quick searches and footer copyright.
  `badge` is reserved for the small vehicle media label.
- **Prices:** card and detail prices use `price` and `detail-price` with tabular numerals.
- **Brand:** compact public logos sit on a lightly tinted tile beside the business name.
  Wide wordmarks stand alone. The fallback pairs the name with uppercase initials, outlined
  in the header and filled in the footer.

Headings balance lines, including the deliberately line-broken hero. Headings and paragraphs wrap
long content. Keep interface copy English-only.

## Layout

The header and footer contents, home content, and ordinary pages share a centered maximum
width of (80rem), with side gutters of `clamp(1rem, 4vw, 2rem)`. The flex-column shell fills at
least (100svh); main content grows to keep the footer below short pages. Ordinary pages retain
`clamp(2rem, 5vw, 4rem)` main padding. Home, the development showroom, connected inventory,
vehicle details, selling and dealership pages use a full-width main with the shared container
inside each region. In production,
`/dev/showroom` remains a contained 404 page. The desktop header is at least (5rem) high; the
mobile header is at least (4.75rem).

The hero places the headline, introduction, and two actions on the left. Choose a wide photo
with the vehicle on the right. At (47rem) and below, the photo sits between the centered copy
and the actions so the vehicle remains visible. Check both crops when replacing the image.

A thin rule separates the photograph from the search field and quick searches. At (64rem)
and below, quick searches move under the field. The gap between homepage sections and
before the footer is 4rem, shrinking to 3rem at 47rem and below.

Vehicle details stack at 58rem. At 56rem, the header uses a menu toggle and the brand and
type groups stack. The footer columns stack at 47rem.

The public site and local showroom share a collection grid. It uses three columns, two at
60rem and below, and one at 40rem and below. A single result spans the row. Two results split
the row equally until the grid stacks. The showroom adds a separate new-vehicle collection
below the three featured samples. Filtering shows matching samples together.

## Elevation & Depth

Vehicle cards have a fine edge and a soft shadow tinted with the inverse color. Hover or keyboard
focus deepens the shadow, scales the photo to 1.045, and turns the diagonal arrow to point right.
The image transition takes three times the base duration. Other transitions use the base duration.
All respect reduced motion.

The hero fades into `--color-hero-shade`, derived from the inverse color. The wide layout darkens
the left of the photograph behind the text. The mobile image fades at its top and bottom edges.

## Shapes

The `control` radius shapes buttons, fields, the brand mark, and media labels. Search containers
and quick searches add `space-1` to the control radius. The softer `surface` radius shapes vehicle
cards, detail photographs, the appraisal panel, notices, and inventory feedback.
The full-width hero has square edges. Static loading bars use `loading-bar`.

Fields, secondary buttons, and section dividers use 1px borders. Textareas resize vertically.
Selects and checkboxes retain native affordances. Shared icons are inline stroked SVG, normally
(20px) with a (1.6) stroke, and inherit their foreground color.

## Components

### Buttons

Primary and secondary buttons share a minimum height of (3rem), centered text, an optional icon,
and the frontmatter padding. Primary buttons change to the hover accent; secondary buttons use
a control border and a pale hover fill. Disabled buttons use opacity (0.55). Pending buttons are
disabled, set `aria-busy`, replace their label, and show a progress cursor. Use buttons for actions
and `ButtonLink` for navigation. Compact text links retain a minimum height of (2.75rem).
Explore vehicles and the selling section action use the highlight palette. The hero search
button uses the primary accent on the light field background.

### Chips

The showroom uses a labelled fieldset for its four category buttons. They share the quick
links’ tinted fill and light outline. Selection uses `highlight` and `on-highlight` with
`aria-pressed`. The buttons form two rows on narrow phones.
The vehicle media badge is a separate, smaller rectangular label and is not an interactive chip.

### Vehicle cards

Each card is one link named for the vehicle and described by its price. An optional dark badge
sits over the photo. A missing or failed photo shows a crossed-out camera and “Photo unavailable”.
The optional uppercase subtitle precedes the title. Show up to three specifications, prioritizing
year, mileage, transmission, and fuel in that order. Keep labels accessible beside the icons.
Show the full label whenever a specification lacks an icon.

A divider separates the price and arrow from the specifications. The card width determines
the layout, including the size of the title, price, and padding.

- At 20rem and below, specification icons and gaps shrink to leave room for longer values.
- Below 42rem, a 1.6:1 photo sits above the details.
- From 42rem, the photo and details sit side by side. The photo starts at 1.85:1 and fills
  the card height as text wraps.
- From 60rem, the circular arrow expands to include “View vehicle”. It remains part of the link.

### Vehicle detail

The full-width inverse surface extends the header behind a gallery and a summary. Place
a 3:2 cover photo on the left, with the listing status at the top left, expand action
at the top right and navigation centered near the bottom. Thumbnail links use a light
outline for the current photo and scroll horizontally when more than five are available.
Use a labelled fallback when a photo fails. The expanded view fits the entire photograph.
Keep the close button, arrow keys, swipe controls and Escape available.

Place the listing date opposite the back link in muted text. In the dealership card,
pair a light WhatsApp action with the solid inquiry button when both are available.
Use the site's accent for the WhatsApp icon and a diagonal arrow for the external link.

On the right, set the vehicle name in the heading font and the price in the highlight color.
Fine rules separate the key specifications from the price and primary action. Below 45rem,
titles scale between 2.125rem and 2.75rem. The lower section returns to the page background
for the overview, additional specifications and dealership contacts. Only the local showroom
uses generated gallery views.

### Related vehicles

Place both collections after the vehicle and any open inquiry. Use the light card
surface for Similar vehicles, with a vehicle type or brand above the heading. Give
More from this dealership the page background and a location label. Its cards show
condition and type in place of the repeated location. Keep prices and status visible.

Show up to three cards across. Let one match fill the row. On smaller screens, leave
part of the next card visible and support touch scrolling with snap points. Show
previous and next buttons only when cards extend beyond the row. Keep the links to
the filtered inventory accessible without JavaScript.

### Vehicle inquiries

The dealership card opens the inquiry below the details and keeps the direct contact links
available. On wide screens, a sticky inverse card pairs the cover photo, availability, name
and asking price with a link back to the dealer. At 56rem and below, the listing becomes
a compact header above the form. Omit the photo when the listing has none.

Group the editable questions and message count above the contact fields. The questions
use checkmarks for selected items and stack the icon over the label in narrow forms.
Use the same responsive field pairs as the appraisal form. Keep the notice and its
unchecked consent box together on a pale surface. A confirmed inquiry replaces the fields
with a receipt and a link back to the vehicle.

### Connected inventory

Feature the three most recently published vehicles below the hero. Keep availability and price
visible. Below the cards, pair outlined brand links with illustrated vehicle types on
`--color-card-surface`. Each link includes the inventory-wide count as a description.
Show the first three choices per group and use a native disclosure for additional choices.
Either group can occupy the full width when the other is absent.

On `/vehicles`, the collection title and live result count share a row with the search form.
The form spans the available width at 64rem and below. Search accepts up to 200 characters
and keeps the selected condition, brand and vehicle type. All, Used, and New links preserve
other filters and reset the page. Show the Used and New counts beside their labels.
An inverse surface and `aria-current` identify the active condition. Brand and type
selections sit in their own row with individual removal links.
Clear filters returns to the complete collection. Previous and Next keep the filters in the URL.

Before inventory is connected, the homepage and `/vehicles` show a covered car beside the
availability message on `--color-card-surface`. On phones the photo sits below the message.

### Inputs / Fields

Text fields, selects, and textareas share the text-field treatment and a minimum height of
(3rem). Textareas start at (8rem). Keep shared field labels visible and associate hints
and errors with `aria-describedby`. The inventory toolbar names its search field “Search vehicles”.
Invalid fields use the error border. Disabled fields use muted text on the neutral surface.
Checkbox labels provide a full clickable row.

**The Visible Focus Rule.** Keep a visible 2px outline, the skip link, and route-change focus.
Hero and inventory search fields outline their containers on focus. The inset Search button
adds its own contrasting ring when it has keyboard focus.

### Navigation

The configured brand link has a minimum (44px) target. The dark header includes Home,
Vehicles, Sell your car and Dealerships. On desktops, pages with the hero add a magnifier and a
Search vehicles link to `#home-search`. Other pages keep the Explore vehicles action.
Navigation links use muted inverse text with a light underline on hover and on the current
page. At (56rem) and below, the action is hidden. A labelled menu button controls the navigation
with `aria-expanded` and `aria-controls`. The open menu stacks links and marks the current
link with the inverse-border fill.
Escape closes the menu and returns focus to its toggle; choosing a link closes it. The focused
skip link becomes visible, route changes focus main content, and loading navigation is announced
politely.

### Footer

The background blends `inverse` into the hero shade. A dedicated logo or larger monogram
sits above a short sign-off and a decorative coupe profile. The silhouette fades from
`inverse-muted` through `inverse-border` to transparent. The sign-off uses 1.125rem text
on desktop and 1rem when stacked.

Four full-width links sit beside the brand on wide screens and below it on phones.
Separate the links with fine rules and give each a trailing arrow and a light focus outline.
Below the divider, align the copyright with a Back to top link that targets `#site-header`.
All footer links have at least 44px of target height.

### Hero search and quick searches

The hero contains a native GET form inside a named `search` landmark. The search control
combines a magnifier, the `q` field (200 characters maximum), and a visible Search button.
The field has a minimum height of 3.75rem. Without an organization, a muted availability
notice shares the label row or wraps below it. Keep it above the input and associate it with
the field through `aria-describedby`.

Public searches navigate to `/vehicles`. Quick links open all, used, or new vehicles. The
showroom submits to `/dev/showroom#collection` and uses category buttons in place of quick links.
Its detail links preserve URL filters. Return navigation focuses and reveals the originating
card, falling back to the collection heading.
Empty-result reset returns focus to search. Both showroom searches preserve category and brand;
the footer Home link and selling action lead to the public site.
Active category and brand labels with separate clear actions stay beside the results. The local
collection omits its redundant self-link.
Public unavailable search results acknowledge the submitted query and offer an edit action that
restores the text and input focus. Long query text wraps within the existing message width.

### Selling section

The appraisal panel pairs a decorative automotive detail on the left with a two-tone heading,
a short description and a highlighted link to `/sell` on the right. The photo fades into
`--color-hero-shade`. At 47rem and below, the photo sits above the centered text and link.
The first heading line uses weight 650, and the description scales from 1rem to 1.125rem.
Keep instructions and template customization guidance in the repository documentation.

### Dealerships

The directory and profiles share a coastal showroom banner. On phones the image moves
above the title. Cards place city and name beside the logo or initials. Public brand
colors accent the mark. The footer of each card separates the profile link from the
inventory shortcut. A single dealership spans the row. The company contact panel
uses a pale brand tint to distinguish it from the location cards.

Profiles group directions, direct contact links and social accounts above the newest
vehicle cards. Omit unavailable details. A failed inventory request keeps contacts visible.

### Notices and request states

Notices retain a bold title and plain text message. Error notices use `role="alert"`; other tones
use polite live output. Empty states use a section heading, muted description, and optional action
without a card. Initial loading pairs text with three static bars. Refreshing retains existing
content and explains its status; failed refreshes add a warning and an optional retry.

**The Honest Status Rule.** Keep pending, accepted, rejected, and unconfirmed outcomes distinct
in their text; an uncertain submission must not look successful.

Without an organization, public inventory, vehicle detail, selling and dealership routes report unavailability.
The local showroom demonstrates sample browsing, `/dev/components` demonstrates controls and
forms, and `/dev/states` demonstrates request states. These development routes are excluded from
production. The design records do not imply a working SDK connection.

## Do's and Don'ts

### Do:

- Do use semantic theme tokens and the existing shared components before adding visual variants.
- Do customize the name, logos, copy, images, and coordinated color roles through their existing configuration points.
- Do preserve readable contrast, native control behavior, visible focus, and text explanations.
- Do check long content and narrow viewports when changing typography, spacing, or brand tokens.
- Do keep illustrative imagery and local sample vehicles clearly distinguished from available inventory.

### Don't:

- Don't add preview-only themes or hard-code brand colors in components.
- Don't add invented stock, prices, testimonials, contact details, or business claims to public pages.
- Don't turn preview outcomes or an unconfirmed request into a claim of a successful live operation.
