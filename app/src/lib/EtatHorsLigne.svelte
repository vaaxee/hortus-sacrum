<script lang="ts">
	import { onMount } from 'svelte';
	import { etatHorsLigne, type EtatHorsLigne } from './hors-ligne.ts';

	/** « Tout est sur cet appareil », ou où en est le téléchargement, suivi tant que la page est ouverte. */
	const possible = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
	let etat = $state.raw<EtatHorsLigne | null>(null);
	let enLigne = $state(typeof navigator === 'undefined' || navigator.onLine);
	const complet = $derived(!!etat && etat.gardes >= etat.total);
	onMount(() => {
		if (!possible) return;
		let minuterie: ReturnType<typeof setTimeout>;
		let fini = false;
		const suivre = async () => {
			etat = (await etatHorsLigne().catch(() => null)) ?? etat;
			if (!fini && !complet) minuterie = setTimeout(suivre, 2000);
		};
		suivre();
		return () => {
			fini = true;
			clearTimeout(minuterie);
		};
	});
	const nombre = (n: number) => n.toLocaleString('fr-FR');
</script>

<svelte:window ononline={() => (enLigne = true)} onoffline={() => (enLigne = false)} />

{#if possible}
	<p class="petit chiffres-alignes" data-test="hors-ligne">
		{#if complet}
			Tout est sur cet appareil : prières, lectures, offices et images se lisent sans réseau.
		{:else if etat}
			{nombre(etat.gardes)} fichiers sur {nombre(etat.total)} sont sur cet appareil.
			{enLigne ? 'Le téléchargement continue tant que l’app est ouverte.' : 'Le téléchargement reprendra avec le réseau.'}
		{:else}
			{enLigne
				? 'L’app se télécharge sur cet appareil ; gardez-la ouverte pour pouvoir ensuite la lire sans réseau.'
				: 'L’app n’est pas encore tout entière sur cet appareil : le téléchargement reprendra avec le réseau.'}
		{/if}
	</p>
{/if}
