# TASKS.md

Ordered implementation checklist. Work top to bottom. Verify each acceptance criterion before moving on.

---

## Phase 1 — Scaffolding

### T-01 Configure astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
	output: 'hybrid',
	adapter: node({ mode: 'standalone' }),
});
```

- [ ] Saved, no errors on `pnpm dev`

---

### T-02 Create directory structure

Create empty placeholder files:

```
src/types/event.ts
src/data/events.ts
src/layouts/EventLayout.astro
src/components/EventHero.astro
src/components/TicketSection.astro
src/components/StructuredData.astro
src/components/PriceRange.astro
src/pages/events/[slug].astro
src/pages/api/inventory/[slug].ts
```

- [ ] All paths exist

---

## Phase 2 — Data Layer

### T-03 Define types in src/types/event.ts

See `rules/typescript.md` for the `Venue`, `Event`, and `Ticket` interfaces.

- [ ] Strict types, no `any`
- [ ] Exported as named interfaces

---

### T-04 Create stub data in src/data/events.ts

Event: Lakers vs. Warriors, March 20, 2025, Crypto.com Arena, 7:30 PM PT.

Exports required:
- `events: Event[]` — array with one event, slug `"lakers-vs-warriors-march-20"`
- `getEventBySlug(slug: string): Event | undefined`
- `getInventoryBySlug(slug: string): Ticket[] | undefined`

Inventory requirements:
- 10–12 tickets total
- Floor seats: $280–$380, section "Floor A/B", listingType `standard`
- Lower bowl: $120–$180, section "114"–"118", mix of `standard` and `deal`
- Upper bowl: $45–$80, section "318"–"322", `standard` and `obstructed`
- At least 2 `deal` listings

- [ ] `getEventBySlug("lakers-vs-warriors-march-20")` returns a valid Event
- [ ] `getInventoryBySlug("lakers-vs-warriors-march-20")` returns 10–12 tickets

---

## Phase 3 — Layout and Head

### T-05 Build src/layouts/EventLayout.astro

Props: `title`, `description`, `canonical`, `ogTitle`, `ogDescription`

- `<html lang="en">`
- Full `<head>`: charset, viewport, title, description, canonical, OG tags
- `<slot name="head" />` for JSON-LD injection
- Minimal CSS reset in `<style is:global>`
- `<slot />` for body content

See `rules/seo.md` for required head tags.

- [ ] Valid HTML5 document structure
- [ ] All head props reflected in rendered output

---

### T-06 Build src/components/StructuredData.astro

Props: `event: Event`, `inventory: Ticket[]`

- Compute `lowPrice` and `highPrice` from inventory array
- Render `<script type="application/ld+json" set:html={...} />`
- Full JSON-LD shape per `rules/seo.md`
- Use `<Fragment slot="head">` so it injects into `<head>`

See `rules/seo.md` for required fields and common mistakes.

- [ ] JSON-LD is in `<head>` in rendered output
- [ ] `lowPrice` and `highPrice` are strings
- [ ] `startDate` includes timezone offset

---

## Phase 4 — Components

### T-07 Build src/components/EventHero.astro

Props: `event: Event`

- `<article>` root
- `<h1>{awayTeam} vs. {homeTeam} Tickets</h1>`
- `<time datetime="{ISO-8601}">` with human-readable date
- `<address>` with venue name, city, state
- No JavaScript

- [ ] Static HTML only — zero `<script>` tags
- [ ] `<time>` has valid `datetime` attribute

---

### T-08 Build src/components/PriceRange.astro

Props: `minPrice: number`, `maxPrice: number`

Renders "Tickets from $XX" in plain HTML.

- [ ] Visible in raw page source without JavaScript

---

### T-9 Build src/components/TicketSection.astro

Props: `slug: string`, `minPrice: number`, `inventory: Ticket[]`

**Static shell (in HTML):**
- `<section aria-label="Tickets">`
- `<h2>Available Tickets</h2>`
- `PriceRange` component
- `<div id="ticket-grid">` containing a static `<table>` built from the `inventory` prop

**`<noscript>` block:**
```html
<noscript>
    <p>Ticket prices shown above are updated regularly. Enable JavaScript for real-time availability.</p>
</noscript>
```

**`<script>` block:**
- Fetches `/api/inventory/{slug}` after `DOMContentLoaded`
- On success: replaces `#ticket-grid` innerHTML with a new table
- On error: leaves static table in place
- Vanilla JS, under 40 lines

See `rules/rendering.md` for client hydration rules.

- [ ] Static table present in raw HTML
- [ ] `<noscript>` present inside `<section>`
- [ ] JS fetch updates the grid after load

---

## Phase 5 — Pages and API

### T-10 Build src/pages/events/[slug].astro

```astro
export const prerender = true;

export async function getStaticPaths() { ... }
```

- `getStaticPaths` returns one path per event
- Passes event and inventory to all components
- Returns 404 for unknown slug
- Title: `"{AwayTeam} vs. {HomeTeam} Tickets | {Date} | {Venue} | GameTime"`

See `rules/rendering.md` and `rules/seo.md`.

- [ ] `pnpm build` generates `/events/lakers-vs-warriors-march-20/index.html`
- [ ] Built HTML contains JSON-LD in `<head>`
- [ ] Built HTML contains ticket table in `<body>`

---

### T-11 Build src/pages/api/inventory/[slug].ts

See `rules/api.md` for full pattern and required headers.

- [ ] `GET /api/inventory/lakers-vs-warriors-march-20` → 200 with `Ticket[]`
- [ ] `GET /api/inventory/not-real` → 404
- [ ] `Cache-Control: s-maxage=60, stale-while-revalidate=300` header present

---

## Phase 6 — Validation

### T-12 End-to-end check

- [ ] `pnpm dev` starts without errors
- [ ] `pnpm build` completes without errors or warnings
- [ ] `pnpm preview` serves the built site
- [ ] View source on `/events/lakers-vs-warriors-march-20` — JSON-LD in `<head>`, ticket table in `<body>`
- [ ] DevTools Network — inventory fetch fires, table updates
- [ ] `pnpm typecheck` — zero errors

---

### T-13 Write README.md

Answer these five questions in order, in prose (not bullet dumps):

1. What rendering model did you choose and why?
2. What does a crawler receive when it visits this page?
3. What structured data is included and what signals does it send?
4. What tradeoffs did you make?
5. What would you do with more time?