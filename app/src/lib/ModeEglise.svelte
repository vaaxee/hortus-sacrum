<script lang="ts">
	import { eglise } from './apparence.ts';
	import { tick } from 'svelte';
	import Icone from './design/Icone.svelte';
	import { garderLaLigne } from './ligne-lue.ts';
	import { garderAllume } from './veille.ts';

	/**
	 * Mode église (décision du 22 nov.) : un bouton discret sur les pages de prière (pratique, office). Actif, il pose
	 * <html data-eglise> (grand corps de lecture, barre d'onglets et éléments secondaires masqués : app.css) et garde
	 * l'écran allumé (veille.ts), relâché à la sortie du mode ou de la page.
	 */
	/** Le texte grossit et l'image s'efface : la ligne lue reste à sa hauteur. */
	const basculer = () =>
		garderLaLigne(() => {
			eglise.update((v) => !v);
			return tick();
		}, enFondu);
	/** Le cierge s'allume : la page passe en fondu d'un corps à l'autre ; sans transitions, ou sans mouvement, d'un coup. */
	function enFondu(faire: () => Promise<void>) {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return faire();
		const html = document.documentElement;
		html.dataset.cierge = '';
		const vt = document.startViewTransition(faire);
		const fin = () => delete html.dataset.cierge;
		vt.ready.catch(() => undefined);
		vt.finished.then(fin, fin);
	}

	$effect(() => {
		if (!$eglise) return;
		const html = document.documentElement;
		html.dataset.eglise = '';
		const relacher = garderAllume();
		return () => {
			delete html.dataset.eglise;
			relacher();
		};
	});
</script>

<button
	class="icone mode-eglise"
	aria-label="Mode église"
	aria-pressed={$eglise}
	title={$eglise ? 'Quitter le mode église' : 'Mode église : grand texte, écran allumé'}
	onclick={basculer}><Icone nom="cierge" taille={22} /></button
>

<style>
	/* la flamme : premier tracé du cierge (Icone.svelte) */
	.mode-eglise :global(svg > path:first-child) {
		transition: fill var(--hs-duree-lente) var(--hs-courbe);
	}
	.mode-eglise[aria-pressed='true'] :global(svg > path:first-child) {
		fill: var(--hs-or);
	}
</style>
