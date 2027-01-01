<script lang="ts">
	/** Les prières d'un groupe, à cocher : les mêmes lignes à la première ouverture et au Profil (choix.ts). */
	import type { Choix } from './choix.ts';
	import Ornement from './design/Ornement.svelte';

	let {
		lignes,
		pris,
		dit,
		cocher
	}: {
		lignes: Choix[];
		pris: Set<string>;
		/** Ce que la ligne ajoute aujourd'hui (« 16 min »), ou quand elle vient. */
		dit: (c: Choix) => string;
		cocher: (c: Choix, oui: boolean) => void;
	} = $props();
</script>

<div class="liste-choix">
	{#each lignes as c, i (c.id)}
		<label class="option" class:pris={pris.has(c.id)} style="--n: {i + 2}">
			<input type="checkbox" checked={pris.has(c.id)} onchange={(ev) => cocher(c, ev.currentTarget.checked)} />
			<span class="carre" aria-hidden="true">
				{#if pris.has(c.id)}
					<span class="da-grecque"><Ornement nom="petales" taille={20} /></span>
					<span class="da-latine da-francaise"><Ornement nom="brin" taille={20} /></span>
				{/if}
			</span>
			<span class="nom"
				>{c.nom}{#if c.aide}<small>{c.aide}</small>{/if}</span
			>
			<span class="dit">{dit(c)}</span>
		</label>
	{/each}
</div>

<style>
	.liste-choix {
		display: grid;
		gap: var(--hs-e2);
	}
	/* une prière : une ligne entière à toucher */
	.option {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 56px;
		margin: 0;
		padding: 7px 14px;
		border: var(--hs-trait) solid var(--hs-filet);
		line-height: 1.2;
		cursor: pointer;
		transition:
			border-color var(--hs-duree-vive) var(--hs-courbe),
			background-color var(--hs-duree-vive) var(--hs-courbe);
		-webkit-tap-highlight-color: transparent;
	}
	.option:hover {
		border-color: var(--hs-or);
	}
	.option.pris {
		border-color: var(--hs-or);
		background: color-mix(in srgb, var(--hs-or) 12%, var(--hs-fond));
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
	}
	.option:has(:focus-visible) {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	/* la vraie case couvre la ligne, invisible ; son dessin est à côté, celui de la liste du jour (Case.svelte) */
	.option input[type='checkbox'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
	}
	.carre {
		flex: none;
		width: 26px;
		height: 26px;
		margin: 0;
		display: grid;
		place-items: center;
		background: var(--hs-fond);
		border: var(--hs-trait) solid var(--hs-encre-douce);
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
		color: var(--hs-fond);
		transition:
			border-color var(--hs-duree-vive) var(--hs-courbe),
			background-color var(--hs-duree-vive) var(--hs-courbe);
	}
	.carre > span {
		display: grid;
		margin: 0;
		color: inherit;
	}
	.pris .carre {
		border-color: var(--hs-vert);
		background: var(--hs-vert);
		box-shadow:
			inset 0 0 0 2px var(--hs-vert),
			inset 0 0 0 2.75px color-mix(in srgb, var(--hs-or) 70%, var(--hs-vert));
	}
	.carre :global(.trace) {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: tracer var(--hs-duree) var(--hs-courbe) forwards;
	}
	.carre :global(.trace:nth-child(2)) {
		animation-delay: 80ms;
	}
	.carre :global(.trace:nth-child(3)) {
		animation-delay: 160ms;
	}
	.carre :global(.trace:nth-child(4)) {
		animation-delay: 240ms;
	}
	@keyframes tracer {
		to {
			stroke-dashoffset: 0;
		}
	}
	/* le texte courant, non les petites capitales des étiquettes de formulaire (app.css) */
	.nom {
		flex: 1;
		min-width: 0;
		margin: 0;
		font: inherit;
		font-size: 1.125rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		line-height: 1.2;
		color: var(--hs-encre);
	}
	.nom small,
	.dit {
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		font-variant-caps: normal;
		letter-spacing: var(--hs-chasse-interface);
		line-height: 1.4;
		color: var(--hs-encre-douce);
	}
	.nom small {
		display: block;
		margin-top: 2px;
	}
	.dit {
		flex: none;
		margin: 0;
		text-align: right;
		font-variant-numeric: lining-nums tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) {
		.carre :global(.trace) {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
</style>
