/* De verf die over het middagvlak stroomt: rekent per moment de rand van de verf uit. */

const klem = (n: number) => Math.min(1, Math.max(0, n));
/* Vaste 'toevalsgetallen' tussen 0 en 1, zodat de verf elke keer hetzelfde stroomt. */
const toeval = (n: number) => {
	const s = Math.sin(n * 127.1) * 43758.5;
	return s - Math.floor(s);
};

/**
 * Het pad van de verf op moment `t` (0 = geen verf, 1 = vlak helemaal vol). De verf komt
 * linksboven binnen en stroomt schuin naar rechtsonder, met druipers aan de rand.
 */
export function verfpad(breed: number, hoog: number, t: number): string {
	// Tot waar de verf langs de bovenrand en langs de linkerkant is gekomen.
	const opzij = 2.2 * breed * t ** 1.25;
	const omlaag = 1.75 * hoog * t ** 1.5;
	const aantal = Math.max(6, Math.round(breed / 72));
	const druipers = Array.from({ length: aantal }, (_, i) => ({
		x: ((i + 0.25 + 0.5 * toeval(i + 1)) / aantal) * breed,
		dik: 9 + 9 * toeval(i + 21),
		lang: 30 + 70 * toeval(i + 41)
	}));

	const basis = (x: number) => omlaag * Math.max(0, 1 - (x / opzij) ** 1.3);
	const rand = (x: number) => {
		let y = basis(x);
		y += klem(y / 40) * (6 + 6 * Math.sin(x / 47 + 1) + 4 * Math.sin(x / 19));
		for (const d of druipers) {
			const af = (x - d.x) / d.dik;
			if (Math.abs(af) < 2) y += d.lang * klem(basis(d.x) / 90) * Math.exp(-(af ** 4));
		}
		return y;
	};

	let pad = `M0 0V${rand(0).toFixed(1)}`;
	for (let x = 4; x < breed; x += 4) pad += `L${x} ${rand(x).toFixed(1)}`;
	return `${pad}L${breed.toFixed(1)} ${rand(breed).toFixed(1)}V0Z`;
}
