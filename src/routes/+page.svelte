<script lang="ts">
	import FlipBadge from '#lib/components/FlipBadge.svelte';
	import Dagtekening from '#lib/components/Dagtekening.svelte';
	import Vakicoon from '#lib/components/Vakicoon.svelte';
	import foto from '#lib/assets/wonderatelier.webp';
	import schilderen from '#lib/assets/detail-schilderen.webp';
	import { begintijd, eindtijd, momenten } from '#lib/inhoud/dagrooster.ts';
	import { kernwaarden } from '#lib/inhoud/kernwaarden.ts';
	import { href } from '#lib/menu.ts';

	const dagdelen = [
		{ naam: 'Ochtend', klasse: 'ochtend', onderdelen: ['Rekenen', 'Taal', 'Lezen', 'Spelling'] },
		{
			naam: 'Middag',
			klasse: 'middag',
			onderdelen: momenten.flatMap((m) => (m.dagdeel === 'middag' ? (m.onderdelen ?? []) : []))
		}
	];

	let gedraaid = $state<string | null>(null);

	function zet(naam: string, open: boolean) {
		if (open) gedraaid = naam;
		else if (gedraaid === naam) gedraaid = null;
	}
</script>

<svelte:head>
	<title>Home | CBS het Wonderwijs</title>
	<meta
		name="description"
		content="Wij zijn een christelijke daltonschool waar eigenaarschap, verbinding en verwondering centraal staan."
	/>
</svelte:head>

<div class="opening sectie band-vlak">
	<div class="opening-rij binnen">
		<div>
			<h1><span>Leren met hoofd,</span> <span>hart en handen</span></h1>
			<p class="lead">
				CBS het Wonderwijs is een christelijke daltonschool. In de ochtend ligt de nadruk op de
				basisvakken, iedere middag staat in het teken van creatieve ontwikkeling.
			</p>
			<p class="knoppen">
				<a class="knop" href={href('/ons-wonderwijs/een-dag-bij-ons-op-school')}
					>Bekijk een schooldag</a
				>
				<a class="tekstlink" href={href('/ons-wonderwijs/onze-speerpunten')}>Onze speerpunten</a>
			</p>
		</div>
		<div class="opening-foto">
			<img
				src={foto}
				width="1198"
				height="674"
				alt="Kinderen schilderen, tekenen en knutselen aan grote houten tafels in Het Wonderatelier"
				fetchpriority="high"
			/>
		</div>
	</div>
</div>

<section class="sectie" aria-labelledby="over">
	<div class="over binnen">
		<div>
			<h2 id="over">Over onze school</h2>
			<p class="lead">
				Welkom bij CBS het Wonderwijs. Wij zijn een christelijke daltonschool waar eigenaarschap,
				verbinding en verwondering centraal staan. Vanuit het daltononderwijs leren kinderen
				zelfstandig werken, samenwerken, verantwoordelijkheid nemen en reflecteren op hun eigen
				ontwikkeling.
			</p>
			<p>
				Bij ons gaat leren verder dan de basisvakken. Wij besteden veel aandacht aan creatieve
				vakken en geven kinderen de ruimte om te experimenteren, hun eigen fantasie te gebruiken en
				hun talenten te ontdekken. In ons Wonderatelier en Wondermuseum krijgen creativiteit en
				verbeeldingskracht een bijzondere plek.
			</p>
			<p>
				Wij geloven dat ieder kind uniek is en zich vanuit vertrouwen, plezier en nieuwsgierigheid
				mag ontwikkelen.
			</p>
		</div>
		<img
			class="detail"
			src={schilderen}
			width="330"
			height="410"
			alt="Een meisje schildert lachend aan een houten tafel"
			loading="lazy"
		/>
	</div>
</section>

