<script lang="ts">
	/**
	 * L'arche du parcours : elle encadre l'œuvre de la question et sert de barre d'avancement. À chaque question passée,
	 * un segment pousse (un rameau d'or au trait, deux feuilles) ; à la dernière, la croix se pose à la clef. En grecque,
	 * un portique droit qui se garnit de tesselles ; en française, la nuit, l'arc est brisé. Décor seulement : l'avancement est écrit à côté (« 4 sur 7 »).
	 * Ce qui est déjà poussé à l'ouverture est là d'emblée ; seul le segment gagné bouge (transform et opacité).
	 */
	import type { Snippet } from 'svelte';
	import { untrack } from 'svelte';
	import Ornement from '../design/Ornement.svelte';
	import { contour, HAUTEUR, LARGEUR, segments } from './arche.ts';

	let { total, faits, children }: { total: number; faits: number; children: Snippet } = $props();
	const dejaLa = untrack(() => faits);
	const rameaux = $derived(segments('cintre', total, 18, 0.45));
	const brises = $derived(segments('ogive', total, 18, 0.45));
	const tesselles = $derived(segments('portique', total, 7.6, 0.12));
	const acheve = $derived(faits >= total);
</script>

<div class="arche-avancement" class:acheve>
	{#each [['da-latine da-francaise fr-jour', rameaux, 'cintre'], ['da-grecque', tesselles, 'portique'], ['da-francaise fr-nuit', brises, 'ogive']] as const as [da, segs, forme] (da)}
		<svg class={da} viewBox="0 0 {LARGEUR} {HAUTEUR}" preserveAspectRatio="none" aria-hidden="true">
			<path class="nue" d={contour(forme)} />
			{#each segs.slice(0, Math.min(faits, total)) as s, i (i)}
				<g class="segment" class:pousse={i >= dejaLa} style="transform-origin: {s.depart.x}px {s.depart.y}px">
					{#if forme !== 'portique'}
						<path class="tige" d={s.d} />
						{#each s.attaches as a, k (k)}
							<path
								class="feuille"
								transform="translate({a.x} {a.y}) rotate({a.angle + ((i + k) % 2 ? 42 : -42)})"
								d="M0 0C2.4-2.6 6.2-2.8 8.6 0C6.2 2.8 2.4 2.6 0 0ZM0 0H6"
							/>
						{/each}
					{:else}
						{#each s.attaches as a, k (k)}
							<path class="tesselle" transform="translate({a.x} {a.y}) rotate(45)" d="M-1.9-1.9h3.8v3.8h-3.8z" />
						{/each}
					{/if}
				</g>
			{/each}
		</svg>
	{/each}
	{#if acheve}
		<span class="cle" class:pousse={dejaLa < total}><Ornement nom="croix-pattee" taille={20} /></span>
	{/if}
	<div class="dedans">{@render children()}</div>
</div>

<style>
	.arche-avancement {
		position: relative;
		width: 100%;
		aspect-ratio: 100 / 118;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	path {
		vector-effect: non-scaling-stroke;
	}
	.nue {
		stroke: var(--hs-filet);
		stroke-width: var(--hs-trait);
	}
	.tige {
		stroke: var(--hs-or);
		stroke-width: 1.75px;
	}
	.feuille,
	.tesselle {
		stroke: var(--hs-or);
		stroke-width: 1px;
	}
	/* l'œuvre, dans l'embrasure : à neuf centièmes du bord, comme l'archivolte autour d'une porte */
	.dedans {
		position: absolute;
		inset: 7.6% 9% 0;
	}
	.cle {
		position: absolute;
		left: 50%;
		bottom: calc(100% - 1px);
		margin-left: -10px;
		color: var(--hs-rubrique);
		line-height: 0;
	}
	.segment.pousse {
		animation: pousser 450ms var(--hs-courbe) both;
	}
	.cle.pousse {
		animation: poser 450ms 200ms var(--hs-courbe) both;
	}
	@keyframes pousser {
		from {
			opacity: 0;
			transform: scale(0.55);
		}
	}
	@keyframes poser {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.segment.pousse,
		.cle.pousse {
			animation: none;
		}
	}
</style>
