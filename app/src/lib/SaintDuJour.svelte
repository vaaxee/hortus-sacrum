<script lang="ts">
	/**
	 * Le saint du jour, en tête du Martyrologe (décision de l'utilisateur du 22 déc. 2026) : sa vie (leçons du IIe nocturne),
	 * et la prière de sainte Gertrude propre à sa catégorie, où l'oraison de sa messe est fondue (priere-du-saint.ts, demande
	 * du 26 déc.). Seulement le saint dont on fait l'office (fête sanctorale d'un saint), non les saints commémorés ni ceux
	 * du seul Martyrologe. Mêmes textes que la page /saint : un second accès, non une seconde pratique.
	 */
	import type { Jour } from './calendrier.ts';
	import { priereDuSaint } from './gertrude.ts';
	import { rendre, rendreLecture } from './markup.ts';
	import { chargerRecueil, type EntreeRecueil } from './meditations.ts';
	import { priereDuSaintVivante } from './priere-du-saint.svelte.ts';
	import SourcesPriereDuSaint from './SourcesPriereDuSaint.svelte';

	let { date, jour }: { date: string; jour: Jour } = $props();

	const priere = $derived(priereDuSaint(jour.office, jour.est_fete_sanctorale));
	const fichier = $derived((jour as Jour & { fichier_divinum_officium?: string | null }).fichier_divinum_officium ?? null);

	let lecons = $state<EntreeRecueil | undefined>();
	$effect(() => {
		const f = fichier;
		lecons = undefined;
		if (!priere || !f) return;
		chargerRecueil('breviaire').then((b) => (lecons = b?.entrees.find((e) => e.cle === `O:${f}`)));
	});
	const composee = priereDuSaintVivante(
		() => date,
		() => jour
	);
</script>

{#if priere}
	<section class="saint" aria-label="Le saint du jour">
		<p class="office"><span class="rub">✠</span> {jour.office}</p>
		{#if lecons}
			<details class="partie">
				<summary>Sa vie</summary>
				<div class="lecture">{@html rendreLecture(lecons.corps)}</div>
				<p class="source">Bréviaire romain, leçons du IIe nocturne. <a href="/saint?date={date}">Office et vie du saint</a></p>
			</details>
		{:else}
			<p class="lien"><a href="/saint?date={date}">Office et vie du saint</a></p>
		{/if}
		{#if composee.v}
			{@const p = composee.v}
			<details class="partie priere">
				<summary>{p.gertrude ? 'Prière de sainte Gertrude' : p.titre}</summary>
				<div class="lecture">{@html rendreLecture(p.corps)}</div>
				{#if p.latin}
					<details class="latin">
						<summary>L’oraison en latin</summary>
						<div class="lecture" lang="la">{@html rendre(p.latin)}</div>
					</details>
				{/if}
				<div class="source"><SourcesPriereDuSaint {p} /></div>
			</details>
		{/if}
	</section>
{/if}

<style>
	.saint {
		margin: 0 0 var(--hs-e5);
		padding-bottom: var(--hs-e3);
		border-bottom: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.office {
		margin: var(--hs-e2) 0 var(--hs-e2);
		font-size: var(--hs-t2);
		text-align: center;
	}
	.rub {
		color: var(--hs-rubrique);
	}
	.partie {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.partie summary {
		padding: 10px 0;
		min-height: 44px;
		cursor: pointer;
	}
	.lecture,
	.latin,
	.source {
		margin-left: 1.5rem;
	}
	.latin {
		margin-bottom: var(--hs-e3);
	}
	.latin summary {
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.latin .lecture {
		margin-left: 0;
	}
	.source :global(p) {
		margin: 0 0 var(--hs-e2);
	}
	.lecture :global(p) {
		font-size: 1.0625rem;
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.lecture :global(h2) {
		font-size: var(--hs-t1, 1.25rem);
		font-variant: small-caps;
		letter-spacing: 0.04em;
		margin: var(--hs-e4) 0 var(--hs-e2);
	}
	.source,
	.lien {
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
		margin-top: 0;
	}
	.lien {
		text-align: center;
	}
</style>
