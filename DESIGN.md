---
name: Orimetrics Rollcage
description: A brand-neutral dealership template with an Autaris-inspired photographic hero and familiar browsing controls.
colors:
  accent: "#283e36"
  accent-hover: "#192b24"
  on-accent: "#ffffff"
  background: "#fdfdfb"
  surface: "#f2f3ef"
  text: "#202622"
  muted: "#60675f"
  border: "#dce0d8"
  control-border: "#858585"
  focus: "#283e36"
  inverse: "#1c2721"
  on-inverse: "#f8faf6"
  inverse-muted: "#c0c9c2"
  inverse-border: "#47534a"
  highlight: "#d3e4bc"
  highlight-hover: "#e4eed9"
  on-highlight: "#1c2721"
  error: "#962b25"
  error-surface: "#fff2f0"
  success: "#245e3b"
  success-surface: "#edf7f0"
  warning: "#744800"
  warning-surface: "#fff6e5"
typography:
  display:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.5rem, 4.4vw, 4.25rem)
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: -0.04em
  display-mobile:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.15rem, 8.8vw, 3.25rem)
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: -0.04em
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
  title-step:
    fontSize: 1rem
    fontWeight: 750
    lineHeight: 1.4
  title-brand-browse:
    fontSize: clamp(1rem, 2.2vw, 1.5rem)
    fontWeight: 750
    lineHeight: 1.6
  body:
    fontFamily: '"Manrope", system-ui, sans-serif'
    lineHeight: 1.6
  introduction:
    fontSize: 1.0625rem
    lineHeight: 1.75
  introduction-mobile:
    fontSize: 1rem
    lineHeight: 1.75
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
  question:
    fontSize: 0.9375rem
    fontWeight: 650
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
    rounded: "{rounded.control}"
    padding: 1rem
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
    textColor: "{colors.muted}"
    typography: "{typography.compact-label}"
    rounded: "{rounded.control}"
    padding: 0.6rem 1rem
  filter-chip-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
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
  inverse-callout-column:
    padding: clamp(1.5rem, 4vw, 3rem)
  faq-summary:
    textColor: "{colors.text}"
    typography: "{typography.question}"
    padding: 1.5rem 0
---

# Design System: Orimetrics Rollcage

## Overview

**Creative North Star: "Brand neutral, lightweight, and easy to customize"**

The template gives a dealership an Autaris-inspired, image-led starting point. A full-width
photographic hero, bold uppercase Manrope, a dark header, and clear search controls establish
the browsing hierarchy. Warm white content regions use a compact section rhythm, fine rules,
and familiar controls. Forest is the replaceable default palette, not a customer brand commitment.

Keep shared visual decisions in `src/theme/tokens.css`, component rules in their colocated CSS
Modules, and the dealership name, logos, copy, and hero imagery in `src/app/config/site.ts`.
The public home explains that the collection and appraisal service are coming soon. Its native
GET search and quick links lead to the honest unavailable routes. Sample vehicles, prices,
working filters, used and new collections, fictional brands, and details belong only in the
labelled local showroom.

**Key Characteristics:**

- Warm white and forest surfaces, with highlight actions on dark regions and independent feedback colors.
- Self-hosted Manrope, a bold uppercase hero, fluid headings, and compact supporting information.
- A full-width photograph, a quick-search strip, numbered selling steps, and a divided buying guide.
- Native GET search, a collapsible mobile navigation, visible focus, and honest status feedback.

## Colors

### Primary

Forest `accent` and deeper `accent-hover` distinguish primary actions; `on-accent` supplies their
text. The accent also colors text selection, native checkboxes, caret, and selected showroom
filters. `focus` resolves to the accent in the default theme.

### Secondary

Pale green `highlight` and lighter `highlight-hover` make actions legible on inverse surfaces;
`on-highlight` supplies their dark text. The header action, hero search, and selling action use
this coordinated trio. The selling section also uses `highlight` for its top rule and step numbers.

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

**The Semantic Tokens Rule.** Customize shared roles in `src/theme/tokens.css`; keep action,
hover, text, and focus contrast readable together.

