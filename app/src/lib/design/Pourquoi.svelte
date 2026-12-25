<script lang="ts">
	import PourquoiDuJour from './PourquoiDuJour.svelte';
	import type { Pourquoi } from '#lib/programme/types.ts';

	/**
	 * « Pourquoi aujourd'hui ? » : sous le titre d'une prière, une ligne à toucher ; elle ouvre la phrase du jour, puis sa
	 * source en petit. `phrases` : déjà calculées par la page ; sinon `id` et `date`, calculés seulement à l'ouverture.
	 */
	let {
		phrases = [],
		id,
		date,
		invite = false
	}: { phrases?: (Pourquoi | undefined)[]; id?: string; date?: string; invite?: boolean } = $props();
	const dites = $derived(phrases.filter((p): p is Pourquoi => !!p));
	let ouvert = $state(false);
	/** « p. 120 », « n° 13 », « 13 juillet » ne se coupent pas en fin de ligne. */
	const liee = (t: string) => t.replace(/(\b[pt]\.|n°|\b\d{1,2}(?= \p{Ll}{3})) /gu, '$1\u00a0');
</script>

{#if dites.length || id}
	<details class="pourquoi" class:invite bind:open={ouvert}>
		<summary>Pourquoi aujourd’hui ?</summary>
		{#if id && date}
			{#if ouvert}<PourquoiDuJour {id} {date} {phrase} />{/if}
		{:else}
			{#each dites as p, k (k)}{@render phrase(p)}{/each}
		{/if}
	</details>
{/if}

{#snippet phrase(p: Pourquoi)}
	<p class="phrase">{liee(p.texte)}</p>
	<p class="source">{liee(p.source)}</p>
{/snippet}

<style>
	.pourquoi {
		max-width: 32ch;
		margin-inline: auto;
		text-align: center;
	}
	.pourquoi.invite {
		margin-inline: 0;
		text-align: left;
	}
	summary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		list-style: none;
		cursor: pointer;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-lapis);
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '';
		width: 6px;
		height: 6px;
		border-right: 1.5px solid;
		border-bottom: 1.5px solid;
		transform: translateY(-2px) rotate(45deg);
	}
	.pourquoi[open] summary::after {
		transform: translateY(2px) rotate(225deg);
	}
	.pourquoi .phrase {
		margin: 0;
		font-style: italic;
		line-height: 1.4;
		text-wrap: pretty;
	}
	.pourquoi .source {
		margin: 8px 0 var(--hs-e3);
		text-wrap: pretty;
		font-size: 0.9375rem;
		line-height: 1.4;
		color: var(--hs-encre-douce);
	}
</style>
