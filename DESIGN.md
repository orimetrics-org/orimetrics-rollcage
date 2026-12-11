---
name: Orimetrics Rollcage
description: A brand-neutral, lightweight React website template with familiar controls.
colors:
  accent: "#262626"
  accent-hover: "#444444"
  on-accent: "#ffffff"
  background: "#ffffff"
  surface: "#f6f6f6"
  text: "#202020"
  muted: "#595959"
  border: "#d6d6d6"
  control-border: "#858585"
  focus: "#262626"
  error: "#962b25"
  error-surface: "#fff2f0"
  success: "#245e3b"
  success-surface: "#edf7f0"
  warning: "#744800"
  warning-surface: "#fff6e5"
typography:
  headline:
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    fontSize: "clamp(2rem, 1.3rem + 2vw, 3.5rem)"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    fontSize: "clamp(1.375rem, 1.2rem + 0.5vw, 1.75rem)"
    fontWeight: 650
    lineHeight: 1.15
  body:
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    lineHeight: 1.6
  description:
    fontSize: "1.125rem"
    lineHeight: 1.6
  label:
    fontWeight: 600
  supporting:
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: "0.5rem"
  surface: "0.75rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "6": "1.5rem"
  "8": "2rem"
  "12": "3rem"
  "16": "4rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1.125rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1.125rem"
  button-secondary-hover:
    backgroundColor: "{colors.surface}"
  text-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0.625rem 0.75rem"
  checkbox:
    size: "1.125rem"
  nav-link:
    textColor: "{colors.text}"
    padding: "0.5rem 0.75rem"
  notice-info:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
    padding: "1rem 1.5rem"
  notice-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success}"
    rounded: "{rounded.surface}"
    padding: "1rem 1.5rem"
  notice-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.warning}"
    rounded: "{rounded.surface}"
    padding: "1rem 1.5rem"
  notice-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
    rounded: "{rounded.surface}"
    padding: "1rem 1.5rem"
  empty-state:
    padding: "2rem 0"
  loading-indicator:
    backgroundColor: "{colors.border}"
    height: "1rem"
---

# Design System: Orimetrics Rollcage

## Overview

**Creative North Star: "Brand neutral, lightweight, and easy to customize"**

The template uses familiar top navigation, responsive whitespace, readable system typography,
and native controls. Its visual character comes from clear hierarchy and consistent spacing.
The system font is an intentional lightweight choice in the approved brief.

Nontechnical owners can customize the template through an LLM. Keep shared visual decisions in
`src/theme/tokens.css` and component rules in their colocated CSS Modules. This document records
the implemented foundation; it does not establish a dealership identity or add roadmap features.

**Key Characteristics:**

- White backgrounds and charcoal actions, with semantic feedback colors.
- Fluid headings, readable text widths, and flexible horizontal navigation.
- Native controls, visible focus, and plain English status feedback.
- Flat surfaces with subtle borders and two shared corner radii.

## Colors

### Primary

Charcoal `accent` and `accent-hover` distinguish primary actions; `on-accent` supplies their text.
The same accent colors text selection and native checkboxes. `focus` marks keyboard focus.

### Neutral

White `background` holds the page and fields. Pale `surface` marks neutral notices, disabled
fields, and secondary-button hover. `text` is the main ink; `muted` supports descriptions and
hints. `border` separates layout regions; the stronger `control-border` defines interactive fields.

Error, success, and warning each pair readable text with a pale surface. These are semantic
feedback roles, not secondary brand accents. Always pair their color with an explanatory message.

**The Semantic Tokens Rule.** Customize shared roles in `src/theme/tokens.css`; keep action,
hover, text, and focus contrast readable together.

The blue accent, serif headings, and tighter corners in `src/app/development/components.module.css`
demonstrate token customization only. They are not production brand tokens. Sidecar tonal ramps
are generated panel swatches, not additional application tokens.

## Typography

Headings resolve `--font-heading` to `--font-body` in the default theme. Both use the system stack
in the frontmatter; there are no font downloads or image assets. Body size follows the browser
default. Native form controls inherit the body font.

