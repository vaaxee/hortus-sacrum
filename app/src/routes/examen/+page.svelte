<script lang="ts">
	/**
	 * Examen particulier (docs/conception/EXAMEN_PARTICULIER_2026-12-11.md, § 6) : la méthode de saint Ignace, l'examen
	 * en cours et son carnet (comptes de midi et du soir, semaines, archives), le choix d'un examen de Tronson.
	 */
	import { iso } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import { rendre } from '#lib/markup.ts';
	import type { Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { actif, archives, comparaisons, derniersJours, semaines, total, type CombatExamen, type Tendance } from '#lib/examen/carnet.ts';
	import Compteur from '#lib/examen/Compteur.svelte';
	import { chargerExamens, filtrer, parGroupe, type Examen } from '#lib/examen/donnees.ts';
	import { compter, terminerExamen } from '#lib/examen/stockage.ts';

	const aujourdhui = iso(new Date());
	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	let examens = $state.raw<Examen[]>([]);
	let charge = $state(false);
	chargerExamens().then((r) => {
		examens = r?.examens ?? [];
		charge = true;
	});
	const METHODE = ['ignace:examen-particulier', 'ignace:quatre-additions', 'manuel1813:examen', 'manuel1813:penitences-conditionnelles'];
	const methode = vivantSelon(() => () => db.textes.bulkGet(METHODE), [] as (Texte | undefined)[]);

	const c = $derived(actif(combats.v));
	const nomDe = (id: string) => examens.find((e) => e.id === id);
	const ex = $derived(c ? nomDe(c.examenId) : undefined);
	const jours = $derived(c ? derniersJours(c, aujourdhui) : []);
	const sems = $derived(c ? semaines(c, aujourdhui).reverse() : []);
	const cmp = $derived(c ? comparaisons(c, aujourdhui) : undefined);
	const passes = $derived(archives(combats.v));

	let q = $state('');
	const groupes = $derived(parGroupe(filtrer(examens, q)));

	let aTerminer = $state(false);
	async function terminer() {
		if (!c) return;
		await terminerExamen(c.id, aujourdhui);
		aTerminer = false;
	}

	const FLECHE: Record<Exclude<Tendance, null>, string> = { baisse: 'moins', stable: 'autant', hausse: 'plus' };
	const court = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
	const long = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
	const totalDu = (x: CombatExamen) => Object.values(x.comptes).reduce((a, k) => a + (total(k) ?? 0), 0);
	const moyenne = (m: number | null) => (m === null ? '—' : m.toLocaleString('fr-FR', { maximumFractionDigits: 1 }));
</script>

<svelte:head><title>Examen particulier — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<h1>Examen particulier</h1>
		<Ornement nom="fleuron" />
	</div>

	<details class="methode">
		<summary class="pc">La méthode de saint Ignace</summary>
		{#each methode.v as t, i (METHODE[i])}
			{#if t && !t.supprimeLe}
				<section>
					<h2>{t.titre}</h2>
					<div class="lecture">{@html rendre(t.corps)}</div>
					<p class="seule"><a href="/prieres/{encodeURIComponent(t.id)}">le texte seul et sa source</a></p>
				</section>
			{/if}
		{/each}
	</details>

	{#if c}
		<section class="en-cours" aria-labelledby="titre-en-cours">
			<div class="tete-section">
				<Ornement nom="grecque" />
				<h2 id="titre-en-cours">En cours</h2>
			</div>
			<p class="sujet">
				{#if ex}<a href="/examen/{encodeURIComponent(ex.id)}">{ex.groupe} — {ex.titre}</a>{:else}{c.examenId}{/if}
			</p>
			<p class="petit">
				Depuis le {long(c.debut)} ; {c.questions.length
					? `${c.questions.length} question${c.questions.length > 1 ? 's' : ''} retenue${c.questions.length > 1 ? 's' : ''}`
					: 'toutes les questions'} ;
				{'perso' in c.resolution ? 'ma résolution' : 'la résolution du livre'}.
			</p>
			<div class="comptes">
				<div>
					<p class="interface libelle">Midi</p>
					<Compteur
						libelle="Compte de midi"
						valeur={c.comptes[aujourdhui]?.midi ?? null}
						onplus={() => compter(c.id, aujourdhui, 'midi', 1)}
						onmoins={() => compter(c.id, aujourdhui, 'midi', -1)}
					/>
				</div>
				<div>
					<p class="interface libelle">Soir</p>
					<Compteur
						libelle="Compte du soir"
						valeur={c.comptes[aujourdhui]?.soir ?? null}
						onplus={() => compter(c.id, aujourdhui, 'soir', 1)}
						onmoins={() => compter(c.id, aujourdhui, 'soir', -1)}
					/>
				</div>
			</div>
			{#if cmp}
				<ul class="comparaisons interface">
					{#if cmp.dansLeJour}<li>Après-midi : {FLECHE[cmp.dansLeJour]} de chutes que la matinée.</li>{/if}
					{#if cmp.dUnJourALautre && cmp.jourPrecedent}<li>
							Aujourd’hui : {FLECHE[cmp.dUnJourALautre]} de chutes que {court(cmp.jourPrecedent)}.
						</li>{/if}
					{#if cmp.dUneSemaineALautre}<li>Cette semaine : {FLECHE[cmp.dUneSemaineALautre]} de chutes par jour que la précédente.</li>{/if}
				</ul>
			{/if}

			<h3>Les quatorze derniers jours</h3>
			<table class="carnet interface">
				<thead><tr><th scope="col">Jour</th><th scope="col">Midi</th><th scope="col">Soir</th><th scope="col">Total</th></tr></thead>
				<tbody>
					{#each [...jours].reverse() as j (j.date)}
						<tr class:aujourdhui={j.date === aujourdhui}>
							<th scope="row">{court(j.date)}</th>
							<td>{j.compte?.midi ?? '—'}</td>
							<td>{j.compte?.soir ?? '—'}</td>
							<td>{j.total ?? '—'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if sems.length > 1}
				<h3>Semaine par semaine</h3>
				<table class="carnet interface">
					<thead
						><tr><th scope="col">Semaine</th><th scope="col">Jours notés</th><th scope="col">Total</th><th scope="col">Par jour</th></tr
						></thead
					>
					<tbody>
						{#each sems as s (s.rang)}
							<tr>
								<th scope="row">{s.rang} ({court(s.du)})</th>
								<td>{s.joursNotes}</td>
								<td>{s.total}</td>
								<td>{moyenne(s.moyenne)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
			<div class="rangee">
				{#if ex}<a class="bouton" href="/examen/{encodeURIComponent(ex.id)}">Changer les questions ou la résolution</a>{/if}
				{#if aTerminer}
					<button type="button" class="bouton principal" onclick={terminer}>Oui, terminer cet examen</button>
					<button type="button" class="bouton" onclick={() => (aTerminer = false)}>Non</button>
				{:else}
					<button type="button" class="bouton" onclick={() => (aTerminer = true)}>Terminer</button>
				{/if}
			</div>
			{#if aTerminer}<p class="petit">Il passera aux archives avec ses comptes ; l’examen quittera la liste du jour.</p>{/if}
		</section>
	{/if}

	<section aria-labelledby="titre-choisir">
		<div class="tete-section">
			<Ornement nom="grecque" />
			<h2 id="titre-choisir">{c ? 'Passer à un autre examen' : 'Choisir un examen'}</h2>
		</div>
		<p class="petit">
			Tronson, <i>Examens particuliers sur divers sujets</i> (Migne, 1857). Chaque examen : l’adoration, les questions, la résolution. Choisissez
			les questions qui vous regardent ; la résolution du livre, ou la vôtre.
		</p>
		<label class="filtre interface"
			><span>Chercher</span><input type="search" bind:value={q} placeholder="humilité, ennemis, vanité…" /></label
		>
		{#if !charge}
			<p class="petit">Chargement des examens…</p>
		{:else if !examens.length}
			<p class="petit">Les examens n’ont pas pu être chargés (hors ligne au premier lancement ?).</p>
		{/if}
		{#each groupes as [groupe, liste] (groupe)}
			<h3 class="groupe">{groupe}</h3>
			<ul class="reglee">
				{#each liste as e (e.id)}
					<li>
						<a href="/examen/{encodeURIComponent(e.id)}">
							<span class="titre">{e.titre}</span>
							<span class="detail"
								>{e.numero} · {e.questions.length} question{e.questions.length > 1 ? 's' : ''}{c?.examenId === e.id
									? ' · en cours'
									: ''}</span
							>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			{#if charge && examens.length}<p class="petit">Aucun examen ne répond à « {q} ».</p>{/if}
		{/each}
	</section>

	{#if passes.length}
		<details class="archives">
			<summary class="pc">Archives ({passes.length})</summary>
			<ul class="reglee">
				{#each passes as x (x.id)}
					<li>
						<a href="/examen/{encodeURIComponent(x.examenId)}">
							<span class="titre">{nomDe(x.examenId)?.titre ?? x.examenId}</span>
							<span class="detail"
								>du {long(x.debut)}{x.fin ? ` au ${long(x.fin)}` : ' (non terminé)'} ; {Object.keys(x.comptes).length} jour{Object.keys(
									x.comptes
								).length > 1
									? 's'
									: ''} noté{Object.keys(x.comptes).length > 1 ? 's' : ''}, {totalDu(x)} chute{totalDu(x) > 1 ? 's' : ''}</span
							>
						</a>
					</li>
				{/each}
			</ul>
		</details>
	{/if}
</main>

<style>
	.methode,
	.archives {
		margin-top: var(--hs-e5);
		border-block: var(--hs-cheveu) solid var(--hs-filet);
	}
	.methode summary,
	.archives summary {
		padding: 12px 0;
		min-height: 44px;
		cursor: pointer;
		color: var(--hs-encre-douce);
	}
	.methode h2 {
		font-size: var(--hs-t2);
	}
	.seule {
		text-align: right;
		font-size: 0.875rem;
	}
	.en-cours {
		margin-top: var(--hs-e6);
	}
	.sujet {
		font-size: var(--hs-t1);
		margin-bottom: var(--hs-e1);
	}
	.comptes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e5) var(--hs-e7);
		margin: var(--hs-e4) 0;
	}
	.libelle {
		margin: 0 0 var(--hs-e1);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	.comparaisons {
		padding-left: 1.2em;
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	h3 {
		font-size: var(--hs-t1);
		margin: var(--hs-e5) 0 var(--hs-e2);
	}
	.carnet {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--hs-t0);
		font-variant-numeric: tabular-nums;
	}
	.carnet th,
	.carnet td {
		padding: 6px 8px;
		text-align: right;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.carnet th:first-child {
		text-align: left;
		font-weight: normal;
	}
	.carnet thead th {
		color: var(--hs-encre-douce);
		font-weight: 600;
	}
	.carnet tr.aujourdhui th,
	.carnet tr.aujourdhui td {
		color: var(--hs-lapis);
		font-weight: 600;
	}
	.rangee {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e3);
		margin-top: var(--hs-e5);
	}
	.filtre {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: var(--hs-e4) 0;
		font-size: var(--hs-t0);
	}
	.filtre input {
		min-height: 44px;
	}
	.groupe {
		margin-top: var(--hs-e5);
		color: var(--hs-lapis);
	}
	.reglee a {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 0;
		text-decoration: none;
		color: var(--hs-encre);
	}
	.titre {
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.detail {
		font-size: 1rem;
		font-style: italic;
		color: var(--hs-encre-douce);
		line-height: 1.35;
	}
</style>
