<script lang="ts" module>
	/** Une ligne à cocher : une prière (choix.ts) ou un objet que l'on porte (ouverture/parcours.ts). */
	export interface Ligne {
		id: string;
		nom: string;
		aide?: string;
		/** Rangée derrière « En voir d'autres », sous ce titre (vide : sans titre). */
		derriere?: string;
	}
</script>

<script lang="ts" generics="T extends Ligne">
	/**
	 * Les lignes d'un groupe, à cocher : les mêmes à la première ouverture et au Profil. Les plus particulières attendent derrière
	 * « En voir d'autres », qui dit combien sont déjà prises : rien de coché ne se cache.
	 */
	import type { Snippet } from 'svelte';
	import Ornement from './design/Ornement.svelte';

	let {
		lignes,
		pris,
		dit,
		cocher,
		suite
	}: {
		lignes: T[];
		pris: Set<string>;
		/** Ce que la ligne ajoute aujourd'hui (« 16 min »), ou quand elle vient. */
		dit?: (c: T) => string;
		cocher: (c: T, oui: boolean) => void;
		/** Sous une ligne cochée : ce qu'elle change, ou une précision à donner. */
		suite?: Snippet<[T]>;
	} = $props();

	const devant = $derived(lignes.filter((c) => c.derriere === undefined));
	const autres = $derived(lignes.filter((c) => c.derriere !== undefined));
	const titres = $derived([...new Set(autres.map((c) => c.derriere!))]);
	const prises = $derived(autres.filter((c) => pris.has(c.id)).length);
</script>

{#snippet ligne(c: T, i: number)}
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
		{#if dit}<span class="dit">{dit(c)}</span>{/if}
	</label>
	{#if suite && pris.has(c.id)}{@render suite(c)}{/if}
{/snippet}

<div class="liste-choix">
	{#each devant as c, i (c.id)}{@render ligne(c, i)}{/each}
	{#if autres.length}
		<details style="--n: {devant.length + 2}">
			<summary>
				<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
				<span class="voir">En voir d’autres</span>
				<span class="dit"
					>{autres.length}{#if prises}, dont {prises} {prises > 1 ? 'prises' : 'prise'}{/if}</span
				>
			</summary>
			{#each titres as t (t)}
				{#if t}<h3>{t}</h3>{/if}
				<div class="liste-choix">
					{#each autres.filter((c) => c.derriere === t) as c (c.id)}{@render ligne(c, -2)}{/each}
				</div>
			{/each}
		</details>
	{/if}
</div>

<style>
	.liste-choix {
		display: grid;
		/* un mot long, texte agrandi, n'élargit jamais la page */
		grid-template-columns: minmax(0, 1fr);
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
	/* la suite : une ligne sans case, fermée d'abord */
	summary {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 48px;
		padding: 0 14px;
		cursor: pointer;
		list-style: none;
		-webkit-tap-highlight-color: transparent;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	summary svg {
		flex: none;
		margin-inline: 4px;
		fill: none;
		stroke: var(--hs-or-texte);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform var(--hs-duree-vive) var(--hs-courbe);
	}
	details[open] summary svg {
		transform: rotate(180deg);
	}
	summary .dit {
		flex: 0 1 auto;
	}
	.voir {
		flex: 1;
		font-size: 1.125rem;
		line-height: 1.2;
		color: var(--hs-rubrique);
	}
	h3 {
		margin: var(--hs-e3) 0 var(--hs-e2);
		font-family: var(--hs-lecture, inherit);
		font-size: var(--hs-t1);
		font-weight: 400;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.06em;
		text-align: start;
		color: var(--hs-rubrique);
	}
	/* le texte courant, non les petites capitales des étiquettes de formulaire (app.css) */
	.nom {
		flex: 1;
		min-width: 0;
		overflow-wrap: break-word;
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
		summary svg {
			transition: none;
		}
		.carre :global(.trace) {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
</style>
