<script lang="ts">
	import { onMount } from 'svelte';
	import Vakicoon from '#lib/components/Vakicoon.svelte';
	import {
		lengteOpHoogte,
		maakLijn,
		puntOpBoog,
		puntOpStreek,
		type Lijn
	} from '#lib/dagslinger-lijn.ts';
	import { verfpad } from '#lib/verf.ts';
	import type { Moment } from '#lib/inhoud/dagrooster.ts';

	let { momenten }: { momenten: Moment[] } = $props();

	const delen = $derived(
		(['ochtend', 'middag'] as const)
			.map((naam) => ({
				naam,
				momenten: momenten.filter((m) => m.dagdeel === naam && !m.einde)
			}))
			.filter((deel) => deel.momenten.length)
	);
	const slot = $derived(momenten.filter((m) => m.einde));
	const heeftSprong = $derived(delen.length === 2);

	/*
	 * Verfspetters rond de landing: richting (graden, 0 = rechts, -90 = omhoog), afstand en
	 * maat in rem, en hoe langgerekt de druppel is. Een kroon
	 * van druppels om de verfplas. Alles blijft in de open strook of verdwijnt achter het vlak.
	 */
	const spetters = [
		{ hoek: -168, afstand: 5, maat: 0.5, rek: 1.7, kleur: 'terracotta' },
		{ hoek: -146, afstand: 2.9, maat: 0.65, rek: 1.7, kleur: 'klei' },
		{ hoek: -118, afstand: 2.9, maat: 0.45, rek: 1.8, kleur: 'salie' },
		{ hoek: -62, afstand: 2.8, maat: 0.6, rek: 1.7, kleur: 'bruin' },
		{ hoek: -36, afstand: 3.2, maat: 0.8, rek: 1.6, kleur: 'salie' },
		{ hoek: -28, afstand: 4.8, maat: 0.4, rek: 1.6, kleur: 'klei' },
		{ hoek: -8, afstand: 5.2, maat: 0.6, rek: 1.8, kleur: 'terracotta' }
	].map((s) => {
		const r = (s.hoek * Math.PI) / 180;
		return { ...s, x: Math.cos(r) * s.afstand, y: -Math.sin(r) * s.afstand };
	});

	let wortel: HTMLDivElement;
	let strook = $state<HTMLDivElement>();
	let reiziger: HTMLDivElement;
	let gelopen = $state<SVGSVGElement>();
	let verfvlak = $state<HTMLDivElement>();

	let lijn = $state.raw<Lijn | null>(null);
	/* 'stil' is het eindbeeld: zonder JavaScript en bij minder beweging. */
	let fase = $state<'stil' | 'voor' | 'na'>('stil');
	let vloeiend = $state(false);
	let huppel = $state(false);
	/* Is het middagvlak vol, dan druipt de verf er aan de onderkant uit. */
	let vol = $state(true);

	const SPRONGDUUR = 1000;
	const VERFDUUR = 1700;
	const TOPSNELHEID = 900; // pixels per seconde
	const klem = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

	onMount(() => {
		const minder = matchMedia('(prefers-reduced-motion: reduce)');
		let meting: Lijn | null = null;
		let midden = 0;
		let bovenkant = 0;
		let hoogte = 0;
		let breedte = 0;
		let venster = innerHeight;
		let y = 0; // plek op de rechte lijn
		let weg = 0; // plek op de penseelstreek, als afstand vanaf de plas
		let lengte = 0;
		let snelheid = 0;
		let verf = 0;
		let vlak = { breed: 0, hoog: 0, bron: 0 };
		let sprong = 0; // 0 = ochtend, 1 = middag
		let beeld = 0;
		let vorige = 0;
		let direct = true;

		function meet() {
			const vak = wortel.getBoundingClientRect();
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const stippen = (soort: string) =>
				[...wortel.querySelectorAll(`[data-stip="${soort}"]`)].map((stip) => {
					const r = stip.getBoundingClientRect();
					midden = r.left + r.width / 2 - vak.left;
					return r.top + r.height / 2 - vak.top;
				});
			const open = strook?.getBoundingClientRect();
			const smal = vak.width < 640;
			const maten = {
				ochtend: stippen('ochtend'),
				middag: stippen('middag'),
				einde: stippen('einde'),
				strook: open ? { boven: open.top - vak.top, onder: open.bottom - vak.top } : null,
				bereik: vak.width * (smal ? 0.45 : 0.34),
				uitslag: rem * (smal ? 1.7 : 4.5)
			};
			meting = maakLijn({ ...maten, x: midden });
			lijn = meting;
			lengte = meting.penseelLengtes.at(-1) ?? 0;
			if (verfvlak) {
				const r = verfvlak.getBoundingClientRect();
				vlak = {
					breed: r.width,
					hoog: r.height,
					bron: midden + maten.bereik - (r.left - vak.left)
				};
			}
			bovenkant = vak.top + scrollY;
			hoogte = vak.height;
			breedte = vak.width;
			venster = innerHeight;
			direct = true;
			wek();
		}

		/* Zet de reiziger en het gelopen deel neer. */
		function teken() {
			const l = meting!;
			let punt = { x: midden, y };
			let draai = 0;
			let breed = 1;
			let hoog = 1;
			let blob = sprong;
			// Tot waar de lijn al gelopen is: 's ochtends tot aan de reiziger, tijdens de sprong
			// ook de boog tot aan de reiziger. De penseelstreek heeft zijn eigen maat (--rest).
			let rechts = l.sprong ? breedte - midden - 12 : 0;
			let onder = hoogte - y;

			if (sprong > 0 && sprong < 1) {
				// Even inveren, vliegen, neerploffen.
				const vlucht = klem((sprong - 0.14) / 0.72, 0, 1);
				punt = puntOpBoog(l.boogPunten, vlucht);
				const inveren = sprong < 0.14 ? Math.sin((sprong / 0.14) * Math.PI) : 0;
				const plof = sprong > 0.86 ? Math.sin(((sprong - 0.86) / 0.14) * Math.PI) : 0;
				const rekken = Math.sin(vlucht * Math.PI);
				draai = vlucht * 360;
				breed = 1 + 0.35 * (inveren + plof) - 0.14 * rekken;
				hoog = 1 - 0.3 * (inveren + plof) + 0.22 * rekken;
				blob = vlucht;
				rechts = breedte - punt.x;
				onder = 0;
			} else if (sprong === 1) {
				punt = puntOpStreek(l, weg);
				rechts = onder = 0;
			}

			reiziger.style.transform = `translate(${punt.x}px, ${punt.y}px) scale(${breed}, ${hoog}) rotate(${draai}deg)`;
			reiziger.style.setProperty('--blob', String(blob));
			if (gelopen) {
				gelopen.style.clipPath = `inset(-1rem ${rechts ? `${rechts}px` : '-1rem'} ${onder ? `${onder}px` : '-1rem'} -1rem)`;
				gelopen.style.setProperty('--rest', String(1 - weg / (lengte || 1)));
				gelopen.style.setProperty('--streek', sprong === 1 && weg > 1 ? '1' : '0');
			}
		}

		/* De verf op het middagvlak: 0 = nog niets, 1 = helemaal vol. */
		function tekenVerf() {
			if (!verfvlak) return;
			const bezig = verf < 1;
			verfvlak.style.background = bezig ? 'none' : '';
			const [rand, laag] = verfvlak.querySelectorAll('path');
			const pad = (voor: number) =>
				bezig && verf > 0 ? verfpad(vlak.breed, vlak.hoog, vlak.bron, verf, voor) : '';
			rand.setAttribute('d', pad(9));
			laag.setAttribute('d', pad(0));
			vol = !bezig;
		}

		function zetLanding(geland: boolean, metBeweging: boolean) {
			const nieuw = geland ? 'na' : 'voor';
			if (fase === nieuw) return;
			vloeiend = metBeweging;
			huppel = metBeweging && geland;
			fase = nieuw;
		}

		/* Eén stap richting `doel`: komt zacht op gang, remt zacht af en gaat nooit te hard. */
		function volg(van: number, doel: number, dt: number) {
			const gewenst = klem((doel - van) * 4.5, -TOPSNELHEID, TOPSNELHEID);
			snelheid += (gewenst - snelheid) * (1 - Math.exp(-dt / 55));
			const nieuw = van + (snelheid * dt) / 1000;
			if (Math.abs(doel - nieuw) < 0.5 && Math.abs(snelheid) < 20) {
				snelheid = 0;
				return doel;
			}
			return nieuw;
		}

		/*
		 * Hoe ver de reiziger op de penseelstreek hoort te zijn. Het eerste stuk loopt bijna
		 * vlak; dat wordt over meer scrollen verdeeld, zodat hij niet opzij schiet.
		 */
		function doelOpStreek(l: Lijn, peil: number) {
			const bij = Math.min(l.middag + 280, l.eind);
			if (!l.sprong || peil >= bij) return lengteOpHoogte(l, peil);
			return lengteOpHoogte(l, bij) * klem((peil - l.landing) / (bij - l.landing || 1), 0, 1);
		}

		function stap(nu: number) {
			beeld = 0;
			const l = meting;
			if (!l || minder.matches) return;
			const dt = vorige ? Math.min(nu - vorige, 50) : 16;
			vorige = nu;

			// De denkbeeldige lijn op 55% van het scherm, en wat er nu in beeld is.
			const peil = scrollY + venster * 0.55 - bovenkant;
			const zichtBoven = scrollY - bovenkant;
			const zichtOnder = zichtBoven + venster + 40;
			const doel = l.sprong && peil > l.afzet ? 1 : 0;

			if (direct) {
				sprong = doel;
				snelheid = 0;
			} else if (l.sprong && sprong !== doel) {
				// Is de hele sprong al uit beeld, dan hoeft hij niet meer.
				if (doel ? l.landing < zichtBoven : l.afzet - (l.landing - l.afzet) * 8 > zichtOnder) {
					sprong = doel;
					snelheid = 0;
					weg = 0;
					y = l.afzet;
				}
			}

			let bezig = false;
			if (sprong > 0 && sprong < 1) {
				// Is er al ver doorgescrold, dan springt hij wat vlotter.
				const haast = 1 + 0.5 * klem(Math.abs(peil - l.landing) / venster, 0, 1);
				sprong = klem(sprong + ((doel ? 1 : -1) * dt * haast) / SPRONGDUUR, 0, 1);
				y = l.afzet;
				weg = 0;
				snelheid = 0;
				bezig = true;
			} else if (sprong === 1) {
				const naar = doel ? doelOpStreek(l, peil) : 0;
				// Nooit ver buiten beeld achterblijven: dan komt hij van boven of onder weer binnen.
				const nu = klem(weg, lengteOpHoogte(l, zichtBoven), lengteOpHoogte(l, zichtOnder));
				weg = direct ? naar : klem(volg(nu, naar, dt), 0, lengte);
				bezig = weg !== naar;
				if (!doel && weg < 4) {
					sprong = 0.999;
					bezig = true;
				}
			} else {
				const eind = l.sprong ? l.afzet : l.eind;
				const naar = doel ? l.afzet : klem(peil, l.begin, eind);
				const nu = klem(y, Math.min(zichtBoven, eind), Math.max(zichtOnder, l.begin));
				y = direct ? naar : klem(volg(nu, naar, dt), l.begin, eind);
				bezig = y !== naar;
				if (doel && l.afzet - y < 4) {
					sprong = 0.001;
					bezig = true;
				}
			}

			const geland = sprong > 0.86;
			if (l.sprong) {
				zetLanding(geland, !direct);
				const vorigeVerf = verf;
				if (direct) verf = geland ? 1 : 0;
				else verf = klem(verf + (geland ? dt / VERFDUUR : -dt / (VERFDUUR * 0.6)), 0, 1);
				if (verf !== vorigeVerf || direct) tekenVerf();
				if (verf !== (geland ? 1 : 0)) bezig = true;
			}
			teken();
			direct = false;
			if (bezig) wek();
			else vorige = 0;
		}

		function wek() {
			if (!beeld && !minder.matches) beeld = requestAnimationFrame(stap);
		}

		/* Telefoons melden ook 'resize' als de adresbalk inschuift: alleen de hoogte onthouden. */
		function vensterhoogte() {
			venster = innerHeight;
			wek();
		}

		function voorkeur() {
			cancelAnimationFrame(beeld);
			beeld = 0;
			vorige = 0;
			if (minder.matches) {
				fase = 'stil';
				huppel = false;
				verf = 1;
				tekenVerf();
			} else {
				direct = true;
				wek();
			}
		}

		// Ook de hoogte van de pagina volgen: als er iets boven verschuift, klopt de meting weer.
		const waarnemer = new ResizeObserver(meet);
		let gestopt = false;
		document.fonts.ready.then(() => {
			if (gestopt) return;
			waarnemer.observe(wortel);
			waarnemer.observe(document.body);
		});
		addEventListener('scroll', wek, { passive: true });
		addEventListener('resize', vensterhoogte, { passive: true });
		minder.addEventListener('change', voorkeur);

		return () => {
			gestopt = true;
			cancelAnimationFrame(beeld);
			waarnemer.disconnect();
			removeEventListener('scroll', wek);
			removeEventListener('resize', vensterhoogte);
			minder.removeEventListener('change', voorkeur);
		};
	});
