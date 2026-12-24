<script lang="ts">
	import { aandacht } from '#lib/aandacht.ts';
	import Dagtekening from '#lib/components/Dagtekening.svelte';
	import Vakicoon from '#lib/components/Vakicoon.svelte';
	import Dagslinger from '#lib/components/Dagslinger.svelte';
	import foto from '#lib/assets/wonderatelier.webp';
	import { begintijd, eindtijd, momenten } from '#lib/inhoud/dagrooster.ts';

	/* De iconen horen bij deze teksten, zie vakiconen.ts. */
	const doelen = [
		'initiatief te nemen',
		'samen te werken',
		'nieuwe mogelijkheden te ontdekken',
		'te reflecteren op hun eigen ontwikkeling'
	];

	/* Of de werkjes in het museum bewegen. */
	let levend = $state(false);

	const dagen = [
		['ma', 'maandag'],
		['di', 'dinsdag'],
		['wo', 'woensdag'],
		['do', 'donderdag'],
		['vr', 'vrijdag']
	];
</script>

<svelte:head>
	<title>Een dag bij ons op school | CBS het Wonderwijs</title>
	<meta
		name="description"
		content="De kinderen gaan vijf dagen per week van 8.30 tot 14.00 uur naar school, met een continurooster."
	/>
</svelte:head>

<div class="sectie band-zacht">
	<div class="binnen">
		<h1>Een dag bij ons op school</h1>
		<p class="lead">
			Bij CBS het Wonderwijs gaan de kinderen vijf dagen per week van 8.30 tot 14.00 uur naar
			school. Wij werken met een continurooster, waardoor iedere schooldag een herkenbare structuur
			heeft.
		</p>
		<div class="week">
			<ul>
				{#each dagen as [kort, lang] (kort)}
					<li><abbr title={lang}>{kort}</abbr></li>
				{/each}
			</ul>
			<p>{begintijd} – {eindtijd} uur</p>
		</div>
	</div>
</div>

<section class="sectie" aria-labelledby="verloop">
	<div class="binnen">
		<h2 id="verloop">Zo verloopt de dag</h2>
		<Dagslinger {momenten} />
	</div>
</section>

<div class="sectie band-licht">
	<div class="binnen">
		<p class="citaat">
			Bij ons krijgen kinderen niet alleen de ruimte om te leren, maar ook om te ontdekken, te
			creëren en zich te verwonderen.
		</p>
		<div class="kaarten">
			<section class="kaart atelier" aria-labelledby="atelier">
				<img
					src={foto}
					width="1198"
					height="674"
					alt="Kinderen schilderen, tekenen en knutselen aan grote houten tafels in Het Wonderatelier"
					loading="lazy"
				/>
				<div class="tekst">
					<h2 id="atelier">Het Wonderatelier</h2>
					<p>
						In het Wonderatelier krijgen kinderen de ruimte om te experimenteren met verschillende
						materialen en technieken. Ze ontdekken hun talenten, gebruiken hun verbeeldingskracht en
						leren van en met elkaar.
					</p>
				</div>
			</section>
			<section
				class="kaart museum"
				aria-labelledby="museum"
				{@attach aandacht((aan) => (levend = aan))}
			>
				<div class="zaal band-warm"><Dagtekening dagdeel="museum" {levend} /></div>
				<div class="tekst">
					<h2 id="museum">Het Wondermuseum</h2>
					<p>In het Wondermuseum kunnen creatieve werken een bijzondere plek krijgen.</p>
				</div>
			</section>
			<div class="kaart tekst doelen band-zacht">
				<p id="doelen">
					Door daltononderwijs en creatieve vakken met elkaar te verbinden, stimuleren we kinderen
					om:
				</p>
				<ul aria-labelledby="doelen">
					{#each doelen as doel (doel)}
						<li><span class="rondje"><Vakicoon naam={doel} /></span>{doel}</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</div>

<div class="sectie band-vlak">
	<div class="binnen">
		<p class="slotzin">Zo leren kinderen bij ons iedere dag met hun hoofd, hart en handen.</p>
	</div>
</div>

<style>
	.week {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gat-items) var(--gat-kolommen);
		margin-top: var(--gat-kop);
	}

	.week ul {
		display: flex;
		max-width: 100%;
		gap: var(--ruimte-1);
	}

	.week li {
		display: grid;
		place-items: center;
		/* Mag smaller worden op kleine telefoons. */
		flex: 0 1 3.25rem;
		width: 3.25rem;
		min-width: 0;
		height: 3rem;
		border-radius: var(--vlek);
		background: var(--kleur-achtergrond);
		font: 550 var(--maat-tekst) var(--kop-letter);
	}

	abbr {
		text-decoration: none;
	}

	.week p {
		margin: 0;
		color: var(--kleur-tijd);
		font: 550 var(--maat-h2) / 1.15 var(--kop-letter);
	}

	.citaat {
		max-width: var(--breedte-slot);
		margin-bottom: var(--ruimte-6);
		font: 500 var(--maat-h2) / 1.25 var(--kop-letter);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	/* ---------- Kaarten: het atelier breed, de andere twee eronder ---------- */
	.kaarten {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gat-items);
	}

	.kaart {
		overflow: hidden;
		border-radius: var(--hoek);
	}

	.kaart h2 {
		/* Zo past 'Wondermuseum' ook op de smalste telefoon op één regel. */
		font-size: min(var(--maat-h2), 7.5vw);
		margin-bottom: var(--gat-tekst);
	}

	.tekst {
		padding: var(--ruimte-5);
	}

	.atelier,
	.museum {
		background: var(--kleur-achtergrond);
	}

	.atelier img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: 15% 50%;
	}

	/* De museumzaal vult de hele bovenkant; op smalle kaarten vallen de zijkanten weg. */
	.zaal {
		position: relative;
		overflow: hidden;
		width: 100%;
		min-height: 11rem;
		aspect-ratio: 5 / 2;
	}

	.zaal :global(svg) {
		position: absolute;
		inset: 0;
		height: 100%;
	}

	.doelen {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--ruimte-5);
	}

	.doelen p {
		margin: 0;
		color: var(--kleur-kop);
		font: 540 var(--maat-h3) / 1.35 var(--kop-letter);
	}

	.doelen ul {
		display: grid;
		gap: var(--ruimte-3);
	}

	.doelen li {
		display: flex;
		align-items: center;
		gap: var(--ruimte-3);
		font-size: var(--maat-lead);
		line-height: 1.3;
	}

	.rondje {
		display: grid;
		flex: none;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--kleur-achtergrond);
	}

	@media (min-width: 700px) {
		.kaarten {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.tekst {
			padding: var(--vlak-binnen);
		}

		.atelier {
			grid-column: 1 / -1;
		}

		.atelier img {
			aspect-ratio: 16 / 9;
		}
	}

	@media (min-width: 1000px) {
		.atelier {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: center;
		}

		.atelier img {
			height: 100%;
			aspect-ratio: 3 / 2;
		}
	}
</style>
