# CLAUDE.md

## Project

Performant, crawl-safe event page for a ticket marketplace. Demonstrates SSG/SSR hybrid rendering, semantic HTML, and structured data for organic search.

## Stack

- **Framework**: Astro with `output: 'hybrid'`
- **Adapter**: `@astrojs/node` (standalone mode)
- **Language**: TypeScript strict
- **Package manager**: pnpm
- **Styling**: Tailwind CSS v4
- **Structured data**: JSON-LD in `<head>` at render time

## Structure

```
src/
├── pages/
│   ├── events/[slug].astro          # SSG — export const prerender = true
│   └── api/inventory/[slug].ts      # SSR — no prerender export
├── components/
│   ├── EventHero.astro
│   ├── TicketSection.astro
│   ├── StructuredData.astro
│   └── PriceRange.astro
├── data/events.ts
├── layouts/EventLayout.astro
└── types/event.ts
```

## Rules

Always follow the topic-scoped rule files in `rules/`:

- `rules/rendering.md` — SSG vs SSR decisions
- `rules/seo.md` — HTML, head tags, JSON-LD
- `rules/typescript.md` — types and code quality
- `rules/api.md` — inventory endpoint shape and headers

## Linting

- Before any changes are committed run the linter to verify all changes pass.

## Skills

Use `/astro` when making any Astro-specific decisions (routing, rendering, config, adapters). Use `/seo` when writing JSON-LD, head tags, or semantic HTML.

## Commands

```bash
pnpm dev           # development server
pnpm build         # production build
pnpm preview       # preview built output
pnpm lint          # ESLint — zero warnings allowed
pnpm lint:fix      # ESLint with auto-fix
pnpm format        # Prettier write
pnpm typecheck     # tsc --noEmit
pnpm validate      # typecheck + lint + format:check in sequence
```

## Definition of Done

- `pnpm validate` passes with zero errors and zero warnings
- `pnpm build` completes with zero errors or warnings
- `curl /events/lakers-vs-warriors-march-20` returns full HTML with JSON-LD in `<head>` and ticket table in `<body>`
- `curl /api/inventory/lakers-vs-warriors-march-20` returns JSON with correct `Cache-Control` header
