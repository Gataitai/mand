<script lang="ts">
	import '@fontsource-variable/fredoka';
	import '@fontsource-variable/figtree';
	import '#lib/styles/app.css';
	import { onNavigate } from '$app/navigation';
	import favicon from '#lib/assets/favicon.svg';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let menuOpen = $state(false);

	// Zachte overgang bij het wisselen van pagina, als de browser dat kan.
	onNavigate((navigatie) => {
		if (!document.startViewTransition) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		return new Promise((klaar) => {
			document.startViewTransition(async () => {
				klaar();
				await navigatie.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={favicon} />
</svelte:head>

<a class="skiplink" href="#inhoud">Naar de inhoud</a>
<Header bind:menuOpen />
<main id="inhoud" tabindex="-1" inert={menuOpen}>
	{@render children()}
</main>
<Footer inert={menuOpen} />
