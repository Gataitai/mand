<script lang="ts">
	import Dagslinger from '#lib/components/Dagslinger.svelte';
	import foto from '#lib/assets/wonderatelier.webp';
	import { begintijd, eindtijd, momenten } from '#lib/inhoud/dagrooster.ts';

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
	</div>
</div>

<section class="sectie" aria-labelledby="atelier">
	<div class="binnen">
		<div class="atelier">
			<img
				src={foto}
				width="1198"
				height="674"
				alt="Kinderen schilderen, tekenen en knutselen aan grote houten tafels in Het Wonderatelier"
				loading="lazy"
			/>
			<div>
				<h2 id="atelier">Het Wonderatelier</h2>
				<p>
					In het Wonderatelier krijgen kinderen de ruimte om te experimenteren met verschillende
					materialen en technieken. Ze ontdekken hun talenten, gebruiken hun verbeeldingskracht en
					leren van en met elkaar.
				</p>
				<h3>Het Wondermuseum</h3>
				<p>In het Wondermuseum kunnen creatieve werken een bijzondere plek krijgen.</p>
			</div>
		</div>
		<p>
			Door daltononderwijs en creatieve vakken met elkaar te verbinden, stimuleren we kinderen om
			initiatief te nemen, samen te werken, nieuwe mogelijkheden te ontdekken en te reflecteren op
			hun eigen ontwikkeling.
		</p>
	</div>
</section>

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
		font: 450 var(--maat-h3) / 1.4 var(--kop-letter);
	}

	.atelier {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gat-kolommen);
		align-items: center;
		margin-bottom: var(--gat-kop);
	}

	.atelier img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: 15% 50%;
		border-radius: var(--hoek);
	}

	.atelier h3 {
		margin-top: var(--gat-kop);
	}

	@media (min-width: 1000px) {
		.atelier {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
	}
</style>
