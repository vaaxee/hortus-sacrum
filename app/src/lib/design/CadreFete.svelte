<script lang="ts">
	/**
	 * Le cadre d'une grande fête, autour d'une arche en plein cintre (lib/design/habits) : la bande historiée, les écoinçons,
	 * la clef et le pied. À poser dans l'arche elle-même, en position relative ; il en suit les mesures.
	 * En française, la nuit, l'arche est en arc brisé : le même cadre en suit la courbe (« fr-nuit »).
	 */
	import { direction } from '../apparence.ts';
	import { parure } from '../habits.ts';

	let { bande }: { bande: (largeur: number) => number } = $props();
	let place: HTMLElement | undefined = $state();
	let l = $state(0);
	let h = $state(0);
	$effect(() => {
		const arche = place?.parentElement;
		if (!arche) return;
		const mesurer = () => {
			l = arche.offsetWidth;
			h = arche.offsetHeight;
		};
		const vigie = new ResizeObserver(mesurer);
		vigie.observe(arche, { box: 'border-box' });
		mesurer();
		return () => vigie.disconnect();
	});
	const b = $derived(bande(l));
</script>

<span class="cadre-fete" bind:this={place} style:--bande="{b}px" aria-hidden="true">
	{#if $parure && l && h > l / 2}
		{#if $direction === 'francaise'}
			<svg class="da-francaise fr-nuit" width={l + 2 * b} height={h + 2 * b} viewBox="0 0 {l + 2 * b} {h + 2 * b}"
				>{@html $parure.cadre(l, h, b, 'brise')}</svg
			>
		{/if}
		<svg class="fr-jour" width={l + 2 * b} height={h + 2 * b} viewBox="0 0 {l + 2 * b} {h + 2 * b}">{@html $parure.cadre(l, h, b)}</svg>
	{/if}
</span>

<style>
	.cadre-fete {
		position: absolute;
		z-index: 2;
		/* le bord de l'arche (1 px) est compté : le cadre part de son dehors */
		inset: calc(-1 * var(--bande) - 1px) auto auto calc(-1 * var(--bande) - 1px);
		line-height: 0;
		pointer-events: none;
	}
	.cadre-fete svg {
		display: block;
		overflow: visible;
	}
	@media print {
		.cadre-fete {
			display: none;
		}
	}
</style>
