<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Icone from '#lib/design/Icone.svelte';
	import VosReponses from '#lib/VosReponses.svelte';

	// « ?temps » : droit à la dernière question, le temps de chaque jour
	let main: HTMLElement;
	afterNavigate(() => {
		if (page.url.searchParams.has('temps')) [...main.querySelectorAll('.question')].at(-1)?.scrollIntoView({ block: 'center' });
	});
</script>

<svelte:head><title>Vos réponses — Hortus Sacrum</title></svelte:head>

<main class="page entree" bind:this={main}>
	<a class="retour" href="/profil/moi"><Icone nom="retour" taille={16} /> Moi</a>
	<VosReponses />
</main>

<style>
	/* le titre de la section est celui de la page */
	main :global(#reponses) {
		margin-top: 0;
	}
	main :global(#reponses > h2) {
		text-align: center;
		font-size: var(--hs-t3);
		margin-bottom: var(--hs-e4);
	}
</style>