<section class="sectie band-licht" aria-labelledby="dag">
	<div class="binnen">
		<div class="sectiekop">
			<h2 id="dag">Zo ziet een dag eruit</h2>
			<p class="lead">Maandag tot en met vrijdag van {begintijd} tot {eindtijd} uur.</p>
		</div>
		<div class="dagdelen">
			{#each dagdelen as deel (deel.naam)}
				<div class={['dagdeel', deel.klasse]}>
					<h3>{deel.naam}</h3>
					<ul>
						{#each deel.onderdelen as onderdeel (onderdeel)}
							<li><span class="rondje"><Vakicoon naam={onderdeel} /></span>{onderdeel}</li>
						{/each}
					</ul>
					<div class="tekening"><Dagtekening dagdeel={deel.klasse} /></div>
				</div>
			{/each}
		</div>
		<p class="knoppen">
			<a class="knop" href={href('/ons-wonderwijs/een-dag-bij-ons-op-school')}
				>Lees over een schooldag</a
			>
		</p>
	</div>
</section>

<section class="sectie" aria-labelledby="kernwaarden">
	<div class="binnen">
		<div class="sectiekop">
			<h2 id="kernwaarden">Onze kernwaarden</h2>
			<p>Beweeg over een badge of tik erop voor meer uitleg.</p>
		</div>
		<div class="badges">
			{#each kernwaarden as waarde (waarde.naam)}
				<FlipBadge
					naam={waarde.naam}
					zin={waarde.zin}
					{...waarde.badge}
					kleur={waarde.kleur}
					gedraaid={gedraaid === waarde.naam}
					zet={(open) => zet(waarde.naam, open)}
				/>
			{/each}
		</div>
		<p class="knoppen">
			<a class="tekstlink" href={href('/ons-wonderwijs/onze-speerpunten')}
				>Lees meer over onze speerpunten</a
			>
		</p>
	</div>
</section>

<style>
	/* ---------- Opening ---------- */
	.opening {
		padding-top: var(--ruimte-5);
	}

	/* Deze kop staat altijd op twee regels. */
	h1 {
		font-size: min(var(--maat-h1), 10.5vw);
	}

	h1 span {
		display: block;
	}

	.opening-rij {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gat-kolommen);
		align-items: center;
	}

	.opening-foto {
		overflow: hidden;
		isolation: isolate;
		aspect-ratio: 4 / 3;
		border-radius: var(--hoek);
	}

	.opening-foto img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 15% 50%;
		/* De handen van het schilderende meisje. */
		transform-origin: 43% 69%;
		animation: stap-terug 1.4s ease-out both;
	}

	@keyframes stap-terug {
		from {
			transform: scale(1.25);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.opening-foto img {
			animation: none;
		}
	}

	@media (min-width: 700px) {
		.opening {
			padding-top: var(--sectie);
		}
	}

	@media (min-width: 1000px) {
		.opening-rij {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		/* Grote organische bocht aan de linkerkant. */
		.opening-foto {
			border-radius: 38% var(--hoek) var(--hoek) 30% / 45% var(--hoek) var(--hoek) 40%;
		}
	}

	/* ---------- Over onze school ---------- */
	.over {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gat-kolommen);
		align-items: center;
	}

	.detail {
		width: 100%;
		max-width: 340px;
		border-radius: 45% var(--hoek) var(--hoek) var(--hoek) / 32% var(--hoek) var(--hoek) var(--hoek);
	}

	@media (min-width: 700px) {
		.over {
			grid-template-columns: minmax(0, var(--breedte-tekst)) minmax(0, 340px);
			justify-content: space-between;
		}
	}

	/* ---------- Kop met een regel eronder ---------- */
	.sectiekop {
		margin-bottom: var(--gat-kop);
	}

	.sectiekop h2 {
		margin-bottom: var(--gat-tekst);
	}

	/* ---------- Zo ziet een dag eruit ---------- */
	.dagdelen {
		display: grid;
		gap: var(--ruimte-3);
	}

	.dagdeel {
		padding: var(--ruimte-3);
		border-radius: var(--hoek);
	}

	.ochtend {
		background: var(--kleur-ochtend);
	}

	.middag {
		background: var(--kleur-middag);
	}

	.dagdeel ul {
		display: grid;
		align-content: start;
		gap: var(--ruimte-1);
	}

	/* Op smalle schermen onder de lijst, onderaan de kaart; op brede schermen rechts. */
	.dagdeel {
		display: flex;
		flex-direction: column;
	}

	.tekening {
		width: 100%;
		max-width: 13rem;
		margin: auto auto 0;
		padding-top: var(--ruimte-4);
	}

	.rondje {
		display: grid;
		flex: none;
		place-items: center;
		width: 2em;
		height: 2em;
		border-radius: 50%;
		background: var(--kleur-achtergrond);
	}

	.dagdeel li {
		display: flex;
		align-items: center;
		gap: var(--ruimte-1);
		min-width: 0;
		line-height: 1.25;
		font-size: var(--maat-lead);
	}

	@media (min-width: 340px) {
		.dagdelen {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 700px) {
		.dagdelen {
			gap: var(--gat-items);
		}

		.dagdeel {
			padding: var(--vlak-binnen);
		}

		.dagdeel ul {
			gap: var(--ruimte-2);
		}

		.dagdeel li {
			gap: var(--ruimte-2);
		}
	}

	@media (min-width: 1000px) {
		.dagdeel {
			display: grid;
			grid-template: auto 1fr / minmax(0, 1fr) minmax(0, 13.5rem);
			column-gap: var(--gat-items);
		}

		.tekening {
			grid-area: 1 / 2 / 3;
			align-self: center;
			max-width: none;
			margin: 0;
			padding: 0;
		}
	}

	/* ---------- Kernwaarden ---------- */
	.badges {
		display: grid;
		grid-template-columns: minmax(0, 17rem);
		justify-content: center;
		align-items: center;
		gap: var(--gat-items);
	}

	@media (min-width: 700px) {
		.badges {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
