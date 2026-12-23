/*
 * Menu van de website (header en footer).
 *
 * Een gewoon menu-item toevoegen:  { label: 'Contact', route: '/contact' }
 * Een uitklapmenu toevoegen:       { label: 'Titel', items: [ { label: '...', route: '/...' } ] }
 *
 * `route` is de mapnaam onder src/routes, zonder schuine streep aan het eind.
 * Maak eerst de pagina aan; anders geeft `npm run check` een foutmelding.
 */
import { resolve } from '$app/paths';
import type { RouteId } from '$app/types';

export type Pagina = { label: string; route: Exclude<RouteId, `${string}[${string}`> };
export type Groep = { label: string; items: Pagina[] };

export const menu: (Pagina | Groep)[] = [
	{ label: 'Home', route: '/' },
	{
		label: 'Ons Wonderwijs',
		items: [
			{ label: 'Een dag bij ons op school', route: '/ons-wonderwijs/een-dag-bij-ons-op-school' },
			{ label: 'Onze speerpunten', route: '/ons-wonderwijs/onze-speerpunten' },
			{ label: 'Onze leerlingen', route: '/ons-wonderwijs/onze-leerlingen' }
		]
	}
];

/** Alle pagina's achter elkaar, voor de footer. */
export const paginas: Pagina[] = menu.flatMap((item) => ('items' in item ? item.items : [item]));

/** Link naar een pagina, ook goed als de website in een submap staat. */
export function href(route: Pagina['route']): string {
	const pad: string = resolve(route);
	return pad.endsWith('/') ? pad : `${pad}/`;
}
