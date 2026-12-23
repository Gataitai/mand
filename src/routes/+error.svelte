<script lang="ts">
	import { page } from '$app/state';
	import { href } from '#lib/menu.ts';

	const nietGevonden = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{nietGevonden ? 'Pagina niet gevonden' : 'Er ging iets mis'} | CBS het Wonderwijs</title>
	<meta name="description" content="Deze pagina kan niet worden getoond." />
</svelte:head>

<div class="sectie band-vlak">
	<div class="binnen">
		<h1>{nietGevonden ? 'Deze pagina is niet gevonden' : 'Er ging iets mis'}</h1>
		<p>
			{nietGevonden
				? 'Misschien is de pagina verplaatst. Vanaf de homepagina vind je alles terug.'
				: 'Probeer het straks nog eens, of ga terug naar de homepagina.'}
		</p>
		<p class="knoppen"><a class="knop" href={href('/')}>Naar de homepagina</a></p>
	</div>
</div>
