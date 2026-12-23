<script lang="ts">
	import { vakiconen } from '#lib/inhoud/vakiconen.ts';

	let { naam }: { naam: string } = $props();
</script>

{#if vakiconen[naam]}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d={vakiconen[naam]} /></svg>
{/if}

<style>
	svg {
		flex: none;
		width: 1.3em;
		height: 1.3em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.9;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
