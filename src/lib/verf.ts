/* De verf die over het middagvlak stroomt: rekent per moment de onderrand van de verf uit. */

const klem = (n: number) => Math.min(1, Math.max(0, n));
/* Vaste 'toevalsgetallen' tussen 0 en 1, zodat de verf elke keer hetzelfde stroomt. */
const toeval = (n: number) => {
	const s = Math.sin(n * 127.1) * 43758.5;
	return s - Math.floor(s);
};

/**
 * Het pad van de verf op moment `t` (0 = geen verf, 1 = vlak helemaal vol).
 * `bron` is de x van de verfplas. `voor` laat een laag iets vooruitlopen (natte rand).
 */
export function verfpad(breed: number, hoog: number, bron: number, t: number, voor = 0): string {
	const verst = Math.max(bron, breed - bron);
	const aantal = Math.max(6, Math.round(breed / 72));
	const druipers = Array.from({ length: aantal }, (_, i) => ({
		x: ((i + 0.25 + 0.5 * toeval(i + 1)) / aantal) * breed,
		dik: 9 + 9 * toeval(i + 21),
		lang: 30 + 85 * toeval(i + 41)
	}));

	// Eerst spreidt de verf zich vanuit de plas langs de bovenrand, dan zakt hij steeds sneller.
	// Op een smal, hoog vlak is de achterstand opzij kleiner, anders wordt het een punt.
	const achter = 0.35 * Math.min(1, breed / (hoog * 3));
	const hoever = (x: number) =>
		klem((t - achter * (Math.abs(x - bron) / verst)) / (1 - achter));

	const rand = (x: number) => {
		const u = hoever(x);
		const begin = klem(u * 5);
		let y = hoog * 1.2 * u ** 1.8;
		y += begin * (9 + 6 * Math.sin(x / 47 + 1) + 4 * Math.sin(x / 19) + voor);
		for (const d of druipers) {
			const af = (x - d.x) / d.dik;
			if (Math.abs(af) < 2) y += d.lang * klem(hoever(d.x) * 2.4) * Math.exp(-(af ** 4));
		}
		return y;
	};

	const stap = 4;
	let pad = `M0 0V${rand(0).toFixed(1)}`;
	for (let x = stap; x < breed; x += stap) pad += `L${x} ${rand(x).toFixed(1)}`;
	return `${pad}L${breed.toFixed(1)} ${rand(breed).toFixed(1)}V0Z`;
}
