import type { APIRoute } from 'astro';
import { getInventoryBySlug } from '../../../data/events';

export const prerender = false;

export const GET: APIRoute = ({ params }) => {
	const { slug } = params;

	if (!slug) {
		return new Response(JSON.stringify({ error: 'Missing slug' }), {
			status: 400,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const inventory = getInventoryBySlug(slug);

	if (!inventory) {
		return new Response(JSON.stringify({ error: 'Event not found', slug }), {
			status: 404,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	return new Response(JSON.stringify(inventory), {
		status: 200,
		headers: {
			'Content-Type': 'application/json',
			'Cache-Control': 's-maxage=60, stale-while-revalidate=300',
		},
	});
};