- **Headline:** page `h1`, using the fluid headline role and slightly tightened tracking.
- **Title:** section `h2`, using the smaller fluid title role.
- **Body:** ordinary copy with generous line height and a maximum paragraph width of (65ch).
- **Description:** slightly larger muted copy below a page heading.
- **Label:** semibold field labels and button text; buttons use line height (1.4).
- **Supporting:** hints, required markers, validation errors, and footer copy.

Headings balance lines; headings and paragraphs wrap long text. Keep interface copy English-only.

## Layout

Header, main, and footer share a centered maximum width of (72rem). Side gutters use
`clamp(1rem, 4vw, 2rem)`. The flex-column shell fills at least (100svh); main content grows to keep
the footer below short pages. Main vertical padding uses `clamp(2rem, 6vw, 4rem)`.

Pages use the spacing scale: `space-8` between content groups, `space-4` between heading and
description, and `space-2` within fields. Header and footer wrap with available width; navigation
stays a simple row of links. The shell has no breakpoint-specific alternate navigation.

Development previews use two columns, switching to one at a maximum width of (48rem).
That breakpoint belongs to the preview layout, not a production grid contract.

## Elevation & Depth

There are no shadows. Thin separators, neutral fills, and whitespace establish grouping.
Feedback surfaces remain flat. Button background changes use `--motion-duration` with `ease-out`;
the duration becomes zero for reduced-motion preferences. Loading bars are static.

## Shapes

Controls use the `control` radius; notices use the larger `surface` radius. Field and secondary
button outlines are (1px); header and footer separators are also (1px). Textareas keep their native
vertical resize handle. Selects and checkboxes retain native affordances.

## Components

### Buttons

Primary and secondary buttons share a minimum height of (2.75rem), centered text, and the
frontmatter padding. Primary buttons change to the hover accent; secondary buttons use a control
border and a pale hover fill. Disabled buttons use opacity (0.55). Pending buttons are disabled,
set `aria-busy`, replace their label, and show a progress cursor. Use buttons for actions and
`ButtonLink` for navigation.

### Inputs / Fields

Text fields, selects, and textareas share the text-field treatment and a minimum height of
(2.75rem). Textareas start at (8rem). Labels stay visible; hints and errors are connected with
`aria-describedby`. Invalid fields use the error border; disabled fields use muted text on the
neutral surface. Checkbox labels provide a full clickable row.

**The Visible Focus Rule.** Interactive elements retain the shared (2px) focus outline with a
(4px) offset; preserve the skip link and route-change focus behavior.

### Navigation

The text brand sits beside Home and Vehicles links. The current link is underlined with an offset
of (0.4em). The header wraps naturally on narrow screens. A focused skip link becomes visible;
route changes focus main content, and loading navigation is announced politely.

### Notices and request states

Notices use a bold title and plain text message. Error notices use `role="alert"`; other tones
use polite live output. Empty states use a section heading, muted description, and optional action
without a card. Initial loading pairs text with three static bars. Refreshing retains existing
content and explains its status; failed refreshes add a warning and an optional retry.

**The Honest Status Rule.** Keep pending, accepted, rejected, and unconfirmed outcomes distinct
in their text; an uncertain submission must not look successful.

The current home is intentionally coming soon, vehicle routes return HTTP 503, and SDK integration
has not started. Development previews demonstrate components and states without sending requests
and are excluded from production. No general card, chip, or icon system is implemented.

## Do's and Don'ts

### Do:

- Do use semantic theme tokens and the existing shared components before adding visual variants.
- Do preserve readable contrast, native control behavior, visible focus, and text explanations.
- Do check long content and narrow viewports when changing typography, spacing, or brand tokens.

### Don't:

- Don't treat the blue and serif development preview as the default customer identity.
- Don't add decorative assets, brand claims, or sample inventory to fill intentional whitespace.
- Don't turn preview outcomes or an unconfirmed request into a claim of a successful live operation.
