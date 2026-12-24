<script lang="ts">
	import { onMount } from 'svelte';
	import Dagtekening from '#lib/components/Dagtekening.svelte';
	import Vakicoon from '#lib/components/Vakicoon.svelte';
	import {
		lengteOpHoogte,
		maakLijn,
		puntOpStreek,
		type Lijn
	} from '#lib/dagslinger-lijn.ts';
	import { verfpad } from '#lib/verf.ts';
	import { beginTitel, type Moment } from '#lib/inhoud/dagrooster.ts';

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
	/* De begintijd staat boven het eerste vlak, zoals het einde onder het laatste staat. */
	const begintijd = $derived(delen[0]?.momenten[0].tijd);
	const staatBoven = (deel: number, moment: number) => !!begintijd && !deel && !moment;

	/*
	 * Verfspetters rond de hoek waar de verf neerkomt: richting (graden, 0 = rechts,
	 * -90 = omhoog), afstand en maat, en hoe langgerekt de druppel is.
	 */
	const spetters = [
		{ hoek: -72, afstand: 2, maat: 0.4, rek: 1.6 },
		{ hoek: -48, afstand: 2.7, maat: 0.65, rek: 1.5 },
		{ hoek: -30, afstand: 2.1, maat: 0.4, rek: 1.8 },
		{ hoek: -22, afstand: 3.6, maat: 0.45, rek: 1.7 }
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

	const SPRONGDUUR = 1150;
	const RAAK = 0.4; // deel van de sprong waarop de reiziger de verfpot raakt
	const VERFDUUR = 1700;
	const TAFEL = 2.75; // hoogte van het tafelblad boven het vlak, gelijk aan --tafel
	const TAFELHOOGTE = 5.35; // van tafelblad tot vloer, gelijk aan de hoogte van .tafel
	const POT_VALT = -0.25; // zoveel verftijd duurt het omvallen van de pot
	const TOPSNELHEID = 900; // pixels per seconde
	const klem = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

	const knip = $props.id();

	onMount(() => {
		const minder = matchMedia('(prefers-reduced-motion: reduce)');
		let meting: Lijn | null = null;
		let midden = 0;
		let bovenkant = 0;
		let hoogte = 0;
		let venster = innerHeight;
		let y = 0; // plek op de rechte lijn
		let weg = 0; // plek op de penseelstreek, als afstand vanaf de pot
		let lengte = 0;
		let snelheid = 0;
		let smal = false;
		let verf = 0;
		let vlak = { breed: 0, hoog: 0 };
		let potrand = 0; // hoogte van de reiziger als hij de pot raakt
		let sprong = 0; // 0 = ochtend, 1 = middag
		let tafelvoet = 0; // hieronder is de reiziger de tafel voorbij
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
			smal = vak.width < 640;
			const stijl = getComputedStyle(wortel);
			const maat = rem * parseFloat(stijl.getPropertyValue('--schaal'));
			const tafel = open ? open.bottom - vak.top - TAFEL * maat : 0;
			potrand = tafel - 4 * maat - 14;
			const voet = tafel + TAFELHOOGTE * maat;
			tafelvoet = voet + 18;
			const maten = {
				ochtend: stippen('ochtend'),
				middag: stippen('middag'),
				einde: stippen('einde'),
				val: open ? { af: open.top - vak.top + open.height * 0.08, tafel: tafel - 10, voet } : null,
				uitslag: rem * (smal ? 1.4 : 4.5)
			};
			meting = maakLijn({ ...maten, x: midden });
			lijn = meting;
			lengte = meting.penseelLengtes.at(-1) ?? 0;
			if (verfvlak) {
				const r = verfvlak.getBoundingClientRect();
				vlak = { breed: r.width, hoog: r.height };
			}
			bovenkant = vak.top + scrollY;
			hoogte = vak.height;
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
			// Tot waar de lijn al gelopen is. De penseelstreek heeft zijn eigen maat (--rest).
			let onder = hoogte - y;

			if (sprong > 0 && sprong < 1) {
				// Alleen recht omlaag: vallen op de pot, even opveren en neerkomen op de tafel.
				let hier: number;
				if (sprong < RAAK) {
					const val = sprong / RAAK;
					hier = l.afzet + (potrand - l.afzet) * val * val;
					breed = 1 - 0.14 * val;
					hoog = 1 + 0.2 * val;
				} else {
					const na = (sprong - RAAK) / (1 - RAAK);
					const wip = 1.6 * (potrand - l.afzet) * na * (1 - na);
					hier = potrand + (l.landing - potrand) * na * na - wip;
					const plof = Math.max(0, 1 - na / 0.18, (na - 0.88) / 0.12);
					breed = 1 + 0.3 * plof;
					hoog = 1 - 0.28 * plof;
					draai = klem((na - 0.15) / 0.7, 0, 1) * 360;
				}
				punt = { x: midden, y: hier };
				// Hij duikt in de verf en komt er als klodder uit.
				blob = klem((sprong - RAAK) / 0.15, 0, 1);
				onder = hoogte - (sprong < RAAK ? hier : l.landing);
			} else if (sprong === 1) {
				punt = puntOpStreek(l, weg);
				onder = 0;
			}

			reiziger.style.transform = `translate(${punt.x}px, ${punt.y}px) scale(${breed}, ${hoog}) rotate(${draai}deg)`;
			reiziger.style.setProperty('--blob', String(blob));
			// Vanaf de klap tot hij de tafel voorbij is, gaat hij achter de tafel langs.
			reiziger.style.zIndex = sprong > RAAK && punt.y < tafelvoet ? '0' : '';
			// Hoe ver de tekeningen in de vlakken zijn. Op de telefoon staan ze onderaan het vlak,
			// dus daar beginnen ze later.
			const deel = (n: number, van: number) => String(klem((n - van) / (0.93 - van), 0, 1));
			const ochtend = sprong > 0 ? 1 : (y - l.begin) / (l.afzet - l.begin || 1);
			const middag = sprong < 1 ? 0 : weg / (lengte || 1);
			wortel.style.setProperty('--p-ochtend', deel(ochtend, smal ? 0.45 : 0.12));
			wortel.style.setProperty('--p-middag', deel(middag, smal ? 0.5 : 0.22));

			if (gelopen) {
				gelopen.style.clipPath = `inset(-1rem -1rem ${onder ? `${onder}px` : '-1rem'} -1rem)`;
				gelopen.style.setProperty('--rest', String(1 - weg / (lengte || 1)));
				gelopen.style.setProperty('--streek', sprong === 1 && weg > 1 ? '1' : '0');
			}
		}

		/* De verf op het middagvlak: tot 0 valt de pot nog om, 1 = helemaal vol. */
		function tekenVerf() {
			if (!verfvlak) return;
			const bezig = verf < 1;
			verfvlak.style.background = bezig ? 'none' : '';
			const pad = bezig && verf > 0 ? verfpad(vlak.breed, vlak.hoog, verf) : '';
			verfvlak.querySelector('path')!.setAttribute('d', pad);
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
				if (doel ? l.landing < zichtBoven : l.afzet > zichtOnder) {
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
				const naar = doel ? lengteOpHoogte(l, peil) : 0;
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

			const geland = sprong > RAAK;
			if (l.sprong) {
				zetLanding(geland, !direct);
				const vorigeVerf = verf;
				if (direct) verf = geland ? 1 : POT_VALT;
				else verf = klem(verf + (geland ? dt / VERFDUUR : -dt / (VERFDUUR * 0.6)), POT_VALT, 1);
				if (verf !== vorigeVerf || direct) tekenVerf();
				if (verf !== (geland ? 1 : POT_VALT)) bezig = true;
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
				wortel.style.removeProperty('--p-ochtend');
				wortel.style.removeProperty('--p-middag');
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

{#snippet inhoud(moment: Moment, metTijd = true)}
	{#if moment.tijd && metTijd}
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
		<path
			class="penseel"
			d={lijn.penseel}
			pathLength="1"
			clip-path={lijn.sprong ? `url(#${knip})` : undefined}
		/>
	{/if}
{/snippet}

<div
	class={['dag', fase !== 'stil' && fase, { klaar: lijn, vloeiend, huppel, vol }]}
	bind:this={wortel}
>
	{#if begintijd}
		<div class="start">
			<span class="stip" data-stip={delen[0].naam} aria-hidden="true"></span>
			<div class="rij-kop">
				<p class="tijd">{begintijd}</p>
				<p class="titel">{beginTitel}</p>
			</div>
		</div>
	{/if}

	{#each delen as deel, d (deel.naam)}
		{#if d === 1}
			<div class="strook" aria-hidden="true" bind:this={strook}>
				<span class="reserve"></span>
				<div class="toneel">
					<svg class="tafel" viewBox="0 0 86 92">
						<path d="M12 24H20V89H12ZM68 24H76V89H68Z" />
						<path d="M8 10H80V26H8Z" />
						<path d="M4 2H82A2 2 0 0 1 84 4V10A2 2 0 0 1 82 12H4A2 2 0 0 1 2 10V4A2 2 0 0 1 4 2Z" />
					</svg>
					<svg class="kwast blijft" viewBox="0 0 12 56">
						<path class="steel" d="M4.5 24H7.5L8 54H4Z" />
						<path class="haar" d="M3 16C1 10 4 5 6 2C8 5 11 10 9 16Z" />
						<path class="bus" d="M3 16H9V25H3Z" />
					</svg>
					<div class="kwast valt">
						<svg viewBox="0 0 12 56">
							<path class="steel" d="M4.5 24H7.5L8 54H4Z" />
							<path class="haar groen" d="M3 16C1 10 4 5 6 2C8 5 11 10 9 16Z" />
							<path class="bus" d="M3 16H9V25H3Z" />
						</svg>
					</div>
					<svg class="blik" viewBox="0 0 56 64">
						<path class="hengsel" d="M5 14C2 44 54 44 51 14" />
						<path class="wit" d="M4 10V56C4 66 52 66 52 56V10Z" />
						<path class="etiket" d="M4 28C14 35 42 35 52 28V48C42 55 14 55 4 48Z" />
						<path class="verfkleur" d="M52 10A24 7 0 1 1 4 10A24 7 0 0 1 52 10Z" />
					</svg>
					<svg class="stroompje" viewBox="0 0 52 60">
						<path
							d="M4 24C8 16 12 8 17 3C28 7 34 22 35 36C36 43 42 45 51 46V60H10C9 54 11 48 10 42C10 35 8 29 4 24Z"
						/>
					</svg>
				</div>
				{#each spetters as s, i (i)}
					<span
						class="spetter"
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
					<svg><path /></svg>
				</div>
				<svg class="overloop" viewBox="0 0 160 34" aria-hidden="true">
					<path
						d="M0 0H160C150 1 147 5 147 11C147 18 137 18 137 11C137 5 133 2 124 1C112 1 109 8 109 20C109 32 96 32 96 20C96 8 92 2 80 1C70 1 66 4 66 9C66 16 56 16 56 9C56 3 50 0 40 0Z"
					/>
				</svg>
			{/if}
			<ol class={{ 'met-tijden': deel.momenten.some((m, i) => m.tijd && !staatBoven(d, i)) }}>
				{#each deel.momenten as moment, i (i)}
					<li class="rij">
						<!-- De val van de bal is zelf al de overgang; daar hoort geen stip bij. -->
						{#if !staatBoven(d, i) && !(d === 1 && i === 0)}
							<span class="stip" data-stip={deel.naam} aria-hidden="true"></span>
						{/if}
						{@render inhoud(moment, !staatBoven(d, i))}
					</li>
				{/each}
			</ol>
			<!-- Bouwt zich op terwijl de reiziger langs dit vlak gaat. -->
			<div class="plaatje" style:--p="var(--p-{deel.naam}, 1)">
				<Dagtekening dagdeel={deel.naam} />
			</div>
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

	<svg class="lijn vaag" aria-hidden="true">
		{#if lijn?.sprong}
			<!-- De streek komt onder het tafelblad vandaan; erboven is niets te zien. -->
			<clipPath id={knip}>
				<rect x="-500" y={lijn.landing + 14} width="5000" height="99999" />
			</clipPath>
		{/if}
		{@render tekening()}
	</svg>
	<svg class="lijn gelopen" aria-hidden="true" bind:this={gelopen}>{@render tekening()}</svg>
	<div class="reiziger" aria-hidden="true" bind:this={reiziger}><span></span><span></span></div>
</div>

<style>
	.dag {
		--kolom: 2rem;
		--kolom-gat: var(--ruimte-4);
		--strook: 10rem;
		--schaal: 0.56; /* maat van tafel, pot en kwasten */
		--u: calc(var(--schaal) * 1rem);
		--midden: calc(var(--kolom) * 0.5);
		--tafel: calc(2.75 * var(--u)); /* tafelblad boven het vlak */
		position: relative;
		/* Eigen stapelvolgorde, zodat de lijn nooit over de header komt. */
		isolation: isolate;
	}

	.start,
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

	.start {
		padding-bottom: var(--gat-items);
	}

	.slot {
		padding-top: var(--gat-items);
	}

	/* Tijd met titel ernaast; op de telefoon vlak onder elkaar. */
	.rij-kop,
	.slot .rij {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ruimte-1) / 2);
	}

	.start .tijd,
	.slot .tijd {
		margin: 0;
	}

	.titel {
		font: 600 var(--maat-h3) / 1.25 var(--kop-letter);
	}

	/* Vaste afstanden: titel, tekst en woordvlakjes krijgen elk evenveel lucht. */
	.uitleg {
		display: grid;
		gap: var(--gat-tekst);
	}

	.uitleg > :global(*) {
		margin: 0;
	}

	.uitleg ul {
		margin-top: var(--ruimte-1);
	}

	/* Tekening onder de tekst; op brede schermen ernaast. */
	.plaatje {
		position: relative;
		max-width: calc(13rem + 2 * var(--vlak-binnen));
		margin-inline: auto;
		padding: 0 var(--vlak-binnen) var(--vlak-binnen);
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
	/* Hier is het blok zelf het ijkpunt, niet een rij binnen de rand. */
	.start .stip,
	.slot .stip {
		left: calc(-1 * (var(--kolom-gat) + var(--kolom) * 0.5));
	}


	/* Zonder tijd staat de stip naast de titel. */
	ol:not(.met-tijden, .slot) .stip {
		top: calc(var(--maat-h3) * 0.625);
	}

	.start .stip,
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
		margin: 0 0 var(--ruimte-2);
		color: var(--kleur-tijd);
		font: 600 var(--maat-h2) / 1 var(--kop-letter);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--gat-knoppen);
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
	.start::before,
	.paneel::before,
	.slot::before {
		content: '';
		position: absolute;
		left: calc(-1 * (var(--kolom-gat) + var(--kolom) * 0.5));
		translate: -50% 0;
		pointer-events: none;
	}

	.start::before {
		top: calc(var(--maat-h2) * 0.5);
		bottom: 0;
		width: 2.5px;
		background: var(--kleur-lijn);
	}

	.ochtend::before {
		top: 0;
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

	/* Vast stukje kwaststreek, van de tafel tot de eerste stip van de middag. */
	.reserve {
		position: absolute;
		z-index: 0;
		top: calc(100% - var(--tafel) + 0.25rem);
		left: var(--midden);
		width: 7px;
		height: calc(var(--tafel) + var(--vlak-binnen) + var(--maat-h2) * 0.5 + 0.25rem);
		border-radius: var(--hoek-knop);
		background: var(--kleur-accent);
		translate: -50% 0;
	}

	/* De rechte lijn loopt door tot het afzetpunt in de strook. */
	.ochtend:has(+ .strook)::before {
		bottom: calc(-0.08 * var(--strook));
	}

	.klaar .reserve,
	.klaar .start::before,
	.klaar .paneel::before,
	.klaar .slot::before {
		display: none;
	}

	/* De lijnen lopen achter de tafel en de verfpot langs. */
	.lijn {
		position: absolute;
		z-index: 0;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		pointer-events: none;
	}

	.recht {
		stroke: var(--kleur-lijn);
		stroke-width: 2.5;
	}

	.streepjes {
		stroke: var(--kleur-lijn);
		stroke-width: 1.5;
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

	/*
	 * Het tafeltje met de verfpot en twee kwasten. Het nulpunt ligt midden op het tafelblad,
	 * recht onder de lineaal; alle maten zijn in --u. Dit is het eindbeeld: alles omgevallen.
	 */
	.toneel {
		position: absolute;
		/* Boven het middagvlak, want de verf loopt over de hoek ervan. */
		z-index: 1;
		bottom: var(--tafel);
		left: var(--midden);
		width: 0;
		height: 0;
		stroke: var(--kleur-tekst);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.toneel svg {
		max-width: none;
		overflow: visible;
	}

	.toneel > * {
		position: absolute;
		bottom: 0;
	}

	.tafel {
		top: 0;
		/* Precies gecentreerd op de lijn. */
		left: calc(-2.5 * var(--u));
		width: calc(5 * var(--u));
		height: calc(5.35 * var(--u));
		fill: var(--beige);
	}

	/* De pot kantelt over de tafelrand, om zijn rechteronderhoek. */
	.blik {
		left: calc(-1.25 * var(--u));
		width: calc(3.5 * var(--u));
		height: calc(4 * var(--u));
		rotate: 112deg;
		transform-origin: 100% 100%;
	}

	.wit {
		fill: var(--wit);
	}

	.etiket {
		fill: var(--salie);
	}

	.verfkleur {
		fill: var(--kleur-middag);
	}

	.hengsel {
		fill: none;
	}

	.kwast {
		width: calc(0.75 * var(--u));
		height: calc(3.5 * var(--u));
		stroke-width: 2;
	}

	.kwast svg {
		width: 100%;
		height: 100%;
	}

	.steel {
		fill: var(--terracotta);
	}

	.bus {
		fill: var(--wit);
	}

	.haar {
		fill: var(--klei);
	}

	.groen {
		fill: var(--groen-diep);
	}

	/* Deze kwast valt om en blijft op tafel liggen. */
	.blijft {
		left: calc(-2.55 * var(--u));
		rotate: 90deg;
		transform-origin: 50% 100%;
	}

	/* Deze rolt over de rand en komt op het middagvlak terecht. */
	.valt {
		left: calc(-1.95 * var(--u));
		translate: calc(11.5 * var(--u)) 0;
	}

	.valt svg {
		translate: 0 calc(2.55 * var(--u));
		rotate: 450deg;
		transform-origin: 50% 100%;
	}

	.stroompje {
		top: 0;
		left: calc(5.7 * var(--u));
		width: calc(3.25 * var(--u));
		height: calc(3.75 * var(--u));
		fill: var(--kleur-middag);
		stroke: none;
		transform-origin: 20% 25%;
	}

	.voor .blik,
	.voor .valt svg {
		rotate: 0deg;
		translate: none;
	}

	.voor .blijft {
		rotate: -5deg;
	}

	.voor .valt {
		translate: none;
	}

	.voor .stroompje {
		transform: scale(0.3, 0);
	}

	.spetter {
		position: absolute;
		left: calc(var(--midden) + (7.5 + var(--x)) * var(--u));
		bottom: calc((0.2 + var(--y)) * var(--u));
		width: calc(var(--maat) * var(--rek) * var(--u));
		height: calc(var(--maat) * var(--u));
		background: var(--kleur-middag);
		border-radius: 45% 55% 60% 40% / 55% 45% 55% 45%;
		translate: -50% 50%;
		rotate: var(--hoek);
	}

	/* Vóór de landing: nog geen verf, en de spetters zitten nog in de pot. */
	.voor .spetter {
		opacity: 0;
		scale: 0;
		translate: calc(-50% - var(--x) * var(--u)) calc(50% + var(--y) * var(--u));
	}

	/* Heen: eerst vallen pot en kwasten, dan stroomt de verf. Terug: andersom. */
	.vloeiend .blik,
	.vloeiend .kwast,
	.vloeiend .kwast svg {
		transition:
			rotate 0.35s ease-in 0.45s,
			translate 0.35s ease-in 0.45s;
	}

	.vloeiend.na .blik {
		transition: rotate 0.55s cubic-bezier(0.45, 0, 0.4, 1.3);
	}

	.vloeiend.na .blijft {
		transition: rotate 0.5s cubic-bezier(0.5, 0, 0.5, 1.25) 0.2s;
	}

	.vloeiend.na .valt {
		transition: translate 0.75s linear 0.12s;
	}

	.vloeiend.na .valt svg {
		transition:
			translate 0.75s cubic-bezier(0.6, -0.5, 0.9, 0.6) 0.12s,
			rotate 0.75s linear 0.12s;
	}

	.vloeiend .stroompje {
		transition: transform 0.4s ease-in;
	}

	.vloeiend.na .stroompje {
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.3, 1) 0.32s;
	}

	.vloeiend .spetter {
		transition:
			translate 0.45s cubic-bezier(0.15, 0.8, 0.3, 1),
			scale 0.45s cubic-bezier(0.2, 1.4, 0.4, 1),
			opacity 0.2s;
	}
	.vloeiend.na .spetter {
		transition-delay: 0.32s;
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
			--kolom: 6rem;
			--kolom-gat: 2.5rem;
			--strook: 13rem;
			--schaal: 1;
		}

		/* Tijd links, uitleg rechts: zo staan alle tijden onder elkaar. */
		.rij-kop,
		.slot .rij {
			flex-direction: row;
			align-items: baseline;
			gap: var(--ruimte-3);
		}

		.met-tijden .rij {
			display: grid;
			grid-template-columns: 7rem minmax(0, 1fr);
			column-gap: var(--gat-kolommen);
		}

		.met-tijden .tijd {
			margin: 0;
		}

		.met-tijden .uitleg {
			grid-column: 2;
			/* Titel op dezelfde hoogte als de tijd. */
			padding-top: calc((var(--maat-h2) - var(--maat-h3) * 1.25) / 2);
		}
	}

	@media (min-width: 1000px) {
		.paneel {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
		}

		.plaatje {
			width: calc(16rem + var(--vlak-binnen));
			max-width: none;
			padding: var(--vlak-binnen) var(--vlak-binnen) var(--vlak-binnen) 0;
		}
	}
</style>
