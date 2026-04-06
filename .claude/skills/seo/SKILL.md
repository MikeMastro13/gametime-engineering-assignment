# SEO Skill

Invoke this skill before writing any JSON-LD, head tags, semantic HTML, or making decisions about what crawlers receive.

## JSON-LD for Event Pages

Target schema: `Event` with `AggregateOffer`. This is what triggers Google's ticket rich result — price ranges shown directly in SERPs.

### Complete shape

```json
{
	"@context": "https://schema.org",
	"@type": "Event",
	"name": "Lakers vs. Warriors",
	"description": "Watch the Lakers take on the Warriors at Crypto.com Arena. Buy tickets on GameTime.",
	"startDate": "2025-03-20T19:30:00-07:00",
	"endDate": "2025-03-20T22:00:00-07:00",
	"eventStatus": "https://schema.org/EventScheduled",
	"eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
	"location": {
		"@type": "Place",
		"name": "Crypto.com Arena",
		"address": {
			"@type": "PostalAddress",
			"streetAddress": "1111 S Figueroa St",
			"addressLocality": "Los Angeles",
			"addressRegion": "CA",
			"postalCode": "90015",
			"addressCountry": "US"
		}
	},
	"organizer": {
		"@type": "Organization",
		"name": "NBA",
		"url": "https://www.nba.com"
	},
	"offers": {
		"@type": "AggregateOffer",
		"lowPrice": "45",
		"highPrice": "380",
		"priceCurrency": "USD",
		"availability": "https://schema.org/InStock",
		"url": "https://gametime.co/events/lakers-vs-warriors-march-20",
		"validFrom": "2024-10-01T00:00:00-07:00"
	}
}
```

### Critical field rules

| Field                    | Rule                                                              |
| ------------------------ | ----------------------------------------------------------------- |
| `@type`                  | `"Event"` — not `"SportsEvent"`                                   |
| `startDate`              | ISO-8601 with local timezone offset — never UTC `Z` for US events |
| `endDate`                | Include always — estimate +2.5h for NBA if unknown                |
| `lowPrice` / `highPrice` | Must be **strings** — `"45"` not `45`                             |
| `priceCurrency`          | Required for rich results                                         |
| `offers.url`             | Must be an **absolute** URL                                       |
| Placement                | Must be in `<head>` — use `<Fragment slot="head">`                |
| Injection                | Use Astro's `set:html` — not JavaScript                           |

### How to render in Astro

```astro
---
// StructuredData.astro
import type { Event, Ticket } from '../types/event';

interface Props {
	event: Event;
	inventory: Ticket[];
}

const { event, inventory } = Astro.props;
const prices = inventory.map((t) => t.price);
const lowPrice = String(Math.min(...prices));
const highPrice = String(Math.max(...prices));

const structuredData = {
	'@context': 'https://schema.org',
	'@type': 'Event',
	name: event.name,
	// ... full shape
	offers: {
		'@type': 'AggregateOffer',
		lowPrice: lowPrice,
		highPrice: highPrice,
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock',
		url: `https://gametime.co/events/${event.slug}`,
		validFrom: '2024-10-01T00:00:00-07:00',
	},
};
---

<Fragment slot="head">
	<script type="application/ld+json" set:html={JSON.stringify(structuredData, null, 2)} />
</Fragment>
```

## Semantic HTML Requirements

### Document structure

```html
<article>
	<h1>{AwayTeam} vs. {HomeTeam} Tickets</h1>
	<time datetime="2025-03-20T19:30:00-07:00">Thursday, March 20, 2025 · 7:30 PM PT</time>
	<address>
		<span>Crypto.com Arena</span>
		<span>Los Angeles, CA</span>
	</address>
	<section aria-label="Tickets">
		<h2>Available Tickets</h2>
		<p>Tickets from <strong>$45</strong></p>
		<div id="ticket-grid">
			<table>
				<thead>
					<tr>
						<th scope="col">Section</th>
						<th scope="col">Row</th>
						<th scope="col">Qty</th>
						<th scope="col">Price</th>
					</tr>
				</thead>
				<tbody>
					<!-- static rows -->
				</tbody>
			</table>
		</div>
		<noscript>
			<p>
				Ticket prices shown above are updated regularly. Enable JavaScript for real-time
				availability.
			</p>
		</noscript>
	</section>
</article>
```

### Rules

- One `<h1>` per page
- `<time datetime>` must be valid ISO-8601
- Ticket table must be in static HTML
- `<noscript>` is a sibling of `#ticket-grid`
- No skipped heading levels

## Head Tags

### Title

```
{AwayTeam} vs. {HomeTeam} Tickets | {Month Day, Year} | {Venue} | GameTime
```

### Meta description

```
Buy {AwayTeam} vs. {HomeTeam} tickets for {Date} at {Venue}. Prices from ${minPrice}. Fast mobile checkout on GameTime.
```

### All required tags

```html
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>...</title>
<meta name="description" content="..." />
<link rel="canonical" href="https://gametime.co/events/{slug}" />
<meta property="og:title" content="..." />
<meta property="og:description" content="..." />
<meta property="og:type" content="website" />
<meta property="og:url" content="..." />
```

## Validation

After implementing, verify at:
`https://search.google.com/test/rich-results`

Paste the page URL or raw HTML. Confirm the `Event` rich result type is detected with `lowPrice` and `highPrice` visible.
