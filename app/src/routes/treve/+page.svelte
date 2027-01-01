<script lang="ts">
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import { commencerTreve, finirTreve, lireTreves, NOM_DE_LA_TREVE, treveAVenir, type GenreDeTreve } from '#lib/treve.ts';
	import type { Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { suiteDesReponses } from '#lib/vos-reponses.ts';

	/** « Malade ou en voyage » : quelques jours à l'essentiel (treve.ts), et les prières de ces jours-là. */
	const PRIERES: [GenreDeTreve, string[]][] = [
		[
			'malade',
			[
				'alcantara1867:malade-ou-afflige',
				'perpetuelsecours1878:dans-les-maladies',
				'alcantara1867:resignation-dans-la-maladie',
				'alcantara1867:pour-un-malade'
			]
		],
		// l'Itinéraire attend une décision (A_FOURNIR.md)
		['voyage', []]
	];
	const textes = vivantSelon(() => () => db.textes.bulkGet(PRIERES.flatMap((p) => p[1])), [] as (Texte | undefined)[]);
	const titre = (id: string) => textes.v.find((t) => t?.id === id && !t.supprimeLe)?.titre;

	let treves = $state.raw(lireTreves());
	const courante = $derived(treveAVenir(jourCourant.date, treves));
	let genre = $derived<GenreDeTreve | null>(courante?.genre ?? null);
	let de = $derived(courante?.de ?? jourCourant.date);
	let a = $derived(courante?.a ?? '');

	/** Chaque réponse s'enregistre aussitôt ; les rappels suivent. */
	function garder() {
		if (!genre) return;
		commencerTreve({ genre, de: de || jourCourant.date, ...(a ? { a } : {}) }, jourCourant.date);
		suivre();
	}
	function finir() {
		finirTreve(jourCourant.date);
		suivre();
	}
	function suivre() {
		treves = lireTreves();
		suiteDesReponses().catch((e) => console.error(e));
	}
	const jourLong = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
</script>

<svelte:head><title>Malade ou en voyage — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<p class="etiquette"><a href="/programme">Régler le programme</a></p>
		<h1>Malade ou en voyage</h1>
		<Ornement nom="fleuron" />
		<p class="petit">
			Pendant ces jours, Aujourd’hui et les rappels ne gardent que les prières principales. Aucun jour n’est compté comme manqué dans vos
			dévotions. Rien n’est effacé&nbsp;: ensuite, tout revient. Ce réglage ne quitte pas cet appareil.
		</p>
	</div>

	<section>
		<div class="choix" role="group" aria-label="Ces jours-ci">
			{#each ['malade', 'voyage'] as const as g (g)}
				<button
					class="brut"
					aria-pressed={genre === g}
					onclick={() => {
						genre = g;
						garder();
					}}>{NOM_DE_LA_TREVE[g]}</button
				>
			{/each}
		</div>
		{#if courante}
			<div class="dates">
				<label>Du <input type="date" bind:value={de} onchange={garder} /></label>
				<label>Au (facultatif) <input type="date" min={de} bind:value={a} onchange={garder} /></label>
			</div>
			<p class="etat" role="status">
				{#if courante.de > jourCourant.date}
					L’essentiel seulement, à partir du {jourLong(courante.de)}{courante.a ? `, jusqu’au ${jourLong(courante.a)}` : ''}.
				{:else if courante.a}
					L’essentiel seulement, jusqu’au {jourLong(courante.a)} compris.
				{:else}
					L’essentiel seulement, jusqu’à ce que vous repreniez.
				{/if}
			</p>
			<p class="centre"><button onclick={finir}>{courante.de > jourCourant.date ? 'Annuler' : 'Reprendre le programme entier'}</button></p>
		{/if}
	</section>

	{#each PRIERES as [g, ids] (g)}
		{#if ids.some(titre) && (!courante || courante.genre === g)}
			<section>
				<h2>{g === 'malade' ? 'Prières dans la maladie' : 'Prières du voyage'}</h2>
				<ul>
					{#each ids.filter(titre) as id (id)}
						<li><a href="/prieres/{encodeURIComponent(id)}">{titre(id)}</a></li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}
</main>

<style>
	section {
		margin-top: var(--hs-e5);
	}
	h2 {
		text-align: center;
	}
	.choix,
	.dates {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--hs-e3);
	}
	.choix button {
		min-width: 8.5rem;
		min-height: 48px;
		border: var(--hs-cheveu) solid var(--hs-filet);
		background: none;
		color: var(--hs-encre-douce);
		font: inherit;
	}
	.choix button[aria-pressed='true'] {
		color: var(--hs-encre);
		border-color: var(--hs-or-trait);
		box-shadow: inset 0 0 0 1px var(--hs-or-trait);
	}
	.dates {
		margin-top: var(--hs-e4);
		font-size: var(--hs-t0);
	}
	.dates label {
		display: grid;
		gap: 4px;
	}
	.etat,
	.centre {
		margin: var(--hs-e4) 0 0;
		text-align: center;
	}
	ul {
		list-style: none;
		margin: var(--hs-e3) 0 0;
		padding: 0;
	}
	li {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	li a {
		display: block;
		padding: 12px 0;
		color: inherit;
		text-decoration: none;
	}
</style>
