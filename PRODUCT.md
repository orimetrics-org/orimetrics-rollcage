# Orimetrics Rollcage

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Approved roadmap: React, TypeScript, React Router Framework Mode with server rendering,
CSS Modules and semantic CSS variables, Oxlint, Oxfmt, Husky, and Vercel deployment guidance.
Bun is the repository package manager; the deployed application uses Node.js.

## Users and purpose

Nontechnical dealership owners copy this template, customize its brand with an LLM, and deploy
a public website connected to Orimetrics. Visitors browse vehicles, contact a dealership, and
submit vehicles for appraisal. Developers can extend the template through explicit feature boundaries.

## Approved v1 scope

- One organization per deployment, with its multiple dealerships.
- Home, inventory, vehicle details, dealership/contact information, and vehicle inquiries.
- Appraisal requests, including photo selection, uploads, and recovery from partial failures.
- English interface, setup documentation, and LLM customization guidance.
- Loading, refreshing, empty, error, disabled, pending, successful, and uncertain submission outcomes.
- Responsive and accessible components, public metadata, and deployable server rendering.

## Brand commitments

Brand neutral, lightweight, and easy to customize. No Orimetrics marketing identity should be imposed
on customer websites. The approved visual direction is a polished dealership foundation inspired by
the browsing hierarchy of Autaris Motors, with replaceable colors, logos, and photography. Sample
listings and prices belong only in a clearly labelled local showroom; public pages must remain
honest about unavailable inventory until integration. Prefer ordinary, clear language and familiar controls. Do not invent customer
inventory, testimonials, contact details, business claims, or successful API operations.

## Operating constraints

The Orimetrics SDK is the sole public API integration. It must not expose private ERP credentials.
The server owns inventory visibility and availability. Preserve no-store behavior, decimal-string
money, privacy acknowledgment versions, and stable idempotency keys for uncertain submissions.
ERP-generated `/o/:organizationSlug/vehicles/:listingSlug` links must continue to resolve.

## Development agreement

Define each step, implement it, verify changed and affected existing behavior, then commit and push
the tested change to main with a concise message. Current scope includes public inventory, optional vehicle inquiries and dealership appraisal requests with optional photos and upload recovery.
Do not add future features merely because they are in the v1 roadmap.

## Open release decisions

Customer deployment requires a verified organization and domain. The website registration flow currently needs an operator. The SDK ships with this MIT-licensed template.

## Autaris layout and client migration

The template follows the existing Autaris public homepage hierarchy more closely: dark navigation,
full-width photographic search hero, quick searches, collection sections, brand browsing, selling
steps, buying guidance, and FAQ. Brand colors and identity stay configurable. The local showroom
includes an Autaris color preview and sample used/new collections; the public site remains honest
about unavailable inventory. The intended first client migration is from the Autaris PoC to
Orimetrics. That migration still requires verified client content, legacy URL/QR
compatibility, and a separately authorized production cutover. See docs/autaris-migration.md.
