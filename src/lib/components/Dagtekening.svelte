<script lang="ts">
	/*
	 * Tekening bij een dagdeel: boeken voor de ochtend, een schildersezel voor de middag.
	 * Met `dagdeel="bloemen"`: drie verschillende bloemen, want ieder kind is uniek.
	 * Met `dagdeel="museum"`: een brede museumzaal die de hele bovenkant van een kaart vult.
	 *
	 * - `levend`: de losse delen maken na elkaar een sprongetje.
	 * - CSS-variabele `--p` (0 tot 1) op een blok eromheen: hoe ver de tekening is opgebouwd.
	 *   Elk deel verschijnt zodra `--p` voorbij zijn eigen `--s` komt. Zonder `--p` is hij af.
	 */
	let { dagdeel, levend = false }: { dagdeel: string; levend?: boolean } = $props();
</script>

<svg
	viewBox={dagdeel === 'museum' ? '0 0 560 224' : '0 0 260 216'}
	preserveAspectRatio={dagdeel === 'museum' ? 'xMidYMid slice' : undefined}
	class={{ levend }}
	aria-hidden="true"
>
	{#if dagdeel === 'ochtend'}
		<path class="lijn" d="M14 202h232" />
		<!-- Boeken -->
		<path class="salie" d="M46 170h140a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H46c-9 0-14-7-14-16s5-16 14-16z" />
		<path class="lijn" d="M62 170v32M80 186h78" />
		<g class="deel" style:--s="0.05">
			<path class="wit" d="M60 138h112a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H60a5 5 0 0 1-5-5v-22a5 5 0 0 1 5-5z" />
			<path class="lijn" d="M72 138v32M160 138v32" />
		</g>
		<g class="deel" style:--s="0.2">
			<path
				class="terracotta"
				d="M50 113l116-6a5 5 0 0 1 5 5l1 21a5 5 0 0 1-5 5H51c-8 0-12-5-12-12s4-13 11-13z"
			/>
			<path class="lijn" d="M66 112l1 26M84 125l64-3" />
		</g>
		<!-- Appel -->
		<g class="deel" style:--s="0.36">
			<path
				class="klei"
				d="M108 71c-9-9-31-7-31 14 0 14 10 25 19 25 5 0 7-2 12-2s7 2 12 2c9 0 19-11 19-25 0-21-22-23-31-14z"
			/>
			<path class="lijn" d="M108 71c0-8 2-13 6-17" />
			<path class="salie" d="M114 60c4-11 16-14 24-10-3 10-14 15-24 10z" />
		</g>
		<!-- Potlood en liniaal, achter de beker -->
		<g class="deel" style:--s="0.5">
			<path class="wit" d="M203 142V92l7-14 7 14v50z" />
			<path class="lijn" d="M203 94h14" />
		</g>
		<g class="deel" style:--s="0.6">
			<path class="salie" d="M221 142l6-62 14 2-6 60z" />
			<path class="lijn" d="M226 94h6M225 105h6M224 116h6M223 127h6" />
		</g>
		<path class="terracotta" d="M196 140h50l-6 57a6 6 0 0 1-6 5h-26a6 6 0 0 1-6-5z" />
		<!-- Letter en som -->
		<path class="lijn deel" style:--s="0.7" d="M20 82l13-34 13 34M25 70h16" />
		<path class="lijn deel" style:--s="0.76" d="M168 42h18M177 33v18" />
		<path class="lijn deel" style:--s="0.82" d="M206 40h16M206 49h16" />
	{:else if dagdeel === 'bloemen'}
		<path class="lijn" d="M8 202h244" />
		<!-- Links: een hart -->
		<g class="deel" style:--s="0.05">
			<path class="lijn" d="M48 162V112" />
			<path class="salie" d="M48 148c2-13 12-19 24-17-1 12-11 19-24 17z" />
			<path class="klei" d="M48 116C28 102 20 90 23 78c3-12 19-13 25-1 6-12 22-11 25 1 3 12-5 24-25 38z" />
		</g>
		<path class="wit" d="M22 160h52l-6 37a6 6 0 0 1-6 5H34a6 6 0 0 1-6-5z" />
		<!-- Midden: een hoge, lachende bloem -->
		<g class="deel" style:--s="0.25">
			<path class="lijn" d="M130 152V78" />
			<path class="salie" d="M130 132c-2-14-13-21-27-18 1 13 13 21 27 18z" />
			<path class="salie" d="M130 116c2-13 12-20 25-17-1 12-12 20-25 17z" />
			{#each [0, 45, 90, 135, 180, 225, 270, 315] as hoek (hoek)}
				<ellipse class="beige" cx="130" cy="22" rx="10" ry="15" transform="rotate({hoek} 130 48)" />
			{/each}
			<circle class="wit" cx="130" cy="48" r="18" />
			<path class="lijn" d="M123 44v1M137 44v1M122 53c4 5 12 5 16 0" />
		</g>
		<path class="salie" d="M100 150h60v46a6 6 0 0 1-6 6h-48a6 6 0 0 1-6-6z" />
		<path class="lijn" d="M100 168h60" />
		<!-- Rechts: een tulp -->
		<g class="deel" style:--s="0.45">
			<path class="lijn" d="M212 170v-46" />
			<path class="salie" d="M212 166c-14-4-20-17-17-32 12 5 19 17 17 32z" />
			<path class="wit" d="M190 84l11 10 11-16 11 16 11-10c5 22-4 42-22 42s-27-20-22-42z" />
		</g>
		<path class="beige" d="M184 170h56c0 20-9 32-28 32s-28-12-28-32z" />
	{:else if dagdeel === 'museum'}
		<!-- De vloer loopt door tot voorbij de randen, voor elke breedte van de kaart. -->
		<path class="beige" d="M-60 190h680v70H-60z" />
		<!-- Schilderij met heuvels, met een bankje ervoor -->
		<g class="deel" style:--s="0.05">
			<path class="lijn" d="M62 38l30-22 30 22" />
			<path class="beige" d="M36 38h112v84H36z" />
			<path class="wit" d="M48 50h88v60H48z" />
			<path class="klei" d="M122 67a8 8 0 1 1-16 0 8 8 0 0 1 16 0z" />
			<path class="salie" d="M48 96c12-20 32-20 44-4 12-14 32-14 44 2v16H48z" />
		</g>
		<path class="lijn" d="M58 176v28M126 176v28" />
		<path class="salie" d="M44 164h96v12H44z" />
		<!-- Hart -->
		<g class="deel" style:--s="0.15">
			<path class="salie" d="M176 34h66v66h-66z" />
			<path class="wit" d="M187 45h44v44h-44z" />
			<path class="klei" d="M209 81c-10-7-14-13-13-19 2-6 10-6 13 0 3-6 11-6 13 0 1 6-3 12-13 19z" />
		</g>
		<!-- Kasteel op een sokkel -->
		<path class="wit" d="M246 158h72v46h-72z" />
		<path class="beige" d="M238 146h88v12h-88z" />
		<g class="deel" style:--s="0.25">
			<path class="beige" d="M254 146v-42h10v9h10v-9h16v9h10v-9h10v42z" />
			<path class="klei" d="M274 146v-10a8 8 0 0 1 16 0v10z" />
		</g>
		<!-- Regenboog -->
		<g class="deel" style:--s="0.35">
			<path class="lijn" d="M362 32l34-20 34 20" />
			<path class="wit" d="M340 32h112v72H340z" />
			<path class="klei" d="M360 92a36 36 0 0 1 72 0z" />
			<path class="beige" d="M371 92a25 25 0 0 1 50 0z" />
			<path class="salie" d="M382 92a14 14 0 0 1 28 0z" />
		</g>
		<!-- Vaas op een lage sokkel -->
		<path class="salie" d="M364 172h64v32h-64z" />
		<g class="deel" style:--s="0.45">
			<path
				class="klei"
				d="M386 126h20c-2 8 0 10 5 15 9 9 6 25-4 31h-22c-10-6-13-22-4-31 5-5 7-7 5-15z"
			/>
			<path class="lijn" d="M380 150h32" />
		</g>
		<!-- Portret -->
		<g class="deel" style:--s="0.55">
			<path class="beige" d="M480 22h56v72h-56z" />
			<path class="wit" d="M522 58a14 14 0 1 1-28 0 14 14 0 0 1 28 0z" />
			<path class="lijn" d="M503 56v1M513 56v1M502 63c4 4 8 4 12 0M494 54c4-14 24-14 28 0" />
		</g>
		<!-- Plant -->
		<g class="deel" style:--s="0.65">
			<path class="lijn" d="M508 172v-34" />
			<path class="salie" d="M508 164c-18-1-28-13-27-30 16 2 27 13 27 30z" />
			<path class="salie" d="M508 154c0-17 9-29 26-32 3 17-8 30-26 32z" />
		</g>
		<path class="wit" d="M486 172h44l-6 32h-32z" />
	{:else}
		<!-- Schildersezel -->
		<path class="lijn" d="M130 8v18M94 152L74 208M166 152l20 56M130 152v40" />
		<path class="wit" d="M66 26h128a7 7 0 0 1 7 7v98a7 7 0 0 1-7 7H66a7 7 0 0 1-7-7V33a7 7 0 0 1 7-7z" />
		<g class="deel" style:--s="0.05">
			<path class="klei" d="M174 60a14 14 0 1 1-28 0 14 14 0 0 1 28 0z" />
		</g>
		<g class="deel heuvels" style:--s="0.2">
			<path class="salie" d="M59 112c18-34 46-34 66-6 18-26 50-28 76 2v23a7 7 0 0 1-7 7H66a7 7 0 0 1-7-7z" />
			<path class="lijn" d="M125 106c6 7 10 13 13 20" />
		</g>
		<path class="lijn deel" style:--s="0.36" d="M80 58c5-7 12-7 16 0 4-7 11-7 16 0" />
		<path class="beige" d="M56 138h148a7 7 0 0 1 0 14H56a7 7 0 0 1 0-14z" />
		<!-- Verfpot met kwasten -->
		<g class="deel" style:--s="0.48">
			<path class="lijn" d="M216 162l-5-36" />
			<path class="klei" d="M206 127c-4-9-1-17 1-22 5 4 10 11 9 20z" />
		</g>
		<g class="deel" style:--s="0.56">
			<path class="lijn" d="M232 162l7-32" />
			<path class="salie" d="M234 129c-1-9 5-16 10-19 3 6 4 14 0 21z" />
		</g>
		<path class="wit" d="M202 162h46v40a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6z" />
		<path class="klei" d="M202 162h46v14c0 7-9 7-9 0 0-5-8-5-8 1v9c0 7-10 7-10 0v-8c0-6-8-6-8 0s-11 6-11-2z" />
		<!-- Muzieknoot en spetters -->
		<g class="deel" style:--s="0.66">
			<path class="lijn" d="M27 84V50l22-6v34" />
			<path class="vol" d="M27 85a8 7 0 1 1-16 0 8 7 0 0 1 16 0zM49 79a8 7 0 1 1-16 0 8 7 0 0 1 16 0z" />
		</g>
		<path class="klei los deel" style:--s="0.74" d="M36 172a10 8 0 1 1-20 0 10 8 0 0 1 20 0z" />
		<path class="salie los deel" style:--s="0.78" d="M50 156a5 5 0 1 1-10 0 5 5 0 0 1 10 0z" />
		<path class="wit los deel" style:--s="0.82" d="M52 190a6 5 0 1 1-12 0 6 5 0 0 1 12 0z" />
	{/if}
</svg>

<style>
	svg {
		width: 100%;
		height: auto;
		overflow: visible;
		stroke: var(--kleur-tekst);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.deel {
		--klaar: clamp(0, (var(--p, 1) - var(--s)) * 6, 1);
		opacity: var(--klaar);
		transform: translateY(calc((1 - var(--klaar)) * -26px));
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}

	/* De heuvels groeien vanaf de onderrand van het schilderij omhoog. */
	.heuvels {
		transform: scaleY(var(--klaar));
	}

	.levend .deel {
		animation: spring 0.7s ease-in-out calc(var(--s) * 1.1s) 2;
	}

	.levend .heuvels {
		animation-name: deinen;
	}

	@keyframes spring {
		0%,
		100% {
			transform: none;
		}
		35% {
			transform: translateY(-10px) rotate(-6deg);
		}
		70% {
			transform: translateY(0) rotate(4deg);
		}
	}

	@keyframes deinen {
		0%,
		100% {
			transform: none;
		}
		40% {
			transform: scaleY(1.12);
		}
		75% {
			transform: scaleY(0.96);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.levend .deel {
			animation: none;
		}
	}

	.lijn {
		fill: none;
	}

	.los {
		stroke: none;
	}

	.vol {
		fill: var(--kleur-tekst);
	}

	.wit {
		fill: var(--wit);
	}

	.beige {
		fill: var(--beige);
	}

	.salie {
		fill: var(--salie);
	}

	.terracotta {
		fill: var(--terracotta);
	}

	.klei {
		fill: var(--klei);
	}
</style>
