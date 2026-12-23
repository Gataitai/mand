<script lang="ts">
	/* Tekening bij een dagdeel: boeken voor de ochtend, een schildersezel voor de middag. */
	let { dagdeel }: { dagdeel: string } = $props();
</script>

<svg viewBox="0 0 260 216" aria-hidden="true">
	{#if dagdeel === 'ochtend'}
		<path class="lijn" d="M14 202h232" />
		<!-- Boeken -->
		<path class="salie" d="M46 170h140a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H46c-9 0-14-7-14-16s5-16 14-16z" />
		<path class="lijn" d="M62 170v32M80 186h78" />
		<path class="wit" d="M60 138h112a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H60a5 5 0 0 1-5-5v-22a5 5 0 0 1 5-5z" />
		<path class="lijn" d="M72 138v32M160 138v32" />
		<path
			class="terracotta"
			d="M50 113l116-6a5 5 0 0 1 5 5l1 21a5 5 0 0 1-5 5H51c-8 0-12-5-12-12s4-13 11-13z"
		/>
		<path class="lijn" d="M66 112l1 26M84 125l64-3" />
		<!-- Appel -->
		<path
			class="klei"
			d="M108 71c-9-9-31-7-31 14 0 14 10 25 19 25 5 0 7-2 12-2s7 2 12 2c9 0 19-11 19-25 0-21-22-23-31-14z"
		/>
		<path class="lijn" d="M108 71c0-8 2-13 6-17" />
		<path class="salie" d="M114 60c4-11 16-14 24-10-3 10-14 15-24 10z" />
		<!-- Potloden en liniaal -->
		<path class="wit" d="M203 142V92l7-14 7 14v50z" />
		<path class="lijn" d="M203 94h14" />
		<path class="salie" d="M221 142l6-62 14 2-6 60z" />
		<path class="lijn" d="M226 94h6M225 105h6M224 116h6M223 127h6" />
		<path class="terracotta" d="M196 140h50l-6 57a6 6 0 0 1-6 5h-26a6 6 0 0 1-6-5z" />
		<!-- Letters en sommen -->
		<path class="lijn" d="M20 82l13-34 13 34M25 70h16M168 42h18M177 33v18M206 40h16M206 49h16" />
	{:else}
		<!-- Schildersezel -->
		<path class="lijn" d="M130 8v18M94 152L74 208M166 152l20 56M130 152v40" />
		<path class="wit" d="M66 26h128a7 7 0 0 1 7 7v98a7 7 0 0 1-7 7H66a7 7 0 0 1-7-7V33a7 7 0 0 1 7-7z" />
		<path class="salie" d="M59 112c18-34 46-34 66-6 18-26 50-28 76 2v23a7 7 0 0 1-7 7H66a7 7 0 0 1-7-7z" />
		<path class="lijn" d="M125 106c6 7 10 13 13 20" />
		<path class="klei" d="M174 60a14 14 0 1 1-28 0 14 14 0 0 1 28 0z" />
		<path class="lijn" d="M80 58c5-7 12-7 16 0 4-7 11-7 16 0" />
		<path class="beige" d="M56 138h148a7 7 0 0 1 0 14H56a7 7 0 0 1 0-14z" />
		<!-- Verfpot met kwasten -->
		<path class="lijn" d="M216 162l-5-36M232 162l7-32" />
		<path class="klei" d="M206 127c-4-9-1-17 1-22 5 4 10 11 9 20z" />
		<path class="salie" d="M234 129c-1-9 5-16 10-19 3 6 4 14 0 21z" />
		<path class="wit" d="M202 162h46v40a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6z" />
		<path class="klei" d="M202 162h46v14c0 7-9 7-9 0 0-5-8-5-8 1v9c0 7-10 7-10 0v-8c0-6-8-6-8 0s-11 6-11-2z" />
		<!-- Muzieknoot en spetters -->
		<path class="lijn" d="M27 84V50l22-6v34" />
		<path class="vol" d="M27 85a8 7 0 1 1-16 0 8 7 0 0 1 16 0zM49 79a8 7 0 1 1-16 0 8 7 0 0 1 16 0z" />
		<path class="klei los" d="M36 172a10 8 0 1 1-20 0 10 8 0 0 1 20 0z" />
		<path class="salie los" d="M50 156a5 5 0 1 1-10 0 5 5 0 0 1 10 0z" />
		<path class="wit los" d="M52 190a6 5 0 1 1-12 0 6 5 0 0 1 12 0z" />
	{/if}
</svg>

<style>
	svg {
		width: 100%;
		height: auto;
		stroke: var(--kleur-tekst);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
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
