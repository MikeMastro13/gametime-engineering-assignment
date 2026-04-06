export type Venue = {
	name: string;
	address: string;
	city: string;
	state: string;
	zip: string;
};

export type Event = {
	slug: string;
	name: string;
	homeTeam: string;
	awayTeam: string;
	sport: string;
	league: string;
	startDate: string; // ISO-8601
	endDate: string; // ISO-8601
	venue: Venue;
	description: string;
	minPrice: number;
	maxPrice: number;
};

export type Ticket = {
	id: string;
	section: string;
	row: string;
	quantity: number;
	price: number;
	listingType: 'standard' | 'deal' | 'obstructed';
};
