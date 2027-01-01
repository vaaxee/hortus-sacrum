<script lang="ts">
	/** Le soir, le sommaire de l'oraison de demain ; à l'Angélus, le bouquet spirituel d'aujourd'hui (oraison.ts). Replié. */
	import { lecturePliee } from './langues.ts';
	import type { EntreeRecueil } from './meditations.ts';
	import { bouquetDe, lendemainDe, oraisonDeHamon } from './oraison.ts';

	let { date, moment }: { date: string; moment: 'veille' | 'bouquet' } = $props();
	const jour = $derived(moment === 'veille' ? lendemainDe(date) : date);

	let oraison = $state.raw<Awaited<ReturnType<typeof oraisonDeHamon>>>(null);
	let entree = $state.raw<EntreeRecueil | null>(null);
	let manque = $state(false);
	let ouvert = $state(false);
	$effect(() => {
		const d = jour;
		let la = true;
		oraison = entree = null;
		manque = ouvert = false;
		oraisonDeHamon(d)
			.then((o) => la && (oraison = o))
			.catch((e) => console.warn('oraison', e));
		return () => (la = false);
	});
	$effect(() => {
		const o = oraison;
		if (!ouvert || !o || entree) return;
		manque = false;
		o.lire().then((e) => {
			if (oraison !== o) return;
			entree = e;
			manque = !e?.sommaire;
		});
	});
</script>

{#if oraison}
	<details class="oraison" bind:open={ouvert}>
		<summary class="pc">{moment === 'veille' ? 'L’oraison de demain' : 'Bouquet spirituel de l’oraison'}</summary>
		{#if entree?.sommaire}
			{#if moment === 'veille'}<p class="titre">{entree.titre}</p>{/if}
			<div class="lecture">
				{@html lecturePliee(moment === 'veille' ? entree.sommaire : bouquetDe(entree.sommaire), 'hamon')}
			</div>
			<p class="petit">
				Hamon, <em>Méditations</em>, t. {entree.tome}, p. {entree.page} ·
				<a href="/meditation?date={jour}">{moment === 'veille' ? 'la méditation de demain' : 'la méditation du jour'}</a>
			</p>
		{:else if manque}
			<p class="aide">Le livre n’est pas encore sur cet appareil. Il viendra avec le réseau.</p>
		{/if}
	</details>
{/if}

<style>
	.oraison {
		max-width: var(--hs-mesure);
		margin: var(--hs-e6) auto 0;
		border-block: var(--hs-cheveu) solid var(--hs-filet);
	}
	summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: var(--hs-encre-douce);
	}
	.titre {
		margin: 0;
		font-style: italic;
	}
</style>
