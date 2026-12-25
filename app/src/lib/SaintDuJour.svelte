<script lang="ts">
	/**
	 * Le saint du jour, en tête du Martyrologe (décision de l'utilisateur du 22 déc. 2026) : sa vie (leçons du IIe nocturne),
	 * l'oraison de sa messe (collecte, prise à Laudes : breviaire.ts › oraisonDe) et la prière de sainte Gertrude propre à sa
	 * catégorie. Seulement le saint dont on fait l'office (fête sanctorale d'un saint), non les saints commémorés ni ceux
	 * du seul Martyrologe. Mêmes textes que la page /saint : un second accès, non une seconde pratique.
	 */
	import type { Jour } from './calendrier.ts';
	import { db } from './db.ts';
	import { avecLeNom, priereDuSaint } from './gertrude.ts';
	import { rendre, rendreLecture } from './markup.ts';
	import { chargerRecueil, type EntreeRecueil } from './meditations.ts';
	import { oraisonDuJour } from './office/breviaire.ts';
	import type { Texte } from './types.ts';

	/** « 235 » → « p. 235 » ; « p. 235-237 (PDF …) » tel quel. */
	const pages = (p: string) => (p.startsWith('p.') ? p : `p. ${p}`);

	let { date, jour }: { date: string; jour: Jour } = $props();

	const priere = $derived(priereDuSaint(jour.office, jour.est_fete_sanctorale));
	const fichier = $derived((jour as Jour & { fichier_divinum_officium?: string | null }).fichier_divinum_officium ?? null);

	let lecons = $state<EntreeRecueil | undefined>();
	let oraison = $state<string | null>(null);
	let gertrude = $state<Texte | undefined>();
	$effect(() => {
		const f = fichier;
		lecons = undefined;
		if (!priere || !f) return;
		chargerRecueil('breviaire').then((b) => (lecons = b?.entrees.find((e) => e.cle === `O:${f}`)));
	});
	$effect(() => {
		const d = date;
		oraison = null;
		if (!priere) return;
		oraisonDuJour(d).then((o) => (oraison = o));
	});
	$effect(() => {
		const p = priere;
		gertrude = undefined;
		if (!p) return;
		db.textes.get(p.id).then((t) => (gertrude = t && !t.supprimeLe ? t : undefined));
	});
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
		{#if oraison}
			<details class="partie">
				<summary>Oraison de la messe</summary>
				<div class="lecture" lang="la">
					<p class="rub petit">Orémus.</p>
					{@html rendre(oraison)}
				</div>
				<p class="source"><em>Missale Romanum</em>, collecte de la fête (la même oraison à Laudes) ; texte latin de Divinum Officium.</p>
			</details>
		{/if}
		{#if gertrude}
			<details class="partie">
				<summary>Prière de sainte Gertrude</summary>
				<p class="titre">{gertrude.titre}</p>
				<div class="lecture">{@html rendreLecture(avecLeNom(gertrude.corps, priere.nom))}</div>
				<p class="source">
					{gertrude.source.ouvrage}{#if gertrude.source.page}, {pages(gertrude.source.page)}{/if}.
					<a href="/prieres/{encodeURIComponent(gertrude.id)}">Ouvrir la prière</a>
				</p>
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
	.titre,
	.source {
		margin-left: 1.5rem;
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
	.titre {
		font-variant: small-caps;
		letter-spacing: 0.04em;
		color: var(--hs-rubrique);
		margin-top: 0;
	}
	.petit {
		font-size: 0.9375rem;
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
