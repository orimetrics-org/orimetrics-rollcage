---
name: Orimetrics Rollcage
description: A polished, brand-neutral dealership template with image-led browsing and familiar controls.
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
    fontWeight: 550
    lineHeight: 1.08
    letterSpacing: -0.04em
  display-tablet:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.75rem, 7vw, 4.25rem)
    fontWeight: 550
    lineHeight: 1.08
    letterSpacing: -0.04em
  display-mobile:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: clamp(2.25rem, 9.8vw, 3.25rem)
    fontWeight: 550
    lineHeight: 1.08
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
    lineHeight: 1.2
    letterSpacing: -0.025em
  title-card:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: 1.125rem
    fontWeight: 650
    lineHeight: 1.15
  body:
    fontFamily: '"Manrope", system-ui, sans-serif'
    lineHeight: 1.6
  introduction:
    fontSize: 1.0625rem
    lineHeight: 1.8
  description:
    fontSize: 1.125rem
    lineHeight: 1.6
  section-description:
    fontSize: 0.9375rem
    lineHeight: 1.6
  callout-note:
    fontSize: 1.25rem
    lineHeight: 1.5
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
  filter-pill: 2rem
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
  checkbox:
    size: 1.125rem
  nav-link:
    textColor: "{colors.muted}"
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
    textColor: "{colors.text}"
  filter-chip:
    textColor: "{colors.muted}"
    typography: "{typography.compact-label}"
    rounded: "{rounded.filter-pill}"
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
    rounded: "{rounded.surface}"
    padding: clamp(2rem, 5vw, 4rem)
  faq-summary:
    textColor: "{colors.text}"
    typography: "{typography.question}"
    padding: 1.5rem 0
---

# Design System: Orimetrics Rollcage

## Overview

**Creative North Star: "Brand neutral, lightweight, and easy to customize"**

The template gives a dealership a polished, image-led starting point. Warm white surfaces,
forest actions, generous whitespace, and Manrope typography create a calm browsing hierarchy.
Large vehicle imagery carries the visual weight; restrained borders and clear controls keep the
interface familiar. The default palette is replaceable, not a customer brand commitment.

Keep shared visual decisions in `src/theme/tokens.css`, component rules in their colocated CSS
Modules, and the dealership name, logos, copy, and hero imagery in `src/app/config/site.ts`.
The public home explains that the collection and appraisal service are coming soon. Sample
vehicles, prices, search, filters, and vehicle details are confined to the labelled local showroom.

**Key Characteristics:**

- Warm white and forest surfaces, with independent semantic feedback colors.
- Self-hosted Manrope, fluid headings, and compact supporting information.
- Image-led layouts, softly rounded media and cards, and a substantial dark footer.
- Native controls, a collapsible mobile navigation, visible focus, and honest status feedback.

## Colors

### Primary

Forest `accent` and deeper `accent-hover` distinguish primary actions; `on-accent` supplies their
text. The accent also colors text selection, native checkboxes, caret, and selected showroom
filters. `focus` resolves to the accent in the default theme.

### Neutral

Warm white `background` holds the page, cards, and fields. Pale green-grey `surface` distinguishes
unavailable inventory, image fallbacks, neutral notices, and disabled fields. `text` is the main
ink; `muted` supports descriptions and hints. `border` separates regions; the stronger
`control-border` outlines interactive fields.

Deep `inverse` anchors the selling callout and footer. Pair it with `on-inverse` for prominent
copy, `inverse-muted` for supporting copy, and `inverse-border` for internal dividers. These
surfaces use the light foreground as their focus outline.

Error, success, and warning each retain their existing readable text and pale-surface pair.
These are semantic feedback roles, not secondary brand accents. Pair color with an explanation.

**The Semantic Tokens Rule.** Customize shared roles in `src/theme/tokens.css`; keep action,
hover, text, and focus contrast readable together.

The blue showroom theme and the alternate type and corner treatment in the component preview
are local customization demonstrations. They are not default brand tokens. Sidecar tonal ramps
are generated panel swatches, not additional application tokens.

## Typography

**Display and Body Font:** self-hosted Manrope, with system-ui and sans-serif fallbacks.
The local variable font supports weights (200–800), uses `font-display: swap`, and serves Latin
text. Native controls inherit the body font. Body size follows the browser default.

- **Display:** the home hero uses a medium-weight, tightly tracked heading with explicit line
  breaks. The tablet and mobile roles apply at the layout breakpoints below.
- **Headline:** ordinary page headings retain the general fluid `h1` role. Unavailable pages
  use the lighter `headline-unavailable` role; local vehicle details use `headline-detail`.
- **Title:** section headings use the fluid `title` role. The inverse callout uses its larger
  `title-callout` role; vehicle cards and inventory feedback use `title-card`.
