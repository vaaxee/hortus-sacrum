<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { ancienneAdresse } from '#lib/profil/adresses.ts';

	/**
	 * Ancienne adresse : les réglages sont dans « L'application », une porte du Profil. Le lien de connexion par courriel
	 * revient ici (compte.ts) : sa requête et son fragment sont gardés.
	 */
	onMount(() => {
		goto(ancienneAdresse(location.search, location.hash) ?? '/profil/application', { replaceState: true });
	});
</script>

<svelte:head><title>Réglages — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<p class="petit">Les réglages sont maintenant dans <a href="/profil/application">le Profil</a>.</p>
</main>
