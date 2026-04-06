# Gametime Engineering Assignment

A performant, crawl-safe event page for a ticket marketplace, demonstrating SSG/SSR hybrid rendering, semantic HTML, and structured data for organic search.

## Stack

- **Framework**: Astro 6 with `@astrojs/node` adapter (standalone mode)
- **Language**: TypeScript strict
- **Package manager**: pnpm
- **Styling**: Tailwind CSS v4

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

## 1. What rendering model did you choose and why?

The page uses an SSG shell + CSR data hydration pattern. Event metadata (team names, date, venue) changes rarely, so it is rendered at build time via Astro's `prerender = true` flag. A CDN can serve that HTML without touching the origin, giving the best possible TTFB. Pricing is excluded from the static build and from JSON-LD since it shifts frequently enough to warrant CSR.

Ticket inventory is intentionally CSR. Listings sell out and prices shift on the order of seconds, so the inventory fetch runs in the browser on every page load. Pure SSR would prevent CDN caching entirely and increase TTFB without improving freshness.

## 2. What does a crawler receive when it visits this page?

A complete, fully rendered HTML document with no JavaScript required to read meaningful content. This includes the event `h1`, a `time` element with a valid `datetime` attribute, an `address` block with venue name and city, a pre-populated ticket list from stub inventory data, and a JSON-LD block in `head`. A `noscript` message is included inside the ticket section for non-JS clients.

## 3. What structured data is included and what signals does it send?

The page embeds a Schema.org `Event` JSON-LD block in `head`, targeting Google's ticket rich result. Key fields include `startDate` and `endDate` with local US timezone offsets (not UTC), `eventStatus: EventScheduled`, `eventAttendanceMode: OfflineEventAttendanceMode`, a `Place` with a full `PostalAddress`, and an `AggregateOffer` with `priceCurrency`, `availability: InStock`, and an absolute canonical `url`. Price fields are intentionally omitted — they are baked at build time from stub inventory and would go stale as tickets sell and prices shift.

## 4. What tradeoffs did you make?

The main tradeoff is showing stub inventory prices in the static HTML rather than a loading skeleton. A skeleton would be more honest about staleness, but it would leave crawlers with an empty list and no pricing signal. The stub approach is the right call for SEO, and the JavaScript fetch replaces those prices with live data within milliseconds, so the user experience impact is negligible.

## 5. What would you do with more time?

Add Playwright tests verifying that JSON-LD is present in `head`, the ticket list renders without JavaScript, and the inventory fetch updates it with live data. Validate structured data against a schema linter in CI so a malformed JSON-LD block can never ship.

Accessibility testing would also be covered via Playwright using axe-core, catching missing ARIA labels, contrast issues, and keyboard navigation gaps before they ship.

On the product side: support multiple events and sport types, add an error boundary around the inventory fetch with a visible retry, and implement a loading state that disables the table during the fetch rather than replacing it abruptly.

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
