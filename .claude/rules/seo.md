# SEO Rules

## Semantic HTML

Every crawler-critical element must be present in static HTML — before any JavaScript executes.

### Required structure

```html
<article>
	<h1>{AwayTeam} vs. {HomeTeam} Tickets</h1>
	<time datetime="2025-03-20T19:30:00-07:00">Thursday, March 20, 2025 · 7:30 PM PT</time>
	<address>
		<span>{VenueName}</span>
		<span>{City}, {State}</span>
	</address>

	<section aria-label="Tickets">
		<h2>Available Tickets</h2>
		<p>Tickets from <strong>${minPrice}</strong></p>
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
					<!-- static rows from stub data -->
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

- `<h1>` exactly once — contains team names + "Tickets"
- `<h2>` for "Available Tickets" — follows `<h1>` in document order, no skipped levels
- `<time datetime="...">` must have a valid ISO-8601 value
- Ticket table must be in static HTML — never created by JavaScript
- `<noscript>` must be a sibling of `#ticket-grid` inside `<section aria-label="Tickets">`
- Never use `<div>` where a semantic element exists

## Head Tags

### Title format

```
{AwayTeam} vs. {HomeTeam} Tickets | {Month Day, Year} | {Venue} | GameTime
```

Keep under 60 characters. Always end with `| GameTime`.

### Meta description format

```
Buy {AwayTeam} vs. {HomeTeam} tickets for {Date} at {Venue}. Prices from ${minPrice}. Fast mobile checkout on GameTime.
```

Keep under 155 characters.

### Required tags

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

## JSON-LD Structured Data

Target: Google's **ticket rich result** (price ranges shown in SERPs).

### Required shape

```json
{
	"@context": "https://schema.org",
	"@type": "Event",
	"name": "Lakers vs. Warriors",
	"description": "...",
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

### Field rules

| Field                    | Rule                                                              |
| ------------------------ | ----------------------------------------------------------------- |
| `startDate`              | ISO-8601 with local timezone offset — never UTC `Z` for US events |
| `endDate`                | Estimate +2.5 hours for NBA if unknown                            |
| `eventStatus`            | Always `EventScheduled` unless cancelled/postponed                |
| `eventAttendanceMode`    | Always `OfflineEventAttendanceMode` for in-person                 |
| `lowPrice` / `highPrice` | Strings, not numbers                                              |
| `availability`           | `InStock` when tickets exist                                      |
| `offers.url`             | Must be absolute canonical URL                                    |

### Rendering

```astro
<script type="application/ld+json" set:html={JSON.stringify(structuredData, null, 2)} />
```

- Must be in `<head>` — use `<Fragment slot="head">` in the component
- `set:html` bypasses Astro's auto-escaping — correct for JSON-LD
- `JSON.stringify(data, null, 2)` — pretty-printed for source readability

### Common mistakes to avoid

- `@type: "SportsEvent"` — use `"Event"`
- `lowPrice` as a number — must be a string
- Omitting `priceCurrency` — required for rich results
- Relative `offers.url` — must be absolute
- JSON-LD in `<body>` — must be in `<head>`
- JavaScript-injected JSON-LD — must be static HTML
