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
    fontSize: clamp(2rem, 4vw, 3rem)
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: -0.025em
  title:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(1.75rem, 1.35rem + 1vw, 2.5rem)
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  title-callout:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2rem, 3.2vw, 3rem)
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  title-card:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: 1.125rem
    fontWeight: 650
    lineHeight: 1.15
  title-brand-browse:
    fontSize: clamp(1rem, 2.2vw, 1.5rem)
    fontWeight: 750
    lineHeight: 1.6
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
    lineHeight: 1.6
  price:
    fontSize: 1.375rem
    fontWeight: 650
    lineHeight: 1.6
    letterSpacing: -0.025em
  detail-price:
    fontSize: 2rem
    fontWeight: 650
    lineHeight: 1.6
  brand:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: 1.05rem
    fontWeight: 750
    letterSpacing: -0.025em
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
    padding: 1.5rem
  vehicle-badge:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.badge}"
    rounded: "{rounded.control}"
    padding: 0.35rem 0.65rem
  inventory-unavailable:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
    padding: clamp(1.5rem, 4vw, 3rem)
  inverse-callout:
    backgroundColor: "{colors.inverse}"
    textColor: "{colors.on-inverse}"
    padding: clamp(1.5rem, 4vw, 3rem)
---

# Design System: Orimetrics Rollcage

## Overview

**Creative North Star: "Brand neutral, lightweight, and easy to customize"**

The template gives a dealership an Autaris-inspired, image-led starting point. A full-width
photographic hero, two weights of Manrope, a dark header, and clear search controls establish
the browsing hierarchy. Warm white content regions use a compact section rhythm, fine rules,
and familiar controls. Midnight Blue is the starting palette for each client.

Keep brand values in `src/theme/brand.css`, component rules in their colocated CSS
Modules, and the dealership name, logos, copy, and hero imagery in `src/app/config/site.ts`.
The public home uses published listings when connected. Without an organization, a short
notice explains that search is unavailable. Sample vehicles, prices, and fictional brands
belong only in the local showroom.

**Key Characteristics:**

- Warm white and navy surfaces, with highlight actions on dark regions and independent feedback colors.
- Self-hosted Manrope, a two-tone headline, fluid headings, and compact supporting information.
- A full-width photograph, a search field alongside quick searches, inventory, and a short selling section.
- Native GET search, a collapsible mobile navigation, visible focus, and honest status feedback.

## Colors

### Primary

Midnight Blue `accent` and deeper `accent-hover` distinguish primary actions. `on-accent` supplies
their text. The accent also colors the inset search button, text selection, native checkboxes,
and caret. `focus` resolves to the accent in the default theme.

### Secondary

`highlight` and `highlight-hover` pair with `on-highlight` for Explore vehicles and the selling
action. The second headline line uses `highlight`, as do the selected showroom category and
the top rule on the selling section.

### Neutral

Warm white `background` holds the page, cards, and fields. Pale green-grey `surface` distinguishes
unavailable inventory, image fallbacks, neutral notices, and disabled fields. `text` is the main
ink; `muted` supports descriptions and hints. `border` separates regions; the stronger
`control-border` outlines interactive fields.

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
  use the lighter `headline-unavailable` role; local vehicle details use `headline-detail`.
- **Title:** section headings use the fluid `title` role. The inverse callout uses its larger
  `title-callout` role; vehicle cards and inventory feedback use `title-card`.
  The fictional-brand links use the fluid
  `title-brand-browse` role.
- **Body and description:** paragraphs retain a maximum width of (65ch). The hero introduction
  scales from 1rem to 1.1875rem and balances lines on smaller screens. Page descriptions
  use `description`. Section and callout support text use `section-description`.
- **Labels and support:** navigation, the hero field label, and quick search labels use semibold
  text. Hints, errors, and footer descriptions use `supporting`.
- **Captions and compact labels:** `caption` covers media captions, vehicle specifications,
  and footer legal text. `compact-label` covers the availability notice and mobile quick searches.
  `badge` is reserved for the small vehicle media label.
- **Prices:** card and local detail prices use `price` and `detail-price` with tabular numerals.
- **Brand:** a compact bold name accompanies either a configured logo or an outlined monogram.

Headings balance lines, including the deliberately line-broken hero. Headings and paragraphs wrap
long content. Keep interface copy English-only.

## Layout

The header and footer contents, home content, and ordinary pages share a centered maximum
width of (80rem), with side gutters of `clamp(1rem, 4vw, 2rem)`. The flex-column shell fills at
least (100svh); main content grows to keep the footer below short pages. Ordinary pages retain
`clamp(2rem, 5vw, 4rem)` main padding. Only home and the development showroom use a full-width
main without that padding, then restore the shared container inside each region. In production,
`/dev/showroom` remains a contained 404 page. The desktop header is at least (5rem) high; the
mobile header is at least (4.75rem).

