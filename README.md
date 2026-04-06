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

The page uses an **SSG shell + CSR data hydration** pattern that maps each piece of data to the rendering model that fits its volatility. Event metadata — team names, date, venue, and the price floor used in the page title and JSON-LD — changes rarely and is rendered at build time via Astro's `prerender = true` flag. A CDN can serve that HTML without ever reaching the origin, giving the best possible TTFB.

Ticket inventory is intentionally CSR. Listings sell out, prices shift, and new seats appear on the order of seconds during high-demand events — the inventory fetch runs in the browser on every page load so buyers always see current data. The `/api/inventory/[slug]` endpoint is SSR (rendered per request), but the browser is the one calling it; that `DOMContentLoaded` fetch is client-side rendering. Pure SSR — rendering the full page server-side on each request with live inventory — would prevent CDN caching entirely and increase TTFB dramatically without improving data freshness for the user. The `Cache-Control: s-maxage=60, stale-while-revalidate=300` on the API route adds a short CDN layer to absorb traffic bursts; it is intentionally brief so inventory stays fresh.

### 2. What does a crawler receive when it visits this page?

A crawler — Googlebot, Bingbot, or any other HTTP client — receives a complete, fully-rendered HTML document with no JavaScript required to read any meaningful content. The document includes: the event `<h1>`, a `<time>` element with a valid ISO-8601 `datetime` attribute, an `<address>` block with venue name and city, a full ticket list pre-populated from the stub inventory data, and the JSON-LD structured data block inside `<head>`. There is a `<noscript>` message inside the ticket section for non-JS clients. Nothing critical is deferred to client-side JavaScript.

### 3. What structured data is included and what signals does it send?

The page embeds a Schema.org `Event` JSON-LD block in `<head>`, targeting Google's ticket rich result. Key fields include `startDate` and `endDate` with local US timezone offsets (never UTC `Z`), `eventStatus: EventScheduled`, `eventAttendanceMode: OfflineEventAttendanceMode`, a `Place` with a full `PostalAddress`, and an `AggregateOffer` containing `lowPrice`, `highPrice`, and `priceCurrency` as strings — the exact shape Google's rich result documentation requires. The `offers.url` is an absolute canonical URL, and `availability` is `InStock`. This tells search engines the event is happening, where, when, and at what price range, which can unlock price-range display in SERPs and increase click-through rate.

### 4. What tradeoffs did you make?

The most deliberate tradeoff is showing stub inventory prices in the static HTML rather than a loading skeleton. A skeleton would be slightly more honest about the data being stale, but it would also leave crawlers with an empty list and no pricing signal. Showing the stub prices is the right call for SEO, and the JavaScript fetch replaces them with live data within milliseconds for real users, so the user experience impact is negligible.

A secondary tradeoff is the `s-maxage=60` CDN cache on the inventory endpoint. Sixty seconds is short enough to feel fresh but long enough to meaningfully reduce origin load under traffic spikes. A more sophisticated implementation might use event-driven cache invalidation (purging the CDN entry whenever inventory changes) rather than a TTL, but that requires infrastructure beyond the scope of this assignment.

### 5. What would you do with more time?

With more time I would add end-to-end tests using Playwright that verify the JSON-LD is present in `<head>`, the ticket list renders without JavaScript, and the inventory fetch updates it with live data. I would also validate the structured data against Google's Rich Results Test programmatically in CI so a malformed JSON-LD block can never ship.

On the product side, I would expand the data layer to support multiple events and sport types, add a proper error boundary around the inventory fetch with a user-visible retry, and implement a `loading` state that disables the table during the fetch rather than replacing it abruptly. I would also look at whether the `minPrice` in the static HTML should be sourced from a slower-moving cache layer rather than baked in at build time, so that price floor updates propagate without a full rebuild.

---

## Audit results

### Lighthouse

![Lighthouse scores: Performance 99, Accessibility 100, Best Practices 96, SEO 100. FCP 0.7s, LCP 0.7s, TBT 0ms, CLS 0](./lighthouse.png)

### axe DevTools — WCAG 2.1 AA

Scanned with axe-core 4.10.3 against WCAG 2.1 AA and Best Practices rules. **0 automatic issues** found (0 critical, 0 serious, 0 moderate, 0 minor).

![axe DevTools showing 0 total issues against WCAG 2.1 AA](./axe-dev-tools.png)

### W3C Nu HTML Checker (vnu 26.4.1)

Both the index route and the event slug route pass with **no errors or warnings**.

![W3C Nu HTML Checker: Document checking completed. No errors or warnings to show.](./w3-nu-html-checker-01.png)

![W3C Nu HTML Checker: Document checking completed. No errors or warnings to show.](./w3-nu-html-checker-02.png)
