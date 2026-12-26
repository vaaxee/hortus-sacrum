<script lang="ts">
	import type { Offrandes } from '#lib/programme/types.ts';

	/**
	 * Courte offrande avant une prière répétée dans la journée : celle de la récitation à venir, selon les cases cochées ;
	 * la journée finie, la dernière reste. Toutes occupent la même place, la page ne bouge pas quand l'une cède à l'autre.
	 * `faites` inconnu (base pas encore lue) : la place est gardée, rien ne paraît, pour ne pas montrer la mauvaise.
	 */
	let { offrandes, faites }: { offrandes: Offrandes; faites: number | undefined } = $props();
	const ici = $derived(faites === undefined ? -1 : Math.min(faites, offrandes.formules.length - 1));
</script>

<div class="offrandes">
	{#each offrandes.formules as f, k (k)}
		<div class="offrande" class:ici={k === ici}>
			<p class="pc moment">{f.moment}</p>
			<p class="formule">{f.texte}</p>
		</div>
	{/each}
</div>

<style>
	.offrandes {
		display: grid;
		margin: var(--hs-e4) 0;
		font-size: calc(var(--hs-echelle-eglise, 1) * 1em);
	}
	.offrande {
		grid-area: 1 / 1;
		visibility: hidden;
		opacity: 0;
		text-align: center;
		transition:
			opacity 0.35s var(--hs-courbe),
			visibility 0s 0.35s;
	}
	/* l'ancienne s'efface, puis la nouvelle paraît */
	.offrande.ici {
		visibility: visible;
		opacity: 1;
		transition: opacity 0.6s 0.3s var(--hs-courbe);
	}
	.moment {
		margin: 0 0 var(--hs-e1, 4px);
		color: var(--hs-rubrique);
	}
	.formule {
		margin: 0;
		font-style: italic;
		text-wrap: balance;
	}
	@media (prefers-reduced-motion: reduce) {
		.offrande,
		.offrande.ici {
			transition: none;
		}
	}
	/* sur le papier, rien ne se coche : les trois à la suite */
	@media print {
		.offrandes {
			row-gap: 8pt;
		}
		.offrande {
			grid-area: auto;
			visibility: visible;
			opacity: 1;
			break-inside: avoid;
		}
	}
</style>