</script>

{#snippet inhoud(moment: Moment)}
	{#if moment.tijd}
		<p class="tijd">{moment.tijd}</p>
	{/if}
	<div class="uitleg">
		<h3>{moment.titel}</h3>
		{#if moment.tekst}
			<p>{moment.tekst}</p>
		{/if}
		{#if moment.onderdelen}
			<ul>
				{#each moment.onderdelen as onderdeel, i (onderdeel)}
					<li style:--nr={i}><Vakicoon naam={onderdeel} />{onderdeel}</li>
				{/each}
			</ul>
		{/if}
	</div>
{/snippet}

{#snippet tekening()}
	{#if lijn}
		<path class="recht" d={lijn.recht} />
		<path class="streepjes" d={lijn.streepjes} />
		<path class="boog" d={lijn.boog} />
		<path class="penseel" d={lijn.penseel} pathLength="1" />
	{/if}
{/snippet}

<div
	class={['dag', fase !== 'stil' && fase, { klaar: lijn, vloeiend, huppel, vol }]}
	bind:this={wortel}
>
	{#each delen as deel, d (deel.naam)}
		{#if d === 1}
			<div class="strook" aria-hidden="true" bind:this={strook}>
				<svg class="reserve" viewBox="0 0 100 100" preserveAspectRatio="none">
					<path class="streek" d="M100 78C35 79 -15 94 0 130" vector-effect="non-scaling-stroke" />
					<path d="M0 70C25 -5 75 -5 100 78" vector-effect="non-scaling-stroke" />
				</svg>
				<!-- De verfplas, met druipers die in het middagvlak overlopen. -->
				<svg class="plas" viewBox="0 0 180 60">
					<path
						d="M20 24C14 12 30 9 42 12C50 2 68 8 80 5C94 0 108 6 118 9C132 3 150 8 156 16C168 17 170 29 158 31C150 33 146 32 144 37C143 46 146 57 160 60H118C130 57 131 50 130 43C129 37 121 37 119 42C117 48 113 48 111 43C109 37 103 37 101 42C100 50 102 57 114 60H58C72 57 74 50 73 42C72 35 64 35 62 40C60 46 55 46 53 41C51 36 47 34 40 34C30 35 23 32 20 24Z"
					/>
				</svg>
				{#each spetters as s, i (i)}
					<span
						class="spetter {s.kleur}"
						style:--x={s.x}
						style:--y={s.y}
						style:--maat={s.maat}
						style:--rek={s.rek}
						style:--hoek="{s.hoek}deg"
					></span>
				{/each}
			</div>
		{/if}
		<div class="paneel {deel.naam}">
			{#if deel.naam === 'middag'}
				<div class="verf" aria-hidden="true" bind:this={verfvlak}>
					<svg><path class="natte-rand" /><path /></svg>
				</div>
				<svg class="overloop" viewBox="0 0 160 34" aria-hidden="true">
					<path
						d="M0 0H160C150 1 147 5 147 11C147 18 137 18 137 11C137 5 133 2 124 1C112 1 109 8 109 20C109 32 96 32 96 20C96 8 92 2 80 1C70 1 66 4 66 9C66 16 56 16 56 9C56 3 50 0 40 0Z"
					/>
				</svg>
			{/if}
			<ol>
				{#each deel.momenten as moment, i (i)}
					<li class="rij">
						<span class="stip" data-stip={deel.naam} aria-hidden="true"></span>
						{@render inhoud(moment)}
					</li>
				{/each}
			</ol>
		</div>
	{/each}

	{#if slot.length}
		<ol class="slot">
			{#each slot as moment, i (i)}
				<li class="rij">
					<span class="stip" data-stip="einde" aria-hidden="true"></span>
					{@render inhoud(moment)}
				</li>
			{/each}
		</ol>
	{/if}

	<svg class="lijn vaag" aria-hidden="true">{@render tekening()}</svg>
	<svg class="lijn gelopen" aria-hidden="true" bind:this={gelopen}>{@render tekening()}</svg>
	<div class="reiziger" aria-hidden="true" bind:this={reiziger}><span></span><span></span></div>
</div>

<style>
	.dag {
		--kolom: 2rem;
		--kolom-gat: var(--ruimte-3);
		--strook: 8.5rem;
		--boog-bereik: 45%;
		--spat: 0.8;
		position: relative;
		/* Eigen stapelvolgorde, zodat de lijn nooit over de header komt. */
		isolation: isolate;
	}

	.paneel,
	.slot {
		position: relative;
		margin-left: calc(var(--kolom) + var(--kolom-gat));
		border-radius: var(--hoek);
	}

	.paneel {
		background: var(--kleur-ochtend);
	}

	.paneel + .paneel,
	.slot {
		margin-top: var(--gat-items);
	}

	.strook {
		position: relative;
		height: var(--strook);
		pointer-events: none;
	}

	.strook + .paneel {
		margin-top: 0;
	}

	.verf {
		position: absolute;
		inset: 0;
		border-radius: var(--hoek);
		overflow: hidden;
		background: var(--kleur-middag);
		pointer-events: none;
	}

	.verf svg {
		width: 100%;
		height: 100%;
		fill: var(--kleur-middag);
	}

	/* Een iets donkerder laagje dat vooruitloopt, zodat de verf dik en nat lijkt. */
	.natte-rand {
		fill: color-mix(in srgb, var(--kleur-middag) 80%, var(--kleur-accent));
	}

	.overloop {
		position: absolute;
		top: calc(100% - 1px);
		right: 12%;
		width: 10rem;
		height: auto;
		fill: var(--kleur-middag);
		transform-origin: top;
		pointer-events: none;
	}

	.dag:not(.vol) .overloop {
		transform: scaleY(0);
	}

	.vloeiend.vol .overloop {
		transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.3, 1);
	}


	ol {
		display: grid;
		gap: var(--gat-kop);
	}

	.paneel ol {
		position: relative;
		padding: var(--vlak-binnen);
	}

	.slot {
		padding: var(--ruimte-3) var(--vlak-binnen) 0;
	}

	.rij {
		position: relative;
		min-width: 0;
		/* Bij sterk vergrote tekst mogen lange woorden afbreken. */
		overflow-wrap: anywhere;
	}

	/* De stippen staan in de linkerkolom, naast de eerste regel van hun moment. */
	.stip {
		position: absolute;
		z-index: 2;
		top: calc(var(--maat-h2) * 0.5);
		left: calc(-1 * (var(--vlak-binnen) + var(--kolom-gat) + var(--kolom) * 0.5));
		translate: -50% -50%;
		pointer-events: none;
	}

	.ochtend .stip {
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 0.2rem;
		background: var(--groen-diep);
	}

	.middag .stip,
	.slot .stip {
		width: 1.6rem;
		height: 1.45rem;
		border-radius: var(--vlek);
		background: var(--klei);
	}

	.middag .rij:nth-child(3n + 1) .stip {
		background: var(--groen-diep);
		rotate: -20deg;
	}

	.middag .rij:nth-child(3n + 2) .stip {
		background: var(--bruin);
		rotate: 35deg;
	}

	.tijd {
		margin: 0 0 var(--ruimte-1);
		color: var(--kleur-tijd);
		font: 600 var(--maat-h2) / 1 var(--kop-letter);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--gat-knoppen);
		margin-top: var(--gat-tekst);
	}

	ul li {
		display: flex;
		align-items: center;
		gap: var(--ruimte-1);
		min-width: 0;
		max-width: 100%;
		padding: var(--ruimte-1) var(--ruimte-3);
		border-radius: var(--hoek-knop);
		background: var(--kleur-achtergrond);
		font-size: var(--maat-klein);
	}

	/* Vaste lijn voor vóór het laden en zonder JavaScript. */
	.paneel::before,
	.slot::before {
		content: '';
		position: absolute;
		left: calc(-1 * (var(--kolom-gat) + var(--kolom) * 0.5));
		translate: -50% 0;
		pointer-events: none;
	}

	.ochtend::before {
		top: calc(var(--vlak-binnen) + var(--maat-h2) * 0.5);
		bottom: 0;
		width: 10px;
		background:
			linear-gradient(var(--kleur-lijn), var(--kleur-lijn)) 50% 0 / 2.5px 100% no-repeat,
			repeating-linear-gradient(transparent 0 10px, var(--kleur-lijn) 10px 12px) 100% 0 / 5px 100%
				no-repeat;
	}

	.middag::before {
		top: calc(var(--vlak-binnen) + var(--maat-h2) * 0.5);
		bottom: calc(-1 * var(--gat-items));
		width: 7px;
		border-radius: var(--hoek-knop) var(--hoek-knop) 0 0;
		background: var(--kleur-accent);
	}

	.slot::before {
		top: 0;
		width: 7px;
		height: calc(var(--ruimte-3) + var(--maat-h2) * 0.5);
		background: var(--kleur-accent);
	}

	.reserve {
		position: absolute;
		top: 0;
		left: calc(var(--kolom) * 0.5);
		width: var(--boog-bereik);
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: var(--kleur-lijn);
		stroke-width: 2.5;
		stroke-dasharray: 3 9;
		stroke-linecap: round;
	}

	.reserve .streek {
		stroke: var(--kleur-accent);
		stroke-width: 7;
		stroke-dasharray: none;
	}

	/* De rechte lijn loopt door tot het afzetpunt in de strook. */
	.ochtend:has(+ .strook)::before {
		bottom: calc(-0.7 * var(--strook));
	}

	.klaar .reserve,
	.klaar .paneel::before,
	.klaar .slot::before {
		display: none;
	}

	.lijn {
		position: absolute;
		z-index: 1;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		pointer-events: none;
	}

	.recht,
	.boog {
		stroke: var(--kleur-lijn);
		stroke-width: 2.5;
	}

	.streepjes {
		stroke: var(--kleur-lijn);
		stroke-width: 1.5;
	}

	.boog {
		stroke-dasharray: 3 9;
	}

	.penseel {
		stroke: var(--kleur-accent);
		stroke-width: 7;
		stroke-linejoin: round;
	}

	/* Het gelopen deel van de penseelstreek groeit mee met de reiziger. */
	.gelopen .penseel {
		stroke-dasharray: 1 2;
		stroke-dashoffset: var(--rest, 0);
		opacity: var(--streek, 1);
	}

	.gelopen,
	.reiziger {
		display: none;
	}

	.voor .vaag,
	.na .vaag {
		opacity: 0.3;
	}

	.voor .gelopen,
	.na .gelopen {
		display: block;
	}

	.reiziger {
		position: absolute;
		z-index: 3;
		top: -0.875rem;
		left: -0.875rem;
		width: 1.75rem;
		height: 1.75rem;
		pointer-events: none;
	}

	/* Zonder sprong is er geen 'voor' of 'na'; dan blijft de reiziger weg. */
	.voor .reiziger,
	.na .reiziger {
		display: block;
	}

	/* Twee lagen die in elkaar overvloeien: vierkant (ochtend) en verfklodder (middag). */
	.reiziger span {
		position: absolute;
		inset: 0;
		border: 2px solid var(--kleur-achtergrond);
		border-radius: 0.4rem;
		background: var(--groen-diep);
		/* Eerst komt de klodder erop, dan pas verdwijnt het vierkant: zo schijnt er niets door. */
		opacity: calc(2 - 2 * var(--blob, 0));
	}

	.reiziger span + span {
		inset: -0.1rem 0;
		border-radius: var(--vlek);
		background: var(--klei);
		opacity: calc(2 * var(--blob, 0));
	}

	.plas {
		position: absolute;
		bottom: -1px;
		left: calc(var(--kolom) * 0.5 + var(--boog-bereik));
		/* De landing ligt op 22% van de strook, op 39 van de 60 eenheden in de tekening. */
		height: calc(var(--strook) * 0.22 * 60 / 39);
		width: auto;
		aspect-ratio: 180 / 60;
		max-width: none;
		fill: var(--kleur-middag);
		translate: -50% 0;
		transform-origin: 50% 35%;
	}

	.voor .plas {
		opacity: 0;
		scale: 0;
	}

	.spetter {
		position: absolute;
		left: calc(var(--kolom) * 0.5 + var(--boog-bereik) + var(--x) * var(--spat) * 1rem);
		bottom: calc(22% + var(--y) * var(--spat) * 1rem);
		width: calc(var(--maat) * var(--rek) * var(--spat) * 1rem);
		height: calc(var(--maat) * var(--spat) * 1rem);
		border-radius: 45% 55% 60% 40% / 55% 45% 55% 45%;
		translate: -50% 50%;
		rotate: var(--hoek);
	}

	.salie {
		background: var(--salie);
	}

	.terracotta {
		background: var(--terracotta);
	}

	.klei {
		background: var(--klei);
	}

	.bruin {
		background: var(--bruin);
	}

	/* Vóór de landing: nog geen verf, en de spetters zitten in het landingspunt. */
	.voor .spetter {
		opacity: 0;
		scale: 0;
		translate: calc(-50% - var(--x) * var(--spat) * 1rem) calc(50% + var(--y) * var(--spat) * 1rem);
	}

	.vloeiend .plas,
	.vloeiend .spetter {
		transition:
			translate 0.45s cubic-bezier(0.15, 0.8, 0.3, 1),
			scale 0.45s cubic-bezier(0.2, 1.4, 0.4, 1),
			opacity 0.2s;
	}

	.huppel .middag ul li {
		animation: huppel 0.5s ease-in-out calc(0.9s + var(--nr) * 0.08s);
	}

	@keyframes huppel {
		40% {
			transform: translateY(-7px) rotate(-3deg);
		}
		75% {
			transform: translateY(1px) rotate(1deg);
		}
	}

	@media (min-width: 700px) {
		.dag {
			--kolom: 5rem;
			--kolom-gat: var(--gat-items);
			--strook: 11rem;
			--boog-bereik: 34%;
			--spat: 1;
		}

		/* Tijd links, uitleg rechts: zo staan alle tijden onder elkaar. */
		.rij {
			display: grid;
			grid-template-columns: 7rem minmax(0, 1fr);
			column-gap: var(--gat-kolommen);
		}

		.tijd {
			margin: 0;
		}

		.uitleg {
			grid-column: 2;
			/* Titel op dezelfde hoogte als de tijd. */
			padding-top: calc((var(--maat-h2) - var(--maat-h3) * 1.25) / 2);
		}
	}
</style>
