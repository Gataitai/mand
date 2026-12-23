/*
 * De kernwaarden, gebruikt op de homepagina en op "Onze speerpunten".
 * `zin` staat op de achterkant van de badge, `tekst` op de pagina "Onze speerpunten".
 * Een waarde toevoegen: kopieer een blok en kies een eigen badge (afbeelding) en icoon.
 */
import badgeEigenaarschap from '#lib/assets/badge-eigenaarschap.webp';
import badgeVerbinding from '#lib/assets/badge-verbinding.webp';
import badgeVerwondering from '#lib/assets/badge-verwondering.webp';
import icoonEigenaarschap from '#lib/assets/icoon-eigenaarschap.svg?raw';
import icoonVerbinding from '#lib/assets/icoon-verbinding.svg?raw';
import icoonVerwondering from '#lib/assets/icoon-verwondering.svg?raw';

export type Kernwaarde = {
	naam: string;
	zin: string;
	tekst: string;
	badge: { beeld: string; breedte: number; hoogte: number };
	icoon: string;
	/** Kleur van het vlak. */
	kleur: string;
	/** Kleur van naam en icoon. */
	inkt: string;
};

export const kernwaarden: Kernwaarde[] = [
	{
		naam: 'Eigenaarschap',
		zin: 'Kinderen maken zelf keuzes, stellen doelen en groeien in zelfvertrouwen.',
		tekst:
			'Wij stimuleren kinderen om verantwoordelijkheid te nemen voor hun eigen leerproces. Ze leren zelfstandig keuzes maken, doelen stellen en reflecteren op hun ontwikkeling. Zo groeien kinderen in zelfvertrouwen en zelfstandigheid.',
		// PLACEHOLDER: AANVULLENDE TEKST EIGENAARSCHAP
		badge: { beeld: badgeEigenaarschap, breedte: 424, hoogte: 394 },
		icoon: icoonEigenaarschap,
		kleur: 'var(--kleur-vlak)',
		inkt: 'var(--kleur-eigenaarschap)'
	},
	{
		naam: 'Verbinding',
		zin: 'Samen leren we met en van elkaar, en ieder kind mag zichzelf zijn.',
		tekst:
			'Wij geloven in de kracht van samen. Vanuit onze christelijke identiteit hebben we oog voor elkaar, respecteren we verschillen en leren we met en van elkaar. We creëren een veilige omgeving waarin ieder kind zichzelf mag zijn.',
		badge: { beeld: badgeVerbinding, breedte: 433, hoogte: 397 },
		icoon: icoonVerbinding,
		kleur: 'var(--kleur-vlak-zacht)',
		inkt: 'var(--kleur-verbinding)'
	},
	{
		naam: 'Verwondering',
		zin: 'Door te ontdekken en te creëren ontwikkelen kinderen hun talenten.',
		tekst:
			'Wij prikkelen de nieuwsgierigheid en verbeeldingskracht van kinderen. Door te ontdekken, onderzoeken, experimenteren en creëren krijgen kinderen de ruimte om hun talenten te ontwikkelen. Met kunst, muziek, drama en dans maken we leren betekenisvol en inspirerend.',
		badge: { beeld: badgeVerwondering, breedte: 437, hoogte: 395 },
		icoon: icoonVerwondering,
		kleur: 'var(--kleur-vlak-warm)',
		inkt: 'var(--kleur-verwondering)'
	}
];
