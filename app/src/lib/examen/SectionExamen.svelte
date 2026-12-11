<script lang="ts">
	/**
	 * Partie de l'examen particulier en cours dans une page du jour (sections « examen » du programme : résolution le
	 * matin, compte à midi, questions, compte et résolution le soir). Le texte de Tronson n'est jamais réécrit : on en
	 * montre les questions retenues et la résolution ; les libellés de mise en page sont de l'interface.
	 */
	import { db } from '../db.ts';
	import type { PartieExamen } from '../programme/types.ts';
	import { vivantSelon } from '../vivant.svelte.ts';
	import { actif, comparaisons, jourPrecedent, questionsRetenues, total, type CombatExamen, type Tendance } from './carnet.ts';
	import Compteur from './Compteur.svelte';
	import { appels, chargerExamens, rendreExamen, type Examen } from './donnees.ts';
	import { rendre } from '../markup.ts';
	import { compter } from './stockage.ts';

	let { partie, date }: { partie: PartieExamen; date: string } = $props();

	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	let examens = $state.raw<Examen[]>([]);
	chargerExamens().then((r) => (examens = r?.examens ?? []));
	const c = $derived(actif(combats.v));
	const ex = $derived(c ? examens.find((e) => e.id === c.examenId) : undefined);
	const retenues = $derived(
		c && ex
			? questionsRetenues(
					c,
					ex.questions.map((q) => q.n)
				)
			: { valides: [], retirees: [] }
	);
	const compte = $derived(c?.comptes[date]);
	const cmp = $derived(c ? comparaisons(c, date) : undefined);
	const prefixe = $derived(`note-${partie}`);
	const DIT: Record<Exclude<Tendance, null>, string> = { baisse: 'moins de chutes', stable: 'autant de chutes', hausse: 'plus de chutes' };
	const dateCourte = (s: string) =>
		new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
	/** Notes des passages montrés, dans l'ordre des appels. */
	const notes = (textes: string[]) => (ex ? appels(textes.join(' ')).filter((n) => ex.notes[n]) : []);
</script>

<section class="examen" data-partie={partie}>
	{#if !combats.v || !c}
		<p class="aide interface">
			Aucun examen particulier en cours. <a href="/examen">Choisir un examen</a>
		</p>
	{:else if partie === 'resolution'}
		<h2>Examen particulier : la résolution</h2>
		{#if ex}<p class="sujet interface"><a href="/examen/{encodeURIComponent(ex.id)}">{ex.groupe} — {ex.titre}</a></p>{/if}
		{#if 'perso' in c.resolution}
			<blockquote class="lecture perso">{c.resolution.perso}</blockquote>
		{:else if ex}
			<div class="lecture">{@html rendreExamen(ex.resolution, prefixe)}</div>
			{@render lesNotes(notes([ex.resolution]))}
		{/if}
	{:else if partie === 'questions'}
		<h2>Examen particulier</h2>
		{#if ex}
			<p class="sujet interface"><a href="/examen/{encodeURIComponent(ex.id)}">{ex.groupe} — {ex.titre}</a></p>
			{#if ex.intro_questions}<div class="lecture">{@html rendreExamen(ex.intro_questions, prefixe)}</div>{/if}
			<ol class="questions lecture">
				{#each ex.questions.filter((q) => retenues.valides.includes(q.n)) as q (q.n)}
					<li value={q.n}>{@html rendreExamen(q.corps, prefixe)}</li>
				{/each}
			</ol>
			{#if retenues.retirees.length}
				<p class="aide interface">
					Question{retenues.retirees.length > 1 ? 's' : ''}
					{retenues.retirees.join(', ')} retirée{retenues.retirees.length > 1 ? 's' : ''} de l’édition : à revoir sur
					<a href="/examen/{encodeURIComponent(ex.id)}">la page de l’examen</a>.
				</p>
			{/if}
			{@render lesNotes(
				notes([ex.intro_questions ?? '', ...ex.questions.filter((q) => retenues.valides.includes(q.n)).map((q) => q.corps)])
			)}
		{:else}
			<p class="aide interface">Examen introuvable dans l’édition livrée ({c.examenId}).</p>
		{/if}
	{:else}
		{@const moment = partie === 'compte-midi' ? 'midi' : 'soir'}
		<h2>Examen particulier : {moment === 'midi' ? 'premier compte' : 'second compte'}</h2>
		<p class="aide interface">
			{moment === 'midi' ? 'Chutes depuis le lever' : 'Chutes depuis le premier compte'}{ex
				? `, sur « ${ex.titre.replace(/\.$/, '')} »`
				: ''}.
		</p>
		<Compteur
			libelle={moment === 'midi' ? 'Compte de midi' : 'Compte du soir'}
			valeur={compte?.[moment] ?? null}
			onplus={() => compter(c.id, date, moment, 1)}
			onmoins={() => compter(c.id, date, moment, -1)}
		/>
		{#if moment === 'soir' && cmp}
			<ul class="comparaisons interface">
				{#if cmp.dansLeJour}<li>Après-midi : {DIT[cmp.dansLeJour]} que la matinée.</li>{/if}
				{#if cmp.dUnJourALautre && cmp.jourPrecedent}<li>
						Aujourd’hui ({total(compte)}) : {DIT[cmp.dUnJourALautre]} que {dateCourte(cmp.jourPrecedent)} ({total(
							c.comptes[jourPrecedent(c, date)!]
						)}).
					</li>{/if}
				{#if cmp.dUneSemaineALautre}<li>Cette semaine : {DIT[cmp.dUneSemaineALautre]} par jour que la précédente.</li>{/if}
			</ul>
			<p class="carnet interface"><a href="/examen">Le carnet</a></p>
		{/if}
	{/if}
</section>

{#snippet lesNotes(ns: string[])}
	{#if ns.length && ex}
		<ol class="notes">
			{#each ns as n (n)}
				<li id="{prefixe}-{n}" value={Number(n)}>{@html rendre(ex.notes[n])}</li>
			{/each}
		</ol>
	{/if}
{/snippet}

<style>
	.examen {
		margin-top: var(--hs-e5);
		padding-left: var(--hs-e3);
		border-left: var(--hs-cheveu, 1px) solid var(--hs-or-trait);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e2);
	}
	.sujet {
		margin: 0 0 var(--hs-e3);
		font-size: var(--hs-t0);
	}
	.perso {
		margin: 0;
		font-style: italic;
	}
	.questions {
		padding-left: 1.6em;
	}
	.questions li + li {
		margin-top: var(--hs-e3);
	}
	.notes {
		margin-top: var(--hs-e3);
		padding-left: 1.6em;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.comparaisons {
		margin: var(--hs-e3) 0 0;
		padding-left: 1.2em;
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	.carnet {
		margin: var(--hs-e2) 0 0;
		font-size: var(--hs-t0);
	}
	:global(.examen .appel) {
		text-decoration: none;
	}
</style>
