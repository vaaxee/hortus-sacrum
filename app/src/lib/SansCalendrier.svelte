<script lang="ts">
	import { CALENDRIER_LIVRE, horsDuCalendrier } from './calendrier.ts';
	import Ornement from './design/Ornement.svelte';
	import PasEncoreLa from './PasEncoreLa.svelte';

	/** Un jour dont le calendrier manque : hors des années livrées, ou pas encore sur l'appareil. */
	let { date }: { date: string } = $props();
	const longue = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
	const lisible = $derived(!Number.isNaN(Date.parse(date + 'T12:00:00')));
</script>

<main class="page entree">
	<div class="tete-page">
		<h1>{lisible ? longue(date) : 'Date illisible'}</h1>
		<Ornement nom="fleuron" />
	</div>
	{#if !lisible || horsDuCalendrier(date)}
		<p>
			Le calendrier de l’app va du {longue(CALENDRIER_LIVRE.debut)} au {longue(CALENDRIER_LIVRE.fin)}.
			{#if lisible}Ce jour n’y est pas.{/if}
		</p>
	{:else}
		<PasEncoreLa quoi="Le calendrier de ce jour" />
	{/if}
	<p><a class="bouton" href="/">Revenir à aujourd’hui</a></p>
</main>

<style>
	main {
		text-align: center;
	}
</style>
