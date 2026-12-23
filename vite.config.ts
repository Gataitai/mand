import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';

// De submap van de website. GitHub Pages vult BASE_PATH zelf in; lokaal is het leeg.
const submap = loadEnv('production', '.', 'BASE_PATH').BASE_PATH ?? '';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Bouwt alle pagina's als losse HTML-bestanden in de map build/.
			// 404.html wordt door de webserver getoond bij een onbekend adres.
			adapter: adapter({ fallback: '404.html' }),

			paths: { base: submap as '' | `/${string}` }
		})
	]
});