The showroom offers Forest, Midnight blue, and Autaris colors on the same layout. Midnight blue
changes the action, inverse, and highlight roles; Autaris colors pair warm cream surfaces with
charcoal regions, dark orange actions, and bright orange highlights. These and the alternate type
and corner treatment in the component preview are local customization demonstrations, not default
brand tokens. Sidecar tonal ramps are generated panel swatches, not additional application tokens.

## Typography

**Display and Body Font:** self-hosted Manrope, with system-ui and sans-serif fallbacks.
The local variable font supports weights (200–800), uses `font-display: swap`, and serves Latin
text. Native controls inherit the body font. Body size follows the browser default.

- **Display:** the home hero uses bold, tightly tracked uppercase text with explicit line breaks
  and balanced wrapping. Its smaller display role applies at the mobile breakpoint below.
- **Headline:** ordinary page headings retain the general fluid `h1` role. Unavailable pages
  use the lighter `headline-unavailable` role; local vehicle details use `headline-detail`.
- **Title:** section headings use the fluid `title` role. The inverse callout uses its larger
  `title-callout` role; vehicle cards and inventory feedback use `title-card`. Selling steps and
  buying-guide items use the compact bold `title-step` role; fictional-brand links use the fluid
  `title-brand-browse` role.
- **Body and description:** paragraphs retain a maximum width of (65ch). The hero introduction
  uses a relaxed line height and (47ch) width, with a smaller size on mobile. Page descriptions
  use `description`; section and callout support text use `section-description`.
- **Labels and support:** `label` supplies semibold field and button text; button line height
  is (1.4). Navigation uses its compact role. Questions use `question`; hints, errors, and footer
  descriptions and search availability use `supporting`. FAQ answers use the supporting size
  with line height (1.8).
- **Captions and compact labels:** `caption` covers media captions, vehicle specifications,
  and footer legal text. `compact-label` covers showroom filter labels and
  detail disclaimers. `badge` is reserved for the small vehicle media label.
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

The hero photograph covers its full region and crops at (center 58%). Its copy sits over the
image in a column up to (40rem), with `clamp(3rem, 6vw, 6rem)` vertical padding. A labelled
search row with an explicit availability note beneath its label precedes the two navigation actions.
The quick-search strip sits directly below, with wrapping controls and (1.5rem) vertical padding. Subsequent home
content uses (4rem) section gaps and vertical padding. The selling section has two equal columns;
the buying guide has three divided columns; the FAQ uses (0.8fr / 1.2fr). Footer content groups
the brand and two link columns above a separated bottom row.

At a maximum width of (56rem), hero copy narrows to (35rem), the photo overlay becomes uniform,
the FAQ and local vehicle detail become single-column, the header uses a menu toggle, and footer
groups stack. At (38rem), selling, buying-guide, and fictional-brand rows stack, with vertical
dividers replaced by horizontal ones. The hero uses its mobile display and introduction roles;
the search button keeps its accessible name while showing only its icon.

The local showroom grid uses three columns, two at (56rem), and one at (38rem); its search fills
the available width at the smallest breakpoint. The unfiltered showroom separates used vehicles
from new vehicles and follows them with fictional-brand links. Search, category, or brand
selection shows matching samples together. Shared fields retain `space-2` internal gaps, pages
use `space-8`, and cards use `space-6` padding. The separate component demonstration switches to
one column at (48rem); that breakpoint does not define the public shell.

## Elevation & Depth

There are no shadows. Warm and inverse fills, image crops, thin separators, and whitespace
establish depth. A left-to-right inverse gradient protects text over the hero photograph;
below (56rem), a uniform inverse overlay protects the narrower composition. Cards remain flat
at rest. Vehicle images enlarge subtly on hover, and the FAQ plus rotates when expanded.
Buttons transition their background; these treatments share
`--motion-duration` and `--ease-out`. Image transitions use twice the base duration. Reduced
motion sets the duration to zero; loading bars remain static.

## Shapes

