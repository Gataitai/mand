<script lang="ts">
	type Props = {
		naam: string;
		zin: string;
		beeld: string;
		breedte: number;
		hoogte: number;
		kleur: string;
		gedraaid: boolean;
		zet: (open: boolean) => void;
	};

	let { naam, zin, beeld, breedte, hoogte, kleur, gedraaid, zet }: Props = $props();

	let aanwijzer = '';

	function klik(e: MouseEvent) {
		// Een muisklik houdt de badge open; tikken en toetsen wisselen.
		if (e.detail !== 0 && aanwijzer === 'mouse') zet(true);
		else zet(!gedraaid);
	}
</script>

<button
	type="button"
	class={['badge', { gedraaid }]}
	style:--kleur={kleur}
	onpointerenter={(e) => e.pointerType === 'mouse' && zet(true)}
	onpointerleave={(e) => e.pointerType === 'mouse' && zet(false)}
	onpointerdown={(e) => (aanwijzer = e.pointerType)}
	onfocus={(e) => e.currentTarget.matches(':focus-visible') && zet(true)}
	onblur={() => zet(false)}
	onclick={klik}
	onkeydown={(e) => e.key === 'Escape' && zet(false)}
>
	<span class="draai">
		<span class="voor"><img src={beeld} width={breedte} height={hoogte} alt={naam} /></span>
		<span class="achter">
			<strong aria-hidden="true">{naam}</strong>
			<span>{zin}</span>
		</span>
	</span>
</button>

<style>
	.badge {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--vlek);
		background: none;
		color: var(--kleur-tekst);
		font: inherit;
		cursor: pointer;
		perspective: 1000px;
		container-type: inline-size;
		-webkit-tap-highlight-color: transparent;
	}

	.draai {
		display: grid;
		transform-style: preserve-3d;
		transition: transform 0.6s ease;
	}

	.gedraaid .draai {
		transform: rotateY(180deg);
	}

	.voor,
	.achter {
		grid-area: 1 / 1;
		min-width: 0;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}

	img {
		width: 100%;
		pointer-events: none;
	}

	.achter {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: var(--ruimte-1);
		padding: 8% 10%;
		border-radius: var(--vlek);
		background: var(--kleur);
		font-size: var(--maat-klein);
		line-height: 1.3;
		text-align: center;
		text-wrap: balance;
		transform: rotateY(180deg);
	}

	strong {
		font: 550 var(--maat-klein) / 1.25 var(--kop-letter);
	}

	/* Grotere letters als de badge breed genoeg is. */
	@container (min-width: 260px) {
		.achter {
			font-size: var(--maat-tekst);
		}

		strong {
			font-size: var(--maat-h3);
		}
	}

	@container (min-width: 320px) {
		.achter {
			font-size: var(--maat-lead);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.draai,
		.gedraaid .draai,
		.achter {
			transform: none;
			transition: none;
		}

		.achter,
		.gedraaid .voor {
			visibility: hidden;
		}

		.gedraaid .achter {
			visibility: visible;
		}
	}

	/* Zonder JavaScript staat de uitleg onder de badge. */
	@media (scripting: none) {
		.draai {
			display: block;
		}

		.voor,
		.achter {
			display: flex;
			transform: none;
			visibility: visible;
		}
	}
</style>
