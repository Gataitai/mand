/*
 * De schooldag, in volgorde van vroeg naar laat.
 *
 * Een tijd toevoegen: zet een extra blok op de juiste plek in de lijst. De slinger op de
 * pagina "Een dag bij ons op school" wordt vanzelf langer.
 * Alleen `titel` en `dagdeel` zijn verplicht. Het dagdeel bepaalt in welk vlak een moment
 * komt. `einde: true` markeert het einde van de dag: dat staat los onder de middag.
 */
export type Moment = {
	tijd?: string;
	titel: string;
	tekst?: string;
	onderdelen?: string[];
	dagdeel: 'ochtend' | 'middag';
	einde?: boolean;
};

/** Staat naast de eerste tijd, boven het ochtendvlak. */
export const beginTitel = 'Begin van de dag';

export const momenten: Moment[] = [
	{
		tijd: '8.30',
		titel: 'De ochtend',
		tekst:
			'In de ochtend ligt de nadruk op de basisvakken, zoals rekenen, taal, lezen en spelling. Vanuit onze daltonvisie leren kinderen zelfstandig werken, samenwerken, keuzes maken en verantwoordelijkheid nemen voor hun eigen leerproces. Vanuit onze christelijke identiteit besteden we aandacht aan geloof, respect en het omzien naar elkaar. Tijdens de pauzes is er ruimte voor ontspanning, beweging en ontmoeting.',
		// PLACEHOLDER: AANVULLENDE TEKST OCHTEND
		onderdelen: ['Basisvakken', 'Daltonvisie', 'Christelijke identiteit', 'Pauzes'],
		dagdeel: 'ochtend'
	},
	// PLACEHOLDER: EXTRA TIJDEN
	// Voorbeeld: { tijd: '10.15', titel: 'Pauze', tekst: 'Korte uitleg.', dagdeel: 'ochtend' },
	{
		titel: 'Een middag vol creativiteit',
		tekst:
			'Iedere middag staat bij ons in het teken van creatieve ontwikkeling. De kinderen werken groepsdoorbrekend in onze speciaal ingerichte kunstlokalen, waar zij aan de slag gaan met beeldende kunst, muziek, drama en dans.',
		onderdelen: ['Beeldende kunst', 'Muziek', 'Drama', 'Dans'],
		dagdeel: 'middag'
	},
	{
		tijd: '14.00',
		titel: 'Einde van de schooldag',
		dagdeel: 'middag',
		einde: true
	}
];

const tijden = momenten.flatMap((moment) => moment.tijd ?? []);

/** Eerste en laatste tijd van de dag. */
export const begintijd = tijden[0];
export const eindtijd = tijden[tijden.length - 1];
