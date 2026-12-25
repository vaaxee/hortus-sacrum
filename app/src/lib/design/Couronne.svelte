<script lang="ts">
	import type { Couronne } from '#lib/couronnes.ts';
	import './couronnes.css';
	import { BOITE, TON, dessin, motifDe } from './couronnes-dessin.ts';

	/**
	 * La couronne d'une quête : en couleurs une fois achevée, au trait seul (esquisse) tant qu'elle est en cours.
	 * « posee » : les feuilles se posent une à une à l'apparition (l'annonce seulement).
	 */
	let {
		c,
		taille = 64,
		esquisse = false,
		posee = false
	}: { c: Pick<Couronne, 'titre' | 'genre'>; taille?: number; esquisse?: boolean; posee?: boolean } = $props();
</script>

<svg class="hs-couronne {TON[motifDe(c)]}" class:esquisse class:posee viewBox={BOITE} width={taille} height={taille} aria-hidden="true">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- tracés écrits dans l'app, sans donnée de l'utilisateur -->
	{@html dessin(c)}
</svg>
