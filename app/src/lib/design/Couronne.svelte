<script lang="ts">
	import type { Couronne } from '#lib/couronnes.ts';
	import './couronnes.css';
	import { BOITE, TON, dessin, motifDe, type Parti } from './couronnes-dessin.ts';

	/** La couronne d'une quête : enluminée une fois achevée, au trait seul (esquisse) tant qu'elle est en cours. */
	let {
		c,
		parti,
		taille = 56,
		esquisse = false
	}: { c: Pick<Couronne, 'titre' | 'genre'>; parti: Parti; taille?: number; esquisse?: boolean } = $props();
	const [, , l, h] = $derived(BOITE[parti].split(' ').map(Number));
</script>

<svg
	class="hs-couronne {TON[motifDe(c)]} p{parti}"
	class:esquisse
	viewBox={BOITE[parti]}
	width={taille}
	height={(taille * h) / l}
	aria-hidden="true"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- tracés écrits dans l'app, sans donnée de l'utilisateur -->
	{@html dessin(parti, c)}
</svg>
