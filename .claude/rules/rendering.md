# Rendering Rules

## Core Principle

Match the rendering model to the **volatility** of the data — not the page as a whole.

| Data                           | Volatility    | Model                       |
| ------------------------------ | ------------- | --------------------------- |
| Event name, teams, date, venue | Static        | SSG                         |
| Description, organizer         | Static        | SSG                         |
| Ticket price floor (min price) | Slow-changing | SSG                         |
| Live ticket inventory          | Fast-changing | SSR endpoint + client fetch |

## In Astro

**SSG route** (`src/pages/events/[slug].astro`):

```astro
export const prerender = true; export async function getStaticPaths() {
	// return one path per event
}
```

**SSR API route** (`src/pages/api/inventory/[slug].ts`):

- No `prerender` export — Astro hybrid mode defaults these to SSR
- Never add `export const prerender = true` to API routes

## astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
	output: 'hybrid',
	adapter: node({ mode: 'standalone' }),
});
```

Do not modify this config after it is set.

## Client Hydration

The inventory fetch script in `TicketSection.astro` must:

- Fire after `DOMContentLoaded`
- Fetch from a relative path: `/api/inventory/{slug}`
- On success: replace `#ticket-grid` innerHTML with a re-rendered table
- On error: leave the static table in place — never blank the section
- Be vanilla JS, no external dependencies
- Stay under 40 lines
