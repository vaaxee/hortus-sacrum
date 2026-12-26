<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Oeuvre } from '../illustrations.ts';
	import Illustration from './Illustration.svelte';

	/**
	 * Ce qui ouvre une lecture : l'œuvre, et à côté d'elle ce qui se règle ou se choisit (`children`), puis son crédit. En une
	 * colonne, elle reste petite et la lecture commence tout près ; sa place est gardée avant qu'elle n'arrive, la page ne
	 * bouge pas. Au livre ouvert, elle passe en grand sur la page de gauche. Mode église et impression : sans l'œuvre.
	 */
	let {
		oeuvre,
		sans = false,
		livre = true,
		children
	}: {
		oeuvre: Oeuvre | null;
		/** Pas d'œuvre pour cette page : pas de place gardée. */
		sans?: boolean;
		/** La page s'ouvre en deux au grand écran (`main.livre`). */
		livre?: boolean;
		children?: Snippet;
	} = $props();
</script>

<div class="ouverture" class:sans>
	<div class="a-cote">{@render children?.()}</div>
	{#if !sans}<Illustration {oeuvre} taille="9rem" attendre={false} {livre} />{/if}
</div>

<style>
	.a-cote {
		margin-bottom: var(--hs-e3);
	}
	@media screen {
		:global(:root:not([data-eglise])) .ouverture:not(.sans) {
			--oeuvre: clamp(6.5rem, 30vw, 9rem);
			display: grid;
			grid-template: auto 1fr / var(--oeuvre) minmax(0, 1fr);
			gap: 0 var(--hs-e4);
			width: fit-content;
			min-width: min(100%, 22rem);
			max-width: 100%;
			min-height: calc(var(--oeuvre) * 4 / 3);
			margin: 0 auto var(--hs-e4);
		}
		:global(:root:not([data-eglise])) .ouverture:not(.sans) .a-cote {
			grid-area: 1 / 2;
			margin: 0 0 var(--hs-e2);
		}
		:global(:root:not([data-eglise])) .ouverture :global(.illustration) {
			display: contents;
		}
		.ouverture :global(.niche) {
			grid-area: 1 / 1 / 3 / 2;
			align-self: start;
		}
		.ouverture :global(figcaption) {
			grid-area: 2 / 2;
			align-self: end;
			text-align: left;
			font-size: 0.8125rem;
		}
	}
	@media screen and (min-width: 1000px) and (min-height: 560px) {
		:global(:root:not([data-eglise]) .livre) .ouverture:not(.sans) {
			display: block;
			width: auto;
			min-height: 0;
		}
		:global(:root:not([data-eglise]) .livre) .ouverture:not(.sans) .a-cote {
			margin: var(--hs-e3) 0;
		}
		:global(:root:not([data-eglise]) .livre) .ouverture :global(.illustration) {
			display: grid;
		}
		:global(.livre) .ouverture :global(.niche),
		:global(.livre) .ouverture :global(figcaption) {
			grid-area: auto;
		}
		:global(.livre) .ouverture :global(figcaption) {
			text-align: center;
			font-size: 0.875rem;
		}
	}
</style>
