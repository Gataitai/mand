<script lang="ts">
	import { blokken } from '#lib/inhoud/leerlingen.ts';
	import { href } from '#lib/menu.ts';
</script>

<svelte:head>
	<title>Onze leerlingen | CBS het Wonderwijs</title>
	<meta
		name="description"
		content="Onze leerlingen van CBS het Wonderwijs. Aan deze pagina wordt nog gewerkt."
	/>
</svelte:head>

<div class="sectie band-warm">
	<div class="binnen">
		<h1>Onze leerlingen</h1>
		<p class="lead">Aan deze pagina wordt nog gewerkt. De inhoud volgt later.</p>
	</div>
</div>

<div class="sectie">
	<div class="binnen">
		<div class="blokken">
			{#each blokken as blok (blok.titel)}
				<section>
					<h2>{blok.titel}</h2>
					<p>{blok.tekst}</p>
				</section>
			{/each}
		</div>
		<p class="knoppen">
			<a class="knop" href={href('/ons-wonderwijs/een-dag-bij-ons-op-school')}
				>Een dag bij ons op school</a
			>
			<a class="tekstlink" href={href('/ons-wonderwijs/onze-speerpunten')}>Onze speerpunten</a>
		</p>
	</div>
</div>

<style>
	.blokken {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
		gap: var(--gat-items);
	}

	section {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: var(--vlak-binnen);
		border: var(--ruimte-2) solid var(--kleur-kader);
		border-radius: var(--hoek);
		background: var(--kleur-vlak-zacht);
	}

	@media (min-width: 700px) {
		section {
			aspect-ratio: 4 / 3;
		}
	}

	h2 {
		margin-bottom: var(--gat-tekst);
		font-size: var(--maat-h3);
		line-height: 1.25;
	}
</style>
