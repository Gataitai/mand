/* De vorm van de dagslinger: rekent uit gemeten posities de lijnen en de sprong uit. */

export type Punt = { x: number; y: number };
type Kromme = [Punt, Punt, Punt, Punt];

export type Maten = {
	/** Midden van de linkerkolom. */
	x: number;
	/** Hoogtes van de stippen. */
	ochtend: number[];
	middag: number[];
	einde: number[];
	/** Boven- en onderkant van de open strook; `null` als er geen sprong is. */
	strook: { boven: number; onder: number } | null;
	/** Hoe ver de boog naar rechts gaat. */
	bereik: number;
	/** Hoe ver de penseelstreek uitslingert. */
	uitslag: number;
};

export type Lijn = {
	recht: string;
	streepjes: string;
	boog: string;
	penseel: string;
	begin: number;
	eind: number;
	/** Waar de sprong begint en landt. */
	afzet: number;
	landing: number;
	sprong: boolean;
	/** Punten op de boog en op de streek, van boven naar beneden. */
	boogPunten: Punt[];
	penseelPunten: Punt[];
	/** Afstand langs de streek, per punt. */
	penseelLengtes: number[];
	/** Hoogte van de eerste stip van de middag. */
	middag: number;
};

const p = (x: number, y: number): Punt => ({ x, y });
const getal = (n: number) => Math.round(n * 10) / 10;
const xy = ({ x, y }: Punt) => `${getal(x)} ${getal(y)}`;

const pad = (krommen: Kromme[]) =>
	krommen.length
		? `M${xy(krommen[0][0])}` + krommen.map(([, a, b, c]) => `C${xy(a)} ${xy(b)} ${xy(c)}`).join('')
		: '';

function bemonster(krommen: Kromme[], stappen = 32): Punt[] {
	return krommen.flatMap(([a, b, c, d], k) =>
		Array.from({ length: stappen + 1 }, (_, i) => {
			const t = i / stappen;
			const s = 1 - t;
			const [wa, wb, wc, wd] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
			return p(
				wa * a.x + wb * b.x + wc * c.x + wd * d.x,
				wa * a.y + wb * b.y + wc * c.y + wd * d.y
			);
		}).slice(k ? 1 : 0)
	);
}

export function maakLijn(m: Maten): Lijn {
	const { x } = m;
	const alle = [...m.ochtend, ...m.middag, ...m.einde];
	const begin = alle[0] ?? 0;
	const eind = alle[alle.length - 1] ?? 0;
	const sprong = m.strook !== null && m.ochtend.length > 0 && m.middag.length > 0;

	// Zonder middag loopt de rechte lijn door tot het einde van de dag.
	const afzet = sprong ? m.strook!.boven + (m.strook!.onder - m.strook!.boven) * 0.7 : m.middag.length ? begin : eind;
	const landing = sprong ? m.strook!.onder - (m.strook!.onder - m.strook!.boven) * 0.22 : afzet;

	const recht = m.ochtend.length ? `M${getal(x)} ${getal(begin)}V${getal(afzet)}` : '';
	let streepjes = '';
	if (recht) {
		for (let y = begin + 12, i = 1; y <= afzet - 4; y += 12, i++) {
			streepjes += `M${getal(x)} ${getal(y)}h${i % 5 ? 5 : 9}`;
		}
	}

	// De sprong: afzetten in de strook, met een boog eroverheen en rechts landen.
	const plas = p(x + m.bereik, landing);
	const bogen: Kromme[] = [];
	if (sprong) {
		const { boven, onder } = m.strook!;
		const top = boven + (onder - boven) * 0.15;
		// Hoogte van de stuurpunten, zodat het hoogste punt van de boog op `top` ligt.
		const stuur = (top - (afzet + landing) / 8) / 0.75;
		bogen.push([p(x, afzet), p(x + m.bereik * 0.25, stuur), p(x + m.bereik * 0.75, stuur), plas]);
	}

	// De penseelstreek slingert van stip naar stip. Elke golf heeft dezelfde S-vorm, zodat de
	// streek zonder knikken doorloopt.
	const streken: Kromme[] = [];
	if (sprong) {
		// Van de verfplas terug naar de linkerkolom, boven het middagvlak langs.
		streken.push([
			plas,
			p(x + m.bereik * 0.35, landing + 2),
			p(x - m.uitslag * 0.9, m.strook!.onder - 10),
			p(x, m.middag[0])
		]);
	}
	const haltes = m.middag.length ? [...m.middag, ...m.einde] : [];
	for (let i = 1; i < haltes.length; i++) {
		const golven = Math.max(1, Math.round((haltes[i] - haltes[i - 1]) / 180));
		const d = (haltes[i] - haltes[i - 1]) / golven;
		for (let g = 0; g < golven; g++) {
			const y = haltes[i - 1] + d * g;
			streken.push([
				p(x, y),
				p(x + m.uitslag, y + d / 3),
				p(x - m.uitslag, y + (d * 2) / 3),
				p(x, y + d)
			]);
		}
	}

	const penseelPunten = bemonster(streken);
	return {
		recht,
		streepjes,
		boog: pad(bogen),
		penseel: pad(streken),
		begin,
		eind,
		afzet,
		landing,
		sprong,
		boogPunten: bemonster(bogen),
		penseelPunten,
		penseelLengtes: meetLengtes(penseelPunten),
		middag: m.middag[0] ?? eind
	};
}

/**
 * Het punt op de boog na een deel `t` (0 tot 1) van de vlucht. De punten liggen op gelijke
 * tijdstappen, dus bovenin gaat het vanzelf langzamer, zoals bij een echte sprong.
 */
export function puntOpBoog(punten: Punt[], t: number): Punt {
	const plek = (punten.length - 1) * Math.min(1, Math.max(0, t));
	const i = Math.min(punten.length - 2, Math.floor(plek));
	const deel = plek - i;
	const [a, b] = [punten[i], punten[i + 1]];
	return p(a.x + (b.x - a.x) * deel, a.y + (b.y - a.y) * deel);
}

/** Per punt de afstand langs de lijn vanaf het begin. */
function meetLengtes(punten: Punt[]): number[] {
	let som = 0;
	return punten.map((punt, i) => {
		if (i) som += Math.hypot(punt.x - punten[i - 1].x, punt.y - punten[i - 1].y);
		return som;
	});
}

/** Zoekt `waarde` in een oplopende rij en geeft de bijbehorende waarde uit `naar`. */
function vertaal(rij: number[], naar: number[], waarde: number): number {
	if (!rij.length) return 0;
	const i = rij.findIndex((n) => n >= waarde);
	if (i === 0) return naar[0];
	if (i < 0) return naar[naar.length - 1];
	const deel = (waarde - rij[i - 1]) / (rij[i] - rij[i - 1] || 1);
	return naar[i - 1] + (naar[i] - naar[i - 1]) * deel;
}

/** Hoe ver langs de penseelstreek je bent op hoogte `y`. */
export const lengteOpHoogte = (l: Lijn, y: number) =>
	vertaal(
		l.penseelPunten.map((punt) => punt.y),
		l.penseelLengtes,
		y
	);

/** Het punt op de penseelstreek na `lengte` pixels. */
export const puntOpStreek = (l: Lijn, lengte: number): Punt => ({
	x: vertaal(l.penseelLengtes, l.penseelPunten.map((punt) => punt.x), lengte),
	y: vertaal(l.penseelLengtes, l.penseelPunten.map((punt) => punt.y), lengte)
});
