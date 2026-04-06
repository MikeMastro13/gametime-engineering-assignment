import type { Event, Ticket } from '../types/event';

export const events: Event[] = [
	{
		slug: 'lakers-vs-warriors-march-20',
		name: 'Lakers vs. Warriors',
		homeTeam: 'Lakers',
		awayTeam: 'Warriors',
		sport: 'Basketball',
		league: 'NBA',
		startDate: '2025-03-20T19:30:00-07:00',
		endDate: '2025-03-20T22:00:00-07:00',
		venue: {
			name: 'Crypto.com Arena',
			address: '1111 S Figueroa St',
			city: 'Los Angeles',
			state: 'CA',
			zip: '90015',
		},
		description:
			'Watch the Golden State Warriors take on the Los Angeles Lakers at Crypto.com Arena in a marquee NBA matchup.',
		minPrice: 45,
		maxPrice: 380,
	},
];

const inventory: Record<string, Ticket[]> = {
	'lakers-vs-warriors-march-20': [
		{
			id: 't1',
			section: 'Floor A',
			row: '1',
			quantity: 2,
			price: 380,
			listingType: 'standard',
		},
		{
			id: 't2',
			section: 'Floor B',
			row: '3',
			quantity: 4,
			price: 320,
			listingType: 'standard',
		},
		{
			id: 't3',
			section: 'Floor A',
			row: '5',
			quantity: 2,
			price: 280,
			listingType: 'standard',
		},
		{ id: 't4', section: '114', row: 'C', quantity: 2, price: 180, listingType: 'standard' },
		{ id: 't5', section: '115', row: 'B', quantity: 4, price: 155, listingType: 'deal' },
		{ id: 't6', section: '116', row: 'F', quantity: 2, price: 140, listingType: 'standard' },
		{ id: 't7', section: '117', row: 'A', quantity: 3, price: 120, listingType: 'deal' },
		{ id: 't8', section: '118', row: 'D', quantity: 2, price: 135, listingType: 'standard' },
		{ id: 't9', section: '318', row: 'G', quantity: 4, price: 80, listingType: 'standard' },
		{ id: 't10', section: '319', row: 'H', quantity: 2, price: 65, listingType: 'obstructed' },
		{ id: 't11', section: '321', row: 'J', quantity: 4, price: 55, listingType: 'standard' },
		{ id: 't12', section: '322', row: 'K', quantity: 2, price: 45, listingType: 'obstructed' },
	],
};

export function getEventBySlug(slug: string): Event | undefined {
	return events.find((e) => e.slug === slug);
}

export function getInventoryBySlug(slug: string): Ticket[] | undefined {
	return inventory[slug];
}
