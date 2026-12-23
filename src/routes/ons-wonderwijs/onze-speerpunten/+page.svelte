<script lang="ts">
	import { kernwaarden } from '#lib/inhoud/kernwaarden.ts';

	/* Welke kaart leeft: onder de muis, of midden in beeld op een aanraakscherm. */
	let actief = $state<string | null>(null);

	function volg(naam: string) {
		return (kaart: HTMLElement) => {
			const aan = () => (actief = naam);
			const uit = () => {
				if (actief === naam) actief = null;
			};
			if (matchMedia('(hover: hover)').matches) {
				kaart.addEventListener('pointerenter', aan);
				kaart.addEventListener('pointerleave', uit);
				return () => {
					kaart.removeEventListener('pointerenter', aan);
					kaart.removeEventListener('pointerleave', uit);
				};
			}
			const kijker = new IntersectionObserver(
				([kijk]) => (kijk.isIntersecting ? aan() : uit()),
				{ rootMargin: '-45% 0px -45%' }
			);
			kijker.observe(kaart);
			return () => kijker.disconnect();
		};
	}
</script>

<svelte:head>
	<title>Onze speerpunten | CBS het Wonderwijs</title>
	<meta
		name="description"
		content="Eigenaarschap, verbinding en verwondering vormen de basis van ons onderwijs."
	/>
</svelte:head>