The shared `control` radius shapes buttons, fields, quick links, category filters, the brand mark,
media labels, and status labels. The softer `surface` radius shapes vehicle cards, detail
photographs, notices, and inventory feedback. The full-width hero and divided selling section
have square edges; static loading bars use `loading-bar`. Keep these distinct roles.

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
Actions in the dark header and selling section map these same primary-button roles to the
highlight palette. The hero search uses a highlight submit button beside the field.

### Chips

The local showroom category controls use the shared control corners, muted foreground, and
control border. Their fieldset has an accessible legend. The selected category uses accent fill
and `on-accent` text with `aria-pressed`.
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

**The Visible Focus Rule.** Interactive elements retain the shared (2px) focus outline with a
(4px) offset; preserve the skip link and route-change focus behavior.

### Navigation

The configured brand link has a minimum (44px) target. Home, Vehicles, and Sell your car links
sit in a dark header beside a
highlight desktop action. Links use muted inverse text; current and hovered links use the
light inverse foreground and an underline offset of (0.6em). Below (56rem),
the action is hidden and a labelled button controls the navigation with `aria-expanded` and
`aria-controls`. The open menu stacks links; its current link uses the inverse-border fill.
Escape closes the menu and returns focus to its toggle; choosing a link closes it. The focused
skip link becomes visible, route changes focus main content, and loading navigation is announced
politely.

The footer repeats the configured brand with separate logo support, two link groups, a divider,
and compact bottom text. Footer links have generous targets and a light focus outline.

### Hero search and quick searches

The hero contains a native GET form inside a named `search` landmark. Keep its visible label,
`q` search field, (120) character limit, (3.5rem) minimum field height, and accessible submit name.
Public searches navigate to `/vehicles`; the showroom uses `/dev/showroom#collection` and reads
the query from the URL. The availability note sits beneath the label, before the field, in the
supporting text size and on-inverse color. It is the field’s accessible description. Public quick
links lead to all, used, and new vehicle routes or selling; they do not imply live stock. The
showroom replaces these links with local category buttons. Its detail links preserve URL filters;
return navigation focuses and reveals the originating card, falling back to the collection heading.
Empty-result reset returns focus to search. Both showroom searches preserve category and brand;
its header/footer navigation stays in the sample journey. Explicit public-site exits leave the
preview. The palette selector explains its temporary state, and an expandable local guide connects
previewing a brand to changing site configuration and tokens. The guide stays out of public pages.
Active category and brand labels with separate clear actions stay beside the results. The local
collection omits its redundant self-link. The guide's Copy action uses the shared secondary button
and a semantic live output for completion or manual recovery.
Public unavailable search results acknowledge the submitted query and offer an edit action that
restores the text and input focus. Long query text wraps within the existing message width.

### Questions, selling steps, and buying guide

FAQ items use native `details` and `summary`, separated by fine rules. The plus rotates (45deg)
when open; the answer sits beneath in muted text. Keep native keyboard and expanded-state
behavior. The inverse selling section pairs prominent text and a highlight action with a
three-item ordered list. Tabular, zero-padded numbers and compact headings make the steps easy
to scan. Its highlight top rule spans both columns, and its internal divider becomes horizontal
on small screens. Copy keeps appraisal requests forthcoming and distinguishes a request from
an offer or guaranteed valuation.

The buying guide uses three plain text columns bounded by fine rules, with compact headings
and muted descriptions. It offers general browsing guidance without invented dealership claims.
The local showroom reuses the divided-row treatment for its three explicitly fictional brands.

### Notices and request states

Notices retain a bold title and plain text message. Error notices use `role="alert"`; other tones
use polite live output. Empty states use a section heading, muted description, and optional action
without a card. Initial loading pairs text with three static bars. Refreshing retains existing
content and explains its status; failed refreshes add a warning and an optional retry.

**The Honest Status Rule.** Keep pending, accepted, rejected, and unconfirmed outcomes distinct
in their text; an uncertain submission must not look successful.

Public inventory, vehicle detail, and selling routes remain unavailable until integration.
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

- Don't treat Midnight blue, Autaris colors, or the alternate component preview as the default customer identity.
- Don't add invented stock, prices, testimonials, contact details, or business claims to public pages.
- Don't turn preview outcomes or an unconfirmed request into a claim of a successful live operation.