The hero places the headline, introduction, and two actions on the left. Choose a wide photo
with the vehicle on the right. At (47rem) and below, the photo sits between the centered copy
and the actions so the vehicle remains visible. Check both crops when replacing the image.

A thin rule separates the photograph from the search field and quick searches. At (64rem)
and below, quick searches move under the field. Home sections use (4rem) gaps and vertical
padding. The selling section pairs the appraisal message with a button that wraps below it
on narrow screens. Footer links form a single wrapping row.

At (56rem), local vehicle detail becomes single-column, the header uses a menu toggle, and
footer groups stack. At (38rem), fictional-brand links stack with horizontal dividers.

The local showroom grid uses three columns, two at (56rem), and one at (38rem); its search fills
the available width at the smallest breakpoint. The unfiltered showroom separates used vehicles
from new vehicles and follows them with fictional-brand links. Search, category, or brand
selection shows matching samples together. Shared fields retain `space-2` internal gaps, pages
use `space-8`, and cards use `space-6` padding. The separate component demonstration switches to
one column at (48rem); that breakpoint does not define the public shell.

## Elevation & Depth

There are no shadows. Warm and inverse fills, image crops, thin separators, and whitespace
establish depth. The hero fades into `--color-hero-shade`, derived from the inverse color.
The wide layout darkens the left of the photograph behind the text. The mobile image fades
at its top and bottom edges.

Buttons transition their backgrounds and action arrows shift slightly on hover. Vehicle-card
images enlarge over twice the base duration. These transitions share `--ease-out` and respect
reduced motion. Loading bars remain static.

## Shapes

The `control` radius shapes buttons, fields, the brand mark, media labels, and status labels.
The hero search container and quick searches add `space-1` to the control radius. The softer
`surface` radius shapes vehicle cards, detail photographs, notices, and inventory feedback.
The hero and selling section have square edges. Static loading bars use `loading-bar`.

Fields, secondary buttons, cards, and section dividers use (1px) borders. Card media is clipped
within the surface shape and uses a (1.5) aspect ratio. Textareas keep native vertical resizing;
selects and checkboxes retain native affordances. Shared icons are inline stroked SVG, normally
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

### Cards / Containers

Vehicle cards have a warm background, thin outline, clipped media, and a padded information
area. A single link wraps the card, with a concise vehicle-specific accessible name and a price description;
its focus outline is inset by (4px). The hover image scale
is (1.035). Title, subtitle, price, specifications, and a divided action row create the hierarchy.
Missing or failed images use a labelled car-icon fallback, not an empty media block. The local
showroom demonstrates this pattern with explicitly labelled samples.

Inventory-unavailable feedback uses a quiet filled container with a car icon, clear heading,
explanation, and a small status label. It wraps on narrow screens. Public unavailable pages use
a centered symbol, fluid heading, explanation, and home link rather than sample listings.

### Inputs / Fields

Text fields, selects, and textareas share the text-field treatment and a minimum height of
(3rem). Textareas start at (8rem). Labels stay visible; hints and errors are connected with
`aria-describedby`. Invalid fields use the error border; disabled fields use muted text on the
neutral surface. Checkbox labels provide a full clickable row.

**The Visible Focus Rule.** Keep a visible 2px outline, the skip link, and route-change focus.
The hero field outlines its container on focus. The inset Search button adds its own
contrasting ring when it has keyboard focus.

### Navigation

The configured brand link has a minimum (44px) target. The dark header includes Home,
Vehicles, and Sell your car. On desktops, pages with the hero add a magnifier and a
Search vehicles link to `#home-search`. Other pages keep the Explore vehicles action.
Navigation links use muted inverse text with a light underline on hover and on the current
page. At (56rem) and below, the action is hidden. A labelled menu button controls the navigation
with `aria-expanded` and `aria-controls`. The open menu stacks links and marks the current
link with the inverse-border fill.
Escape closes the menu and returns focus to its toggle; choosing a link closes it. The focused
skip link becomes visible, route changes focus main content, and loading navigation is announced
politely.

The footer repeats the configured brand with separate logo support, a row of links, a divider,
and compact bottom text. Footer links have generous targets and a light focus outline.

### Hero search and quick searches

The hero contains a native GET form inside a named `search` landmark. The search control
combines a magnifier, the `q` field (120 characters maximum), and a visible Search button.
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

The inverse panel pairs a heading and short description with a highlighted link to `/sell`.
Keep instructions and template customization guidance in the repository documentation.

### Notices and request states

Notices retain a bold title and plain text message. Error notices use `role="alert"`; other tones
use polite live output. Empty states use a section heading, muted description, and optional action
without a card. Initial loading pairs text with three static bars. Refreshing retains existing
content and explains its status; failed refreshes add a warning and an optional retry.

**The Honest Status Rule.** Keep pending, accepted, rejected, and unconfirmed outcomes distinct
in their text; an uncertain submission must not look successful.

Without an organization, public inventory, vehicle detail, and selling routes report unavailability.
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