- **Body and description:** paragraphs retain a maximum width of (65ch). The hero introduction
  uses a relaxed line height and (36ch) width, expanding to (46ch) on tablet. Page descriptions
  use `description`; section and callout support text use `section-description`.
- **Labels and support:** `label` supplies semibold field and button text; button line height
  is (1.4). Navigation uses its compact role. Questions use `question`; hints, errors, and footer
  descriptions use `supporting`. FAQ answers use the supporting size with line height (1.8).
- **Captions and compact labels:** `caption` covers media captions, vehicle specifications,
  availability notes, and footer legal text. `compact-label` covers showroom filter labels and
  detail disclaimers. `badge` is reserved for the small vehicle media label.
- **Prices:** card and local detail prices use `price` and `detail-price` with tabular numerals.
- **Brand:** a compact bold name accompanies either a configured logo or an outlined monogram.

Headings balance lines except the deliberately line-broken hero. Headings and paragraphs wrap
long content. Keep interface copy English-only.

## Layout

Header, main, and footer share a centered maximum width of (80rem). Side gutters use
`clamp(1rem, 4vw, 2rem)`. The flex-column shell fills at least (100svh); main content grows to keep
the footer below short pages. Main vertical padding uses `clamp(2rem, 5vw, 4rem)`. The desktop
header is at least (5.5rem) high; the mobile header is at least (4.75rem).

The home uses wide section spacing (`clamp(4rem, 7vw, 7rem)`). The desktop hero divides into
(0.9fr / 1.1fr) text and image columns. Its image is (31rem) high, growing to (33rem) from (90rem).
The selling callout uses (1.2fr / 0.8fr); the FAQ uses (0.8fr / 1.2fr). Footer content groups the
brand and two link columns above a separated bottom row.

At a maximum width of (56rem), the hero, FAQ, and local vehicle detail become single-column;
the header uses a menu toggle, and the footer groups stack. The hero image switches to its
(1.5) aspect ratio. At (38rem), the selling callout stacks and its internal divider becomes
horizontal. The hero display has separate tablet and mobile size roles rather than one
unbounded scale.

The local showroom grid uses three columns, two at (56rem), and one at (38rem); its search fills
the available width at the smallest breakpoint. Shared fields retain `space-2` internal gaps,
pages use `space-8`, and cards use `space-6` padding. The separate component demonstration
switches to one column at (48rem); that breakpoint does not define the public shell.

## Elevation & Depth

There are no shadows. Warm and inverse fills, image crops, thin separators, and whitespace
establish depth. Cards remain flat at rest. Vehicle images enlarge subtly on hover, and the
FAQ plus rotates when expanded. Buttons transition their background; these treatments share
`--motion-duration` and `--ease-out`. Image transitions use twice the base duration. Reduced
motion sets the duration to zero; loading bars remain static.

## Shapes

The shared `control` radius shapes buttons, fields, the brand mark, media labels, and status
labels. The softer `surface` radius shapes cards, photographs, notices, and inverse callouts.
Local category filters use the separate `filter-pill` role; static loading bars use `loading-bar`.
Do not flatten these distinct roles into a single corner value.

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

### Chips

The local showroom category controls are rounded native buttons with a muted foreground and
thin border. The selected category uses accent fill and `on-accent` text with `aria-pressed`.
The vehicle media badge is a separate, smaller rectangular label and is not an interactive chip.

### Cards / Containers

Vehicle cards have a warm background, thin outline, clipped media, and a padded information
area. A single link wraps the card; its focus outline is inset by (4px). The hover image scale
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

The configured brand, Home, Vehicles, and Sell your car links sit beside a desktop action.
Current and hovered links use the main ink and an underline offset of (0.6em). Below (56rem),
the action is hidden and a labelled button controls the navigation with `aria-expanded` and
`aria-controls`. The open menu stacks links; its current link uses a surface fill. Escape closes
the menu and returns focus to its toggle; choosing a link closes it. The focused skip link becomes
visible, route changes focus main content, and loading navigation is announced politely.

The footer repeats the configured brand with separate logo support, two link groups, a divider,
and compact bottom text. Footer links have generous targets and a light focus outline.

### Questions and inverse callout

FAQ items use native `details` and `summary`, separated by fine rules. The plus rotates (45deg)
when open; the answer sits beneath in muted text. Keep native keyboard and expanded-state
behavior. The inverse callout pairs prominent text and a secondary action with supporting copy;
its divider moves from vertical to horizontal on small screens.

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

- Don't treat the blue showroom or alternate component preview as the default customer identity.
- Don't add invented stock, prices, testimonials, contact details, or business claims to public pages.
- Don't turn preview outcomes or an unconfirmed request into a claim of a successful live operation.
