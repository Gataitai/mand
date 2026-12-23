import type { Attachment } from 'svelte/attachments';

/**
 * Meldt of een blok aandacht heeft: met de muis erop, of midden in beeld op een
 * aanraakscherm. Gebruik: `{@attach aandacht((aan) => ...)}`.
 */
export function aandacht(zet: (aan: boolean) => void): Attachment<HTMLElement> {
	return (blok) => {
		if (matchMedia('(hover: hover)').matches) {
			const aan = () => zet(true);
			const uit = () => zet(false);
			blok.addEventListener('pointerenter', aan);
			blok.addEventListener('pointerleave', uit);
			return () => {
				blok.removeEventListener('pointerenter', aan);
				blok.removeEventListener('pointerleave', uit);
			};
		}
		const kijker = new IntersectionObserver(([kijk]) => zet(kijk.isIntersecting), {
			rootMargin: '-45% 0px -45%'
		});
		kijker.observe(blok);
		return () => kijker.disconnect();
	};
}
