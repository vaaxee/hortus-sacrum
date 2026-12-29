<script lang="ts">
	/** Sous le titre : pourquoi ce jour de semaine porte l'office d'un dimanche (30 décembre), et la source. Rien les autres jours. */
	import { noteDuReport, SOURCE_DU_REPORT, type Jour } from '#lib/calendrier.ts';

	let { jour }: { jour: Jour } = $props();
	const note = $derived(noteDuReport(jour));
</script>

{#if note}
	<p class="report">{note} <span class="imprime">{SOURCE_DU_REPORT}</span></p>
{/if}

<style>
	.report {
		margin: 0;
		font-size: 1rem;
		line-height: 1.4;
		text-wrap: balance;
	}
	.imprime {
		display: block;
		margin-top: var(--hs-e1);
		font-size: 0.875rem;
		color: var(--hs-encre-douce);
	}
</style>
