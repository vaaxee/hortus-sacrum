<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Oeuvre } from '../illustrations.ts';
	import Illustration from './Illustration.svelte';

	/**
	 * Ce qui ouvre une lecture : l'œuvre, et à côté d'elle ce qui se règle ou se choisit (`children`), puis son crédit. En une
	 * colonne, elle reste petite et la lecture commence tout près ; sa place est gardée avant qu'elle n'arrive, la page ne
	 * bouge pas. Au livre ouvert, elle passe en grand sur la page de gauche. Mode église et impression : sans l'œuvre.
	 * « grande » (prières, dévotions) : comme à l'ouverture des bréviaires (`.ouvre`, app.css), l'œuvre d'abord, sur les deux
	 * tiers de la largeur, puis ce qui l'accompagne ; au livre ouvert, la même page de gauche que les lectures.
	 */
	let {
		oeuvre,
		sans = false,
		livre = true,
		grande = false,
		children
	}: {
		oeuvre: Oeuvre | null;
		/** Pas d'œuvre pour cette page : pas de place gardée. */
		sans?: boolean;
		/** La page s'ouvre en deux au grand écran (`main.livre`). */
		livre?: boolean;
		/** L'œuvre en grand, avant le reste. */
		grande?: boolean;
		children?: Snippet;
	} = $props();
</script>

{#if grande}
	<div class="en-grand">
		{#if !sans}
			<div class="ouvre pyle">
				{#if oeuvre}<Illustration {oeuvre} taille="100%" attendre={false} grande {livre} />{:else}<div
						class="illustration place"
					></div>{/if}
			</div>
		{/if}
		<div class="a-cote">{@render children?.()}</div>
	</div>
{:else}
	<div class="ouverture" class:sans>
		<div class="a-cote">{@render children?.()}</div>
		{#if !sans}<Illustration {oeuvre} taille="9rem" attendre={false} {livre} />{/if}
	</div>
{/if}

<style>
	.en-grand {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
	}
	.en-grand .ouvre {
		margin-bottom: var(--hs-e3);
	}
	/* la place de l'œuvre et de son crédit, avant qu'on sache laquelle : la page ne bouge pas */
	.place {
		aspect-ratio: 3 / 4;
		margin-bottom: calc(var(--hs-e2) + 3.5rem);
	}
	.en-grand :global(figcaption) {
		min-height: 3.5rem;
	}
	:global(:root[data-da='grecque']) .en-grand .place {
		box-sizing: content-box;
		width: calc(min(100% - 20px, 15rem) - 60px);
		border: 30px solid transparent;
		margin-bottom: calc(var(--hs-e4) + 3.5rem);
	}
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
		:global(:root:not([data-eglise]) .hs .livre) .en-grand .ouvre {
			width: 100%;
			margin-bottom: 0;
		}
		:global(:root:not([data-eglise]) .livre) .en-grand .a-cote {
			order: -1;
			margin: var(--hs-e3) 0;
		}
		:global(.livre) .en-grand :global(figcaption) {
			min-height: 0;
		}
		:global(:root:not([data-eglise]) .livre) .ouverture:not(.sans) {
			display: block;
			width: auto;
			min-height: 0;
		}
		/* entre un titre et une œuvre centrés, il est sur le même axe qu'eux */
		:global(:root:not([data-eglise]) .livre) .ouverture:not(.sans) .a-cote {
			margin: var(--hs-e3) 0;
			text-align: center;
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
