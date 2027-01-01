<script lang="ts">
	/* global __POIDS_GRANDES_IMAGES__ -- posé par vite.config.ts */
	import { onMount } from 'svelte';
	import {
		etatGrandesImages,
		grandesImagesVoulues,
		reglerGrandesImages,
		reprendreGrandesImages,
		type EtatGrandesImages
	} from './hors-ligne.ts';

	/** « Garder aussi les grandes images » : une case, et où en est le téléchargement tant que la page est ouverte. */
	const possible = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
	const poids = Math.round(__POIDS_GRANDES_IMAGES__ / 1e6);
	let voulu = $state(grandesImagesVoulues());
	let arrete = $state(false);
	let etat = $state.raw<EtatGrandesImages | null>(null);
	let enLigne = $state(typeof navigator === 'undefined' || navigator.onLine);
	const complet = $derived(!!etat && etat.gardees >= etat.total);
	onMount(() => {
		if (!possible) return;
		let minuterie: ReturnType<typeof setTimeout>;
		let fini = false;
		const suivre = async () => {
			if (voulu) {
				etat = (await etatGrandesImages().catch(() => null)) ?? etat;
				// le navigateur arrête un service worker trop longtemps occupé : on lui redemande
				if (voulu && enLigne && etat && !complet && !etat.placePleine) reprendreGrandesImages();
			}
			if (!fini) minuterie = setTimeout(suivre, 2000);
		};
		suivre();
		return () => {
			fini = true;
			clearTimeout(minuterie);
		};
	});
	function regler(oui: boolean) {
		voulu = oui;
		arrete = !oui;
		etat = null;
		reglerGrandesImages(oui);
	}
	const nombre = (n: number) => n.toLocaleString('fr-FR');
</script>

<svelte:window ononline={() => (enLigne = true)} onoffline={() => (enLigne = false)} />

{#if possible}
	<label class="case"
		><input type="checkbox" checked={voulu} onchange={(e) => regler(e.currentTarget.checked)} /> Garder aussi les grandes images ({nombre(
			poids
		)}&nbsp;Mo)</label
	>
	<p class="aide chiffres-alignes" data-test="grandes-images">
		{#if !voulu}
			{arrete ? 'Les images déjà prises restent sur l’appareil.' : 'Faites-le en wifi.'}
		{:else if complet}
			Toutes les grandes images sont sur cet appareil.
		{:else if etat}
			Images gardées : {nombre(etat.gardees)} sur {nombre(etat.total)}.
			{#if etat.placePleine}
				La place manque sur l’appareil : le téléchargement s’est arrêté. Ce qui est déjà gardé reste.
			{:else if enLigne}
				Restez en wifi.
			{:else}
				Le téléchargement reprendra avec le réseau.
			{/if}
		{:else}
			Faites-le en wifi.
		{/if}
	</p>
{/if}
