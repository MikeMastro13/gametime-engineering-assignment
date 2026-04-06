# TypeScript Rules

## Type Definitions

All shared types live in `src/types/event.ts`. Import from there — never redefine inline.

```typescript
type Venue = {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

type Event = {
  slug: string;
  name: string;
  homeTeam: string;
  awayTeam: string;
  sport: string;
  league: string;
  startDate: string;   // ISO-8601
  endDate: string;     // ISO-8601
  venue: Venue;
  description: string;
  minPrice: number;
  maxPrice: number;
}

type Ticket = {
  id: string;
  section: string;
  row: string;
  quantity: number;
  price: number;
  listingType: 'standard' | 'deal' | 'obstructed';
}
```

## Code Quality

- Strict mode — no `any`, no non-null assertions without an explanatory comment
- No dead code, no commented-out blocks
- No `console.log` in production paths
- PascalCase for components, camelCase for variables, kebab-case for files
- Each component has a single clear responsibility
- Prop types defined inline or imported from `src/types/event.ts`

## Checks

Run before marking any task done:

```bash
npx tsc --noEmit
```

Zero errors required.