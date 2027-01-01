<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';

	/** Une page du Profil : le retour vers sa porte, un titre, une phrase au plus, puis un seul sujet. */
	let {
		titre,
		note = '',
		retour,
		children
	}: { titre: string; note?: string; retour: [href: string, nom: string]; children: Snippet } = $props();
</script>

<svelte:head><title>{titre} — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<a class="retour" href={retour[0]}><Icone nom="retour" taille={16} /> {retour[1]}</a>
	<div class="tete-page">
		<h1>{titre}</h1>
		<Ornement nom="fleuron" />
		{#if note}<p class="petit">{note}</p>{/if}
	</div>
	{@render children()}
</main>
