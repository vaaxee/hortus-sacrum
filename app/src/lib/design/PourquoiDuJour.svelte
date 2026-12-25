<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Pourquoi } from '#lib/programme/types.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';

	/** Phrase d'une lecture dont la page ne calcule pas la journée (Somme, Évangile, méditation, saint du jour). */
	let { id, date, phrase }: { id: string; date: string; phrase: Snippet<[Pourquoi]> } = $props();
	const vie = journeeVivante(() => date);
	const p = $derived(vie.jr?.pourquoi[id]);
</script>

{#if p}
	{@render phrase(p)}
{:else if vie.jr}
	<p>Cette lecture n’est pas à votre programme de ce jour.</p>
{/if}
