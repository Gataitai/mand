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
	/** Waar de lineaal stopt, en waar tafelblad en tafelpoten zijn; `null` als er geen val is. */
	val: { af: number; tafel: number; voet: number } | null;
	/** Hoe ver de penseelstreek uitslingert. */
	uitslag: number;
};

export type Lijn = {
	recht: string;
	streepjes: string;
	penseel: string;
	begin: number;
	eind: number;
	/** Waar de reiziger valt, en waar hij op het tafelblad verder gaat. */
	afzet: number;
	landing: number;
	sprong: boolean;
	/** Punten op de streek, van boven naar beneden. */
	penseelPunten: Punt[];
	/** Afstand langs de streek, per punt. */
	penseelLengtes: number[];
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
	const sprong = m.val !== null && m.ochtend.length > 0;

	// Zonder middag loopt de rechte lijn door tot het einde van de dag.
	const afzet = sprong ? m.val!.af : m.middag.length ? begin : eind;
	const landing = sprong ? m.val!.tafel : afzet;

	const recht = m.ochtend.length ? `M${getal(x)} ${getal(begin)}V${getal(afzet)}` : '';
	let streepjes = '';
	if (recht) {
		for (let y = begin + 12, i = 1; y <= afzet - 4; y += 12, i++) {
			streepjes += `M${getal(x)} ${getal(y)}h${i % 5 ? 5 : 9}`;
		}
	}

	// De penseelstreek slingert van de tafel en van stip naar stip. Elke golf heeft dezelfde S-vorm, zodat de
	// streek zonder knikken doorloopt.
	const streken: Kromme[] = [];
	// Tussen de tafelpoten eerst recht omlaag.
	const voet = sprong ? m.val!.voet : 0;
	if (sprong) {
		const d = (voet - landing) / 3;
		streken.push([p(x, landing), p(x, landing + d), p(x, voet - d), p(x, voet)]);
	}
	const haltes =
		sprong || m.middag.length ? [...(sprong ? [voet] : []), ...m.middag, ...m.einde] : [];
	for (let i = 1; i < haltes.length; i++) {
		const golven = Math.max(1, Math.round((haltes[i] - haltes[i - 1]) / 180));
		const d = (haltes[i] - haltes[i - 1]) / golven;
		for (let g = 0; g < golven; g++) {
			const y = haltes[i - 1] + d * g;
			streken.push([
				p(x, y),
				// De eerste golf sluit aan op het rechte stuk.
				p(sprong && streken.length === 1 ? x : x + m.uitslag, y + d / 3),
				p(x - m.uitslag, y + (d * 2) / 3),
				p(x, y + d)
			]);
		}
	}

	const penseelPunten = bemonster(streken);
	return {
		recht,
		streepjes,
		penseel: pad(streken),
		begin,
		eind,
		afzet,
		landing,
		sprong,
		penseelPunten,
		penseelLengtes: meetLengtes(penseelPunten),
	};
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
