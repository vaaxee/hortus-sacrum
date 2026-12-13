<script lang="ts">
	/**
	 * L'examen particulier dans une page du jour (sections de genre « examen », programme.json › prog:examen-particulier) :
	 * au lever, la résolution ; à midi, le premier compte ; le soir, les questions retenues, le second compte et les
	 * comparaisons de saint Ignace. Rien quand aucun combat n'est en cours ce jour-là.
	 */
	import { db } from '../db.ts';
	import { rendre } from '../markup.ts';
	import type { MomentExamen } from '../programme/types.ts';
	import { vivantSelon } from '../vivant.svelte.ts';
	import { avancement, combatDuJour, comparaisons, questionsRetenues, type CombatExamen } from './carnet.ts';
	import Compteur from './Compteur.svelte';
	import { chargerExamens, rendreExamen, type ExamenLivre } from './donnees.ts';
	import { compter } from './stockage.ts';
	import { dateCourte, enClair } from './textes.ts';

	let { moment, date }: { moment: MomentExamen; date: string } = $props();

	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	const combat = $derived(combatDuJour(combats.v, date));
	let livres = $state.raw<ExamenLivre[]>([]);
	chargerExamens().then((x) => (livres = x?.examens ?? []));
	const examen = $derived(combat && livres.find((e) => e.id === combat.examenId));
	const compte = $derived(combat?.comptes[date]);
	const retenues = $derived(
		examen && combat
			? questionsRetenues(
					combat,
					examen.questions.map((q) => q.n)
				)
			: undefined
	);
	const questions = $derived(examen && retenues ? examen.questions.filter((q) => retenues.valides.includes(q.n)) : []);
	const cmp = $derived(combat ? comparaisons(combat, date) : undefined);
	const ou = $derived(combat ? avancement(combat, date) : undefined);
	const html = (s: string) => (examen ? rendreExamen(s, examen.id) : rendre(s));
	const resolution = $derived(
		!combat ? '' : 'perso' in combat.resolution ? rendre(combat.resolution.perso) : examen ? html(examen.resolution) : ''
	);
	const TITRES: Record<MomentExamen, string> = {
		matin: 'Examen particulier : la résolution',
		midi: 'Examen particulier : premier examen',
		soir: 'Examen particulier : second examen'
	};
</script>

{#if combat}
	<section class="examen invite" aria-labelledby="examen-{moment}">
		<h2 id="examen-{moment}">{TITRES[moment]}</h2>
		<p class="sujet interface">
			{#if examen}<a href="/examen">{examen.titre}</a>{:else}<a href="/examen">Examen choisi</a>{/if}
			{#if examen}<span class="petit"> · {examen.groupe}</span>{/if}
			{#if ou}<span class="petit"> · semaine {ou.semaine} sur {ou.sur}</span>{/if}
		</p>
		{#if ou?.atteint && moment === 'soir'}
			<p class="petit">Durée prévue atteinte : <a href="/examen#suivi">continuer une semaine de plus ou choisir le suivant</a>.</p>
		{/if}

		{#if moment === 'matin'}
			<p class="petit consigne">Aussitôt levé, se tenir en garde contre ce défaut tout le jour.</p>
			{#if resolution}<div class="lecture">{@html resolution}</div>{/if}
		{:else if moment === 'midi'}
			<p class="petit consigne">De l’heure du lever jusqu’à maintenant, heure par heure : combien de fois ?</p>
			<Compteur libelle="Midi" valeur={compte?.midi} onpas={(p) => compter(combat.id, date, 'midi', p)} />
			{#if resolution}
				<details class="rappel">
					<summary class="petit">Renouveler la résolution</summary>
					<div class="lecture">{@html resolution}</div>
				</details>
			{/if}
		{:else}
			{#if examen && questions.length}
				<details class="questions" open>
					<summary class="petit">{examen.intro_questions || 'Les questions'}</summary>
					<ol class="lecture">
						{#each questions as q (q.n)}
							<li value={q.n} class:sans-numero={q.sans_numero}>{@html html(q.corps)}</li>
						{/each}
					</ol>
				</details>
			{/if}
			{#if retenues?.retirees.length}
				<p class="petit alerte">
					Question{retenues.retirees.length > 1 ? 's' : ''} retirée{retenues.retirees.length > 1 ? 's' : ''} de l’édition : n° {retenues.retirees.join(
						', '
					)}. Revoir le choix dans <a href="/examen">l’examen particulier</a>.
				</p>
			{/if}
			<p class="petit consigne">Depuis le premier examen, heure par heure : combien de fois ?</p>
			<Compteur libelle="Soir" valeur={compte?.soir} onpas={(p) => compter(combat.id, date, 'soir', p)} />
			{#if cmp}
				<ul class="comparaisons petit">
					{#if cmp.dansLeJour}<li>Du midi au soir : {enClair(cmp.dansLeJour)}.</li>{/if}
					{#if cmp.jourPrecedent && cmp.dUnJourALautre}
						<li>Par rapport au {dateCourte(cmp.jourPrecedent)} : {enClair(cmp.dUnJourALautre)}.</li>
					{/if}
					{#if cmp.dUneSemaineALautre}<li>Par rapport à la semaine dernière : {enClair(cmp.dUneSemaineALautre)}.</li>{/if}
				</ul>
			{/if}
			{#if resolution}
				<details class="rappel">
					<summary class="petit">Renouveler la résolution</summary>
					<div class="lecture">{@html resolution}</div>
				</details>
			{/if}
			<p class="petit"><a href="/examen#suivi">Le carnet</a></p>
		{/if}
	</section>
{/if}

<style>
	.examen {
		margin-top: var(--hs-e5);
		padding-left: var(--hs-e3);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	h2 {
		font-size: var(--hs-t2);
		margin-bottom: var(--hs-e1, 4px);
	}
	.sujet {
		margin: 0 0 var(--hs-e2);
	}
	.consigne {
		font-style: italic;
	}
	.questions summary,
	.rappel summary {
		cursor: pointer;
		padding: 8px 0;
		min-height: 44px;
		display: flex;
		align-items: center;
	}
	.questions ol {
		padding-left: 1.6em;
	}
	.questions li {
		margin-bottom: var(--hs-e2);
	}
	.questions li.sans-numero {
		list-style: none;
	}
	.comparaisons {
		list-style: none;
		padding: 0;
		margin: var(--hs-e2) 0;
	}
	.alerte {
		color: var(--hs-rubrique);
	}
</style>
