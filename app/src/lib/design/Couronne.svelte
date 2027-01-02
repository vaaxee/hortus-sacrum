<script lang="ts">
	import type { Couronne } from '#lib/couronnes.ts';
	import { BOITE, dessin } from './couronnes-dessin.ts';

	/** Une quête en chemin : la couronne de feuillage au trait seul, comme un dessin préparatoire. Reçue, elle prend sa forme (Recompense.svelte). */
	let { c, taille = 64 }: { c: Pick<Couronne, 'titre' | 'genre'>; taille?: number } = $props();
</script>

<svg class="hs-couronne" viewBox={BOITE} width={taille} height={taille} aria-hidden="true">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- tracés écrits dans l'app, sans donnée de l'utilisateur -->
	{@html dessin(c)}
</svg>

<style>
	svg {
		flex: none;
		overflow: visible;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	svg :global(:is(path, circle)) {
		fill: none;
		stroke: var(--hs-encre-douce);
		stroke-opacity: 0.8;
	}
</style>
