/*
 * Lijntekeningen (24 bij 24) bij vakken en onderdelen, op naam.
 * Een icoon toevoegen: zet de naam precies zoals hij op de pagina staat, met een SVG-pad.
 * Onderdelen zonder icoon worden gewoon als tekst getoond.
 */
export const vakiconen: Record<string, string> = {
	Rekenen:
		'M3.5 7h6M6.5 4v6M14.5 7h6M4.4 15.4l4.2 4.2M8.6 15.4l-4.2 4.2M14.5 17.5h6M17.5 14.4v.01M17.5 20.6v.01',
	Taal: 'M5 4h14a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-6.5L8 20.5v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7.5 8.5h9M7.5 12.2h5.5',
	Lezen:
		'M12 6.5C10 4.8 6.5 4.3 3 4.8v13.4c3.5-.5 7 0 9 1.8 2-1.8 5.5-2.3 9-1.8V4.8c-3.5-.5-7 0-9 1.7zM12 6.5V20',
	Spelling: 'M3 14.5 7.5 3.5l4.5 11M4.6 10.7h5.8M11.5 18l3 3 6.5-7.5',
	'Beeldende kunst':
		'M12 3a9 9 0 1 0 0 18c1.6 0 2.2-1.1 1.8-2.3-.5-1.5.4-2.9 2.1-2.9H18a3 3 0 0 0 3-3C21 7.3 17 3 12 3zM7.3 12.5v.01M9 8v.01M13.5 6.9v.01M17.2 10v.01',
	Muziek:
		'M9 17.5V5.7l11-2.4v12M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 15.3a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
	Drama:
		'M4 4c5 1.6 11 1.6 16 0v7.5c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5zM8 9.5h2.2M13.8 9.5H16M8.3 13.5c1.8 2.8 5.6 2.8 7.4 0z',
	Dans: 'M14.3 4.3a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0zM4.5 5.5l7.5 4 7.5-4M12 9.5v5.2L7 20.5M12 14.7l5 1.3 1.5 4.5',
	Basisvakken:
		'M4 20l1-4.5 11-11a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8l-11 11zM13.7 6.8l3.5 3.5',
	Daltonvisie:
		'M3 6l1.7 1.7L7.5 4.5M11 6h10M3 12l1.7 1.7 2.8-3.2M11 12h10M3 18l1.7 1.7 2.8-3.2M11 18h10',
	'Christelijke identiteit': 'M12 3v18M6.5 8.7h11',
	Pauzes:
		'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0zM3.8 9.7c5.2.8 9.9 5.5 10.5 10.5M9.8 3.8c.9 5 5.2 9.2 10.5 10',
	'initiatief te nemen':
		'M9.5 18.5h5M10.5 21.5h3M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.8.6 1.2 1.3 1.2 2.3h5.4c0-1 .4-1.7 1.2-2.3A6.5 6.5 0 0 0 12 2.5z',
	'samen te werken':
		'M11 7.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.5 19.5c0-3.7 2.3-6 5.5-6s5.5 2.3 5.5 6M19.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM17 14c2.8 0 4.5 2 4.5 5.5',
	'nieuwe mogelijkheden te ontdekken':
		'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM15.3 15.3l5.2 5.2',
	'te reflecteren op hun eigen ontwikkeling':
		'M20 12a8 8 0 1 1-2.3-5.7M20 3.5v4h-4M12 8v4.2l2.8 1.8'
};