<div class="sectie">
	<div class="binnen">
		<h1>Onze speerpunten</h1>
		<h2>Onze kernwaarden</h2>
		<p class="lead">
			Bij CBS het Wonderwijs vormen eigenaarschap, verbinding en verwondering de basis van ons
			onderwijs. Vanuit onze christelijke identiteit, daltonvisie en aandacht voor creativiteit
			geven wij ieder kind de ruimte om zich te ontwikkelen.
		</p>
		<div class="waarden">
			{#each kernwaarden as waarde (waarde.naam)}
				<!-- De beweging is alleen versiering; alle tekst staat er altijd. -->
				<section
					class={{ actief: actief === waarde.naam }}
					style:--kleur={waarde.kleur}
					style:--inktkleur={waarde.inkt}
					{@attach volg(waarde.naam)}
				>
					<!-- Eigen icoonbestand uit het project, geen invoer van bezoekers. -->
					<div class="icoon" aria-hidden="true">{@html waarde.icoon}</div>
					<div>
						<h3>{waarde.naam}</h3>
						<p>{waarde.tekst}</p>
					</div>
				</section>
			{/each}
		</div>
	</div>
</div>

<div class="sectie band-vlak">
	<div class="binnen">
		<p class="slotzin">
			Zelf verantwoordelijkheid nemen, samen groeien en met verwondering de wereld ontdekken.
		</p>
	</div>
</div>

<style>
	.waarden {
		display: grid;
		gap: var(--gat-items);
		margin-top: var(--gat-kop);
	}

	/* Op de telefoon staan icoon en naam naast elkaar, met de tekst eronder. */
	section {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: var(--ruimte-3);
		padding: var(--vlak-binnen);
		border-radius: var(--hoek);
		background: var(--kleur);
		transition:
			scale 0.35s cubic-bezier(0.3, 1.4, 0.5, 1),
			box-shadow 0.35s;
	}

	.actief {
		position: relative;
		z-index: 1;
		scale: 1.02;
		box-shadow: var(--schaduw);
	}

	section > div:last-child {
		display: contents;
	}

	section p {
		grid-column: 1 / -1;
	}

	.icoon {
		width: min(4.5rem, 16vw);
		color: var(--inktkleur);
	}

	/* Vaste hoogte, zodat elk icoon helemaal zichtbaar is. */
	.icoon :global(svg) {
		width: 100%;
		height: 4.5rem;
		overflow: visible;
	}

	/* ---------- De tekeningen komen tot leven ---------- */
	.icoon :global(path) {
		transform-box: fill-box;
		transform-origin: center;
	}

	/* Elke tekening: de stralen lichten na elkaar op. */
	.actief .icoon :global(.straal) {
		animation: straal 0.9s ease-in-out 2;
	}

	.actief .icoon :global(.straal + .straal) {
		animation-delay: 0.12s;
	}

	.actief .icoon :global(.straal + .straal + .straal) {
		animation-delay: 0.24s;
	}

	.actief .icoon :global(.straal + .straal + .straal + .straal) {
		animation-delay: 0.36s;
	}

	.actief .icoon :global(.straal + .straal + .straal + .straal + .straal) {
		animation-delay: 0.48s;
	}

	/* Eigenaarschap: het potlood schrijft en het lijstje wordt afgevinkt. */
	.actief .icoon :global(.potlood) {
		transform-origin: 0% 100%;
		animation: schrijf 1.8s ease-in-out;
	}

	.actief .icoon :global(.regel) {
		transform-origin: 0% 50%;
		animation: regel 0.5s ease-out both;
	}

	.actief .icoon :global(.vink) {
		animation: vink 0.45s cubic-bezier(0.3, 1.8, 0.5, 1) both;
	}

	.actief .icoon :global(.vink.een) {
		animation-delay: 0.45s;
	}

	.actief .icoon :global(.regel.twee) {
		animation-delay: 0.8s;
	}

	.actief .icoon :global(.vink.twee) {
		animation-delay: 1.25s;
	}

	/* Verbinding: het hart klopt en de mensen komen iets omhoog. */
	.actief .icoon :global(.hart) {
		animation: klop 0.9s ease-in-out 2;
	}

	.actief .icoon :global(.mensen) {
		transform-origin: 50% 100%;
		animation: opveren 0.9s ease-in-out 2;
	}

	/* Verwondering: het plantje groeit op en wiegt na. */
	.actief .icoon :global(.plant) {
		transform-origin: 50% 100%;
		animation: groei 1.8s ease-out;
	}

	@keyframes straal {
		50% {
			opacity: 0.25;
			transform: scale(0.6);
		}
	}

	@keyframes schrijf {
		0%,
		100% {
			transform: none;
		}
		15% {
			transform: translate(-32%, -45%) rotate(4deg);
		}
		35% {
			transform: translate(-8%, -45%) rotate(-3deg);
		}
		50% {
			transform: translate(-32%, -12%) rotate(4deg);
		}
		75% {
			transform: translate(-8%, -12%) rotate(-3deg);
		}
	}

	@keyframes regel {
		from {
			transform: scaleX(0);
		}
	}

	@keyframes vink {
		from {
			opacity: 0;
			transform: scale(0.2) rotate(-25deg);
		}
	}

	@keyframes klop {
		20% {
			transform: scale(1.16);
		}
		40% {
			transform: scale(0.97);
		}
		60% {
			transform: scale(1.1);
		}
	}

	@keyframes opveren {
		30% {
			transform: scaleY(1.04);
		}
	}

	@keyframes groei {
		0% {
			transform: scale(0.45);
		}
		35% {
			transform: scale(1.06) rotate(-5deg);
		}
		60% {
			transform: rotate(4deg);
		}
		80% {
			transform: rotate(-2deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		section {
			transition: none;
		}

		.actief {
			scale: none;
		}

		.actief .icoon :global(path) {
			animation: none !important;
		}
	}

	/* Naam van de waarde in de grootte van een h2. */
	h3 {
		margin: 0;
		color: var(--inktkleur);
		font-size: min(var(--maat-h2), 7vw);
		line-height: 1.15;
	}

	@media (min-width: 700px) {
		section {
			grid-template-columns: 10rem minmax(0, 1fr);
			column-gap: var(--gat-kolommen);
		}

		section > div:last-child {
			display: block;
		}

		.icoon {
			width: 100%;
		}

		.icoon :global(svg) {
			height: 9rem;
		}

		h3 {
			margin-bottom: var(--gat-tekst);
			font-size: var(--maat-h2);
		}
	}

	@media (min-width: 1000px) {
		section {
			grid-template-columns: 14rem minmax(0, 1fr);
		}

		.icoon :global(svg) {
			height: 11rem;
		}
	}
</style>
