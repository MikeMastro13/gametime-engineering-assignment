# API Rules

## Inventory Endpoint

File: `src/pages/api/inventory/[slug].ts`

### No prerender export

This route is SSR. Do not add `export const prerender = true`.

### Pattern

```typescript
import type { APIRoute } from 'astro';
import { getInventoryBySlug } from '../../../data/events';

export const GET: APIRoute = async ({ params }) => {
  const { slug } = params;
  const inventory = getInventoryBySlug(slug!);

  if (!inventory) {
    return new Response(JSON.stringify({ error: 'Event not found', slug }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify(inventory), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 's-maxage=60, stale-while-revalidate=300'
    }
  });
};
```

### Required headers

```
Content-Type: application/json
Cache-Control: s-maxage=60, stale-while-revalidate=300
```

- `s-maxage=60` — CDN caches for 60 seconds
- `stale-while-revalidate=300` — CDN serves stale while revalidating for up to 5 minutes

### Response shape

- `200` — `Ticket[]` array (from `src/types/event.ts`)
- `404` — `{ error: string, slug: string }`

### Only handle GET

No POST, PUT, DELETE. Export only `GET`.