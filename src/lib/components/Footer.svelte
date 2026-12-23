<script lang="ts">
	import { page } from '$app/state';
	import { href, paginas } from '#lib/menu.ts';

	let { inert = false }: { inert?: boolean } = $props();
</script>

<footer class="donker" {inert}>
	<div class="rij binnen">
		<div>
			<p class="naam">CBS het Wonderwijs</p>
			<p>Christelijke daltonschool</p>
			<!-- PLACEHOLDER: CONTACTGEGEVENS -->
		</div>
		<nav aria-label="Alle pagina’s">
			<ul>
				{#each paginas as item (item.route)}
					<li>
						<a
							class="tekstlink"
							href={href(item.route)}
							aria-current={page.route.id === item.route ? 'page' : undefined}>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>
	</div>
</footer>

<style>
	footer {
		/* Voorkomt een haarlijn tussen de inhoud en de footer. */
		position: relative;
		margin-top: -1px;
		padding: var(--ruimte-7) var(--marge);
	}

	.rij {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--gat-kop) var(--gat-kolommen);
	}

	p {
		margin: 0;
	}

	.naam {
		color: var(--kleur-kop);
		font: 540 var(--maat-h3) / 1.25 var(--kop-letter);
	}

	a {
		text-decoration-color: transparent;
	}

	a:hover,
	a[aria-current='page'] {
		text-decoration-color: currentColor;
	}
</style>
