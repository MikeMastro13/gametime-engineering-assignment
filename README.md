# Gametime Engineering Assignment

A performant, crawl-safe event page for a ticket marketplace, demonstrating SSG/SSR hybrid rendering, semantic HTML, and structured data for organic search.

## Stack

- **Framework**: Astro 6 with `@astrojs/node` adapter (standalone mode)
- **Language**: TypeScript strict
- **Package manager**: pnpm
- **Styling**: Tailwind CSS v4 + scoped component CSS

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

---

## Design decisions

### 1. What rendering model did you choose and why?

The page uses a static/SSR split that maps directly to data volatility. Event metadata — team names, date, venue, and the price floor used in the page title and JSON-LD — changes rarely and is rendered at build time via Astro's `prerender = true` flag on the event page. This means a CDN can serve the full HTML document without ever reaching the origin, giving the best possible TTFB for the majority of traffic.

Live ticket inventory is the one piece of data that changes fast: listings sell out, prices shift, and new seats appear. Serving that from a static snapshot would mislead buyers. Instead, the inventory is served from a dedicated SSR API route (`/api/inventory/[slug]`) with `Cache-Control: s-maxage=60, stale-while-revalidate=300`, which lets the CDN cache aggressively while still serving fresh data within a minute. The browser fetches this endpoint after `DOMContentLoaded` and replaces the static ticket table in place.

### 2. What does a crawler receive when it visits this page?

A crawler — Googlebot, Bingbot, or any other HTTP client — receives a complete, fully-rendered HTML document with no JavaScript required to read any meaningful content. The document includes: the event `<h1>`, a `<time>` element with a valid ISO-8601 `datetime` attribute, an `<address>` block with venue name and city, a full ticket `<table>` pre-populated from the stub inventory data, and the JSON-LD structured data block inside `<head>`. There is a `<noscript>` message inside the ticket section to explain the static pricing disclaimer to non-JS clients. Nothing critical is deferred to client-side JavaScript.

### 3. What structured data is included and what signals does it send?

The page embeds a Schema.org `Event` JSON-LD block in `<head>`, targeting Google's ticket rich result. Key fields include `startDate` and `endDate` with local US timezone offsets (never UTC `Z`), `eventStatus: EventScheduled`, `eventAttendanceMode: OfflineEventAttendanceMode`, a `Place` with a full `PostalAddress`, and an `AggregateOffer` containing `lowPrice`, `highPrice`, and `priceCurrency` as strings — the exact shape Google's rich result documentation requires. The `offers.url` is an absolute canonical URL, and `availability` is `InStock`. This tells search engines the event is happening, where, when, and at what price range, which can unlock price-range display in SERPs and increase click-through rate.

### 4. What tradeoffs did you make?

The most deliberate tradeoff is showing the stub inventory prices in the static HTML rather than a loading skeleton. A skeleton would be slightly more honest about the data being stale, but it would also leave crawlers with an empty table and no pricing signal. Showing the stub prices is the right call for SEO, and the JavaScript fetch replaces them with live data within milliseconds for real users, so the user experience impact is negligible.

A secondary tradeoff is the `s-maxage=60` CDN cache on the inventory endpoint. Sixty seconds is short enough to feel fresh but long enough to meaningfully reduce origin load under traffic spikes. A more sophisticated implementation might use event-driven cache invalidation (purging the CDN entry whenever inventory changes) rather than a TTL, but that requires infrastructure beyond the scope of this assignment.

Tailwind CSS v4 is included in the stack but the current components use minimal utility classes. In a production implementation Tailwind would replace the global CSS reset and component `<style>` blocks entirely; the setup is in place for that without adding premature complexity.

### 5. What would you do with more time?

With more time I would add end-to-end tests using Playwright that verify the JSON-LD is present in `<head>`, the ticket table renders without JavaScript, and the inventory fetch updates the table with live data. I would also validate the structured data against Google's Rich Results Test programmatically in CI so a malformed JSON-LD block can never ship.

On the product side, I would expand the data layer to support multiple events and sport types, add a proper error boundary around the inventory fetch with a user-visible retry, and implement a `loading` state that disables the table during the fetch rather than replacing it abruptly. I would also look at whether the `minPrice` in the static HTML should be sourced from a slower-moving cache layer rather than baked in at build time, so that price floor updates propagate without a full rebuild.

---

## Audit results

### Lighthouse

Performance **99** · Accessibility **100** · Best Practices **96** · SEO **100**

FCP **0.7 s** · LCP **0.7 s** · TBT **0 ms** · CLS **0** · Speed Index **0.7 s**

![Lighthouse scores: Performance 99, Accessibility 100, Best Practices 96, SEO 100. FCP 0.7s, LCP 0.7s, TBT 0ms, CLS 0](./lighthouse.png)

### axe DevTools — WCAG 2.1 AA

Scanned with axe-core 4.10.3 against WCAG 2.1 AA and Best Practices rules. **0 automatic issues** found (0 critical, 0 serious, 0 moderate, 0 minor).

![axe DevTools showing 0 total issues against WCAG 2.1 AA](./axe-dev-tools.png)

### W3C Nu HTML Checker (vnu 26.4.1)

Both the index route and the event slug route pass with **no errors or warnings**.

![W3C Nu HTML Checker: Document checking completed. No errors or warnings to show.](./w3-nu-html-checker-01.png)

![W3C Nu HTML Checker: Document checking completed. No errors or warnings to show.](./w3-nu-html-checker-02.png)
