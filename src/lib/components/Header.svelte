<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount, tick } from 'svelte';
	import logo from '#lib/assets/logo.webp';
	import { href, menu } from '#lib/menu.ts';

	let { menuOpen = $bindable(false) }: { menuOpen?: boolean } = $props();

	let gehydrateerd = $state(false);
	// Label van het geopende uitklapmenu.
	let open = $state<string | null>(null);
	let geopendDoorZweven = false;
	let menuKnop: HTMLButtonElement;
	let header: HTMLElement;

	const isBreed = () => matchMedia('(min-width: 700px)').matches;
	const kanZweven = (e: PointerEvent) =>
		e.pointerType === 'mouse' && isBreed() && matchMedia('(hover: hover)').matches;

	function zet(label: string | null) {
		open = label;
		geopendDoorZweven = false;
	}

	function sluitAlles() {
		menuOpen = false;
		zet(null);
	}

	function wisselMenu() {
		menuOpen = !menuOpen;
		// Op de telefoon staan de subpagina's meteen zichtbaar.
		const groep = menu.find((item) => 'items' in item);
		zet(menuOpen && groep ? groep.label : null);
	}

	function klik(e: MouseEvent, label: string) {
		// Na openen door zweven houdt de eerste muisklik het menu open.
		if (geopendDoorZweven && e.detail !== 0) {
			geopendDoorZweven = false;
			return;
		}
		zet(open === label ? null : label);
	}

	function binnen(e: PointerEvent, label: string) {
		if (!kanZweven(e) || open === label) return;
		zet(label);
		geopendDoorZweven = true;
	}

	function buiten(e: PointerEvent & { currentTarget: HTMLElement }) {
		if (!kanZweven(e)) return;
		if (!e.currentTarget.querySelector('ul :focus-visible')) zet(null);
	}

	async function pijl(e: KeyboardEvent & { currentTarget: HTMLElement }, label: string) {
		if (e.key !== 'ArrowDown') return;
		e.preventDefault();
		zet(label);
		const link = e.currentTarget.parentElement?.querySelector('a');
		// Wachten tot het paneel zichtbaar is, anders kan het geen focus krijgen.
		await tick();
		link?.focus();
	}

	function focusWeg(e: FocusEvent & { currentTarget: HTMLElement }) {
		const naar = e.relatedTarget as Node | null;
		if (isBreed() && naar && !e.currentTarget.contains(naar)) zet(null);
	}

	function sluitEnFocus() {
		sluitAlles();
		menuKnop.focus();
	}

	// Zolang het telefoonmenu openstaat blijft de Tab-toets binnen de header.
	function houdBinnen(e: KeyboardEvent) {
		const doelen = [...header.querySelectorAll<HTMLElement>('a[href], button')].filter(
			(el) => el.getClientRects().length > 0
		);
		const nu = doelen.indexOf(document.activeElement as HTMLElement);
		const volgende = (nu + (e.shiftKey ? -1 : 1) + doelen.length) % doelen.length;
		e.preventDefault();
		doelen[nu < 0 ? 0 : volgende].focus();
	}

	function toets(e: KeyboardEvent) {
		if (menuOpen && e.key === 'Tab') return houdBinnen(e);
		if (e.key !== 'Escape') return;
		if (menuOpen) {
			sluitEnFocus();
		} else if (open) {
			const li = header.querySelector('li.open');
			const hadFocus = li?.contains(document.activeElement);
			zet(null);
			if (hadFocus) li?.querySelector('button')?.focus();
		}
	}

	function klikBuiten(e: MouseEvent) {
		if (isBreed() && !(e.target as Element).closest('li.groep')) zet(null);
	}

	afterNavigate(sluitAlles);

	onMount(() => {
		gehydrateerd = true;
		const breed = matchMedia('(min-width: 700px)');
		breed.addEventListener('change', sluitAlles);
		return () => breed.removeEventListener('change', sluitAlles);
	});

	// Pagina niet laten scrollen zolang het telefoonmenu openstaat.
	$effect(() => {
		if (!menuOpen) return;
		document.documentElement.style.overflow = 'hidden';
		return () => (document.documentElement.style.overflow = '');
	});
</script>

<svelte:window onkeydown={toets} onclick={klikBuiten} />

