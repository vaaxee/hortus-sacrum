<script lang="ts">
	import { page } from '$app/state';
	import Ornement from '#lib/design/Ornement.svelte';

	/**
	 * Page d'erreur : au lieu d'un « Internal Error » muet, le message réel, pour que l'utilisateur puisse le signaler.
	 */
	const absente = $derived(page.status === 404);
</script>

<svelte:head><title>{absente ? 'Page introuvable' : 'Erreur'} — Hortus Sacrum</title></svelte:head>

<main class="page" role="alert">
	<div class="tete-page">
		<h1>{absente ? 'Cette page n’existe pas' : 'Une erreur est survenue'}</h1>
		<Ornement nom="fleuron" />
	</div>
	<p>La page «&nbsp;{page.url.pathname}&nbsp;» n’a pas pu s’afficher. Vos données ne sont pas touchées.</p>
	<p><a class="bouton" href="/">Revenir à aujourd’hui</a></p>
	{#if !absente}
		<p class="petit">
			Une capture de cet écran suffit à la signaler : <span class="detail">{page.status}, {page.error?.message ?? 'erreur inconnue'}</span>
		</p>
	{/if}
</main>

<style>
	main {
		display: grid;
		gap: var(--hs-e4);
		justify-items: center;
		text-align: center;
	}
	main p {
		margin: 0;
	}
	.detail {
		overflow-wrap: anywhere;
	}
</style>
