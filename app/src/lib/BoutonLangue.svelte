<script lang="ts">
	/**
	 * Le bouton « Latin » (ou « Français ») : un seul dans toute l'app (langues.ts). Avec `cle`, le choix se garde pour cette
	 * prière et le geste est suivi par la mise en page générale ; une page qui a déjà son réglage passe `ouvert` et `basculer`.
	 */
	import { depliees } from './langues.ts';

	let { cle, nom = 'Latin', ouvert, basculer }: { cle?: string; nom?: string; ouvert?: boolean; basculer?: () => void } = $props();
</script>

<button type="button" class="langue" data-langue={cle} aria-expanded={ouvert ?? (!!cle && $depliees.has(cle))} onclick={basculer}
	>{nom}</button
>