<header bind:this={header} class={{ js: gehydrateerd, 'menu-open': menuOpen }}>
	<div class="rij binnen">
		<!-- LOGO: vervang src/lib/assets/logo.webp om het logo te wijzigen. -->
		<a class="logo" href={href('/')} aria-label="CBS het Wonderwijs, naar de homepagina">
			<img src={logo} width="733" height="257" alt="" />
		</a>

		<button
			bind:this={menuKnop}
			type="button"
			class="menuknop"
			aria-expanded={menuOpen}
			aria-controls="hoofdmenu"
			onclick={wisselMenu}
		>
			<span class="strepen" aria-hidden="true"></span>
			<!-- Beide woorden liggen op elkaar, zodat de knop even breed blijft. -->
			<span class="woorden">
				<span class={{ verborgen: menuOpen }}>Menu</span>
				<span class={{ verborgen: !menuOpen }}>Sluiten</span>
			</span>
		</button>

		{#if menuOpen}
			<!-- Tikken naast het menu sluit het. Met het toetsenbord kan dat met Escape. -->
			<div class="achtergrond" role="presentation" onclick={sluitEnFocus}></div>
		{/if}

		<nav id="hoofdmenu" aria-label="Hoofdmenu">
			<ul class="menu">
				{#each menu as item, i (item.label)}
					{#if 'items' in item}
						<li
							class={[
								'groep',
								{
									open: open === item.label,
									actief: item.items.some((sub) => sub.route === page.route.id)
								}
							]}
							onpointerenter={(e) => binnen(e, item.label)}
							onpointerleave={buiten}
							onfocusout={focusWeg}
						>
							<button
								type="button"
								class="hoofd"
								aria-expanded={open === item.label}
								aria-controls="submenu-{i}"
								onclick={(e) => klik(e, item.label)}
								onkeydown={(e) => pijl(e, item.label)}
							>
								{item.label}
								<svg class="pijl" viewBox="0 0 16 10" aria-hidden="true">
									<path d="M2 2l6 6 6-6" />
								</svg>
							</button>
							<div class="paneel">
								<ul id="submenu-{i}">
									{#each item.items as sub (sub.route)}
										<li>
											<a
												href={href(sub.route)}
												aria-current={page.route.id === sub.route ? 'page' : undefined}
												onclick={sluitAlles}>{sub.label}</a
											>
										</li>
									{/each}
								</ul>
							</div>
						</li>
					{:else}
						<li>
							<a
								class="hoofd"
								href={href(item.route)}
								aria-current={page.route.id === item.route ? 'page' : undefined}
								onclick={sluitAlles}>{item.label}</a
							>
						</li>
					{/if}
				{/each}
			</ul>
		</nav>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 20;
		padding-inline: var(--marge);
		background: var(--kleur-achtergrond);
		view-transition-name: kop;
	}

	.rij {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: min(var(--gat-items), 3vw);
		height: var(--kop-hoogte);
	}

	.logo {
		flex: 0 1 auto;
		min-width: 0;
	}

	.logo img {
		width: auto;
		max-width: 100%;
		height: auto;
		max-height: var(--logo-hoogte);
	}

	.menu,
	.paneel ul {
		display: flex;
		flex-direction: column;
	}

	.hoofd,
	.menuknop,
	.paneel a {
		display: flex;
		align-items: center;
		gap: var(--ruimte-1);
		min-height: var(--knop-hoogte);
		padding: var(--ruimte-1) var(--ruimte-4);
		border: 0;
		border-radius: var(--hoek-knop);
		background: none;
		color: var(--kleur-tekst);
		font: 500 var(--maat-tekst) / 1.25 var(--kop-letter);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}

	.pijl {
		flex: none;
		width: 0.8em;
		height: 0.5em;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: rotate 0.2s;
	}

	.open .pijl,
	header:not(.js) .groep:hover .pijl {
		rotate: 180deg;
	}

	/* ---------- Menuknop (alleen op de telefoon) ---------- */
	/* Niet groter dan de schermbreedte toelaat, ook bij een grote standaardletter. */
	.menuknop {
		flex: none;
		justify-content: center;
		padding-inline: min(var(--ruimte-3), 4vw);
		background: var(--kleur-vlak);
		font-size: min(var(--maat-tekst), 5.6vw);
	}

	.strepen {
		position: relative;
		width: 1.1em;
		height: 0.75em;
	}

	.strepen::before,
	.strepen::after {
		content: '';
		position: absolute;
		left: 0;
		width: 100%;
		height: 2px;
		border-radius: var(--hoek-knop);
		background: currentColor;
		transition:
			top 0.2s,
			rotate 0.2s;
	}

	.strepen::before {
		top: 0.1em;
	}

	.strepen::after {
		top: calc(0.65em - 2px);
	}

	.menu-open .strepen::before,
	.menu-open .strepen::after {
		top: calc(0.375em - 1px);
		rotate: 45deg;
	}

	.menu-open .strepen::after {
		rotate: -45deg;
	}

	.woorden {
		display: grid;
	}

	.woorden span {
		grid-area: 1 / 1;
	}

	.verborgen {
		visibility: hidden;
	}

	/* ---------- Breed scherm: uitklapmenu ---------- */
	@media (min-width: 700px) {
		.menuknop,
		.achtergrond {
			display: none;
		}

		.menu {
			flex-direction: row;
			gap: var(--gat-knoppen);
		}

		.paneel ul {
			gap: var(--gat-knoppen);
		}

		.hoofd:hover,
		.open > .hoofd {
			background: var(--kleur-vlak-zacht);
		}

		a[aria-current='page'],
		.actief > .hoofd {
			background: var(--kleur-vlak);
		}

		.groep {
			position: relative;
		}

		/* De bovenruimte overbrugt het gat, zodat de muis het menu niet verlaat. */
		.paneel {
			position: absolute;
			top: 100%;
			right: 0;
			width: max-content;
			padding-top: var(--ruimte-2);
			visibility: hidden;
		}

		.paneel ul {
			padding: var(--ruimte-2);
			border-radius: var(--hoek);
			background: var(--kleur-uitklap);
			box-shadow: var(--schaduw);
			--kleur-focus: var(--kleur-focus-op-donker);
		}

		.paneel a:not([aria-current='page']) {
			color: var(--kleur-uitklap-tekst);
		}

		.paneel a:not([aria-current='page']):hover {
			background: var(--kleur-uitklap-hover);
		}

		.open .paneel,
		header:not(.js) .groep:hover .paneel,
		header:not(.js) .groep:focus-within .paneel {
			visibility: visible;
		}
	}

	/* ---------- Telefoon: menu onder de header ---------- */
	@media not all and (min-width: 700px) {
		.achtergrond {
			position: fixed;
			inset: var(--kop-hoogte) 0 0;
			background: color-mix(in srgb, var(--kleur-vlak-donker) 45%, transparent);
		}

		nav {
			display: none;
			position: fixed;
			inset: var(--kop-hoogte) 0 auto;
			max-height: calc(100dvh - var(--kop-hoogte));
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: var(--ruimte-2) var(--marge) var(--ruimte-4);
			border-radius: 0 0 var(--hoek) var(--hoek);
			background: var(--kleur-vlak-zacht);
			box-shadow: var(--schaduw);
		}

		.menu-open nav {
			display: block;
			animation: openen 0.2s ease-out;
		}

		.menu {
			gap: var(--ruimte-1);
		}

		/*
		 * De tekst begint precies onder de linkerkant van het logo. De gekleurde vlakken
		 * steken daarom iets uit in de marge.
		 */
		.hoofd {
			justify-content: space-between;
			width: calc(100% + 2 * var(--ruimte-2));
			min-height: var(--rij-hoogte);
			margin-inline: calc(-1 * var(--ruimte-2));
			padding-inline: var(--ruimte-2);
			font-size: var(--maat-h3);
		}

		.paneel {
			display: none;
		}

		.open .paneel {
			display: block;
		}

		.paneel ul {
			gap: var(--ruimte-1);
			margin-inline: calc(-1 * var(--ruimte-2));
			padding: var(--ruimte-2);
			border-radius: var(--hoek);
			background: var(--kleur-achtergrond);
		}

		/* Iets ingesprongen: hoort bij het kopje erboven. */
		.paneel a {
			padding-inline: var(--ruimte-3);
		}

		.hoofd:active,
		.paneel a:active {
			background: var(--kleur-band);
		}

		/* De huidige pagina wint altijd van aanraken of zweven. */
		nav a[aria-current='page'] {
			background: var(--kleur-vlak);
			font-weight: 600;
		}
	}

	@keyframes openen {
		from {
			opacity: 0;
			translate: 0 calc(-1 * var(--ruimte-3));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pijl,
		.strepen::before,
		.strepen::after {
			transition: none;
		}

		.menu-open nav {
			animation: none;
		}
	}

	/* Zonder JavaScript staan alle links gewoon onder het logo. */
	@media (scripting: none) {
		@media not all and (min-width: 700px) {
			header {
				position: static;
			}

			.rij {
				flex-direction: column;
				align-items: stretch;
				height: auto;
				padding-block: var(--ruimte-2);
			}

			.logo {
				align-self: center;
			}

			.menuknop {
				display: none;
			}

			nav {
				display: block;
				position: static;
				max-height: none;
				padding-inline: var(--ruimte-2);
				box-shadow: none;
			}

			.paneel {
				display: block;
			}
		}
	}
</style>
