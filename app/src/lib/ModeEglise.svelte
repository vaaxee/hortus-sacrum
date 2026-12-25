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
		});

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
