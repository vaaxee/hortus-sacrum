<script lang="ts">
	/**
	 * Un examen de Tronson, mot pour mot : I. point (adoration), II. point (questions, une case par numéro du livre),
	 * III. point (résolution du livre, ou la mienne). « Commencer » en fait l'examen particulier du jour ; s'il est déjà
	 * en cours, on change seulement les questions retenues ou la résolution (les comptes restent).
	 */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { iso } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import Case from '#lib/design/Case.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { rendre } from '#lib/markup.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { actif, questionsRetenues, type CombatExamen } from '#lib/examen/carnet.ts';
	import { apresQuestions, chargerExamens, rendreExamen, type RecueilExamens } from '#lib/examen/donnees.ts';
	import { commencerExamen, modifierExamen } from '#lib/examen/stockage.ts';

	const id = $derived(decodeURIComponent(page.params.id ?? ''));
	let recueil = $state.raw<RecueilExamens | null>(null);
	let charge = $state(false);
	chargerExamens().then((r) => {
		recueil = r;
		charge = true;
	});
	const ex = $derived(recueil?.examens.find((e) => e.id === id));
	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	const c = $derived(actif(combats.v));
	const enCours = $derived(!!c && c.examenId === id);

	// brouillon de la sélection : repris de l'examen en cours s'il s'agit de celui-ci, sinon toutes les questions
	let coches = $state<number[] | null>(null);
	let maResolution = $state<string | null>(null);
	let livre = $state<boolean | null>(null);
	const numeros = $derived(ex?.questions.map((q) => q.n) ?? []);
	const retenues = $derived(enCours && c ? questionsRetenues(c, numeros) : { valides: numeros, retirees: [] });
	const choisies = $derived(coches ?? retenues.valides);
	const resolutionDuLivre = $derived(livre ?? !(enCours && c && 'perso' in c.resolution));
	const texteMien = $derived(maResolution ?? (enCours && c && 'perso' in c.resolution ? c.resolution.perso : ''));

	function basculer(n: number, oui: boolean) {
		const s = new Set(choisies);
		if (oui) s.add(n);
		else s.delete(n);
		coches = numeros.filter((x) => s.has(x));
	}
	let erreur = $state('');
	async function valider() {
		erreur = '';
		if (!ex) return;
		if (!choisies.length) {
			erreur = 'Retenez au moins une question.';
			return;
		}
		if (!resolutionDuLivre && !texteMien.trim()) {
			erreur = 'Écrivez votre résolution, ou prenez celle du livre.';
			return;
		}
		// toutes les questions cochées : la sélection reste vide (« toutes »), et suit les corrections livrées
		const questions = choisies.length === numeros.length ? [] : choisies;
		const resolution = resolutionDuLivre ? ({ livre: true } as const) : { perso: texteMien.trim() };
		if (enCours && c) await modifierExamen(c.id, { questions, resolution });
		else await commencerExamen({ examenId: ex.id, questions, resolution }, iso(new Date()));
		await goto('/examen');
	}
	const notes = $derived(ex ? Object.entries(ex.notes).sort((a, b) => Number(a[0]) - Number(b[0])) : []);
</script>

<svelte:head><title>{ex?.titre ?? 'Examen'} — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<p class="interface"><a href="/examen">Examen particulier</a></p>
	{#if !charge}
		<p class="petit">Chargement…</p>
	{:else if !ex}
		<p>Cet examen n’est pas dans l’édition livrée ({id}).</p>
	{:else}
		<div class="tete-page">
			<p class="etiquette">{ex.groupe} · examen {ex.numero}</p>
			<h1>{ex.titre}</h1>
			<Ornement nom="fleuron" />
		</div>
		{#if enCours}<p class="annotation">
				Examen en cours : vous pouvez changer les questions retenues et la résolution ; les comptes restent.
			</p>{/if}
		{#if c && !enCours}<p class="annotation">
				Un autre examen est en cours : commencer celui-ci le fera passer aux archives, avec ses comptes.
			</p>{/if}

		<section>
			<h2 class="point">Premier point</h2>
			<div class="lecture">{@html rendreExamen(ex.adoration)}</div>
		</section>

		<section>
			<h2 class="point">Deuxième point</h2>
			{#if ex.intro_questions}<div class="lecture">{@html rendreExamen(ex.intro_questions)}</div>{/if}
			<p class="aide interface">Décochez les questions qui ne vous regardent pas.</p>
			<ol class="questions">
				{#each ex.questions as q (q.n)}
					<li class:ecartee={!choisies.includes(q.n)}>
						<Case libelle="Question {q.n}" bind:cochee={() => choisies.includes(q.n), (v) => basculer(q.n, v)} />
						<span class="n interface">{q.n}.</span>
						<div class="lecture">{@html rendreExamen(q.corps)}</div>
					</li>
				{/each}
			</ol>
			{#if retenues.retirees.length}
				<p class="aide interface">
					Retenue{retenues.retirees.length > 1 ? 's' : ''} autrefois, absente{retenues.retirees.length > 1 ? 's' : ''} de l’édition livrée : question{retenues
						.retirees.length > 1
						? 's'
						: ''}
					{retenues.retirees.join(', ')}. Enregistrer la sélection les retirera.
				</p>
			{/if}
			{#each apresQuestions(ex) as p, i (i)}<div class="lecture">{@html rendreExamen(p)}</div>{/each}
		</section>

		<section>
			<h2 class="point">Troisième point</h2>
			<fieldset class="resolution">
				<legend class="interface">La résolution</legend>
				<label class="choix">
					<input type="radio" name="resolution" checked={resolutionDuLivre} onchange={() => (livre = true)} />
					<span class="interface">Celle du livre</span>
				</label>
				<div class="lecture" class:ecartee={!resolutionDuLivre}>{@html rendreExamen(ex.resolution)}</div>
				<label class="choix">
					<input type="radio" name="resolution" checked={!resolutionDuLivre} onchange={() => (livre = false)} />
					<span class="interface">La mienne</span>
				</label>
				{#if !resolutionDuLivre}
					<textarea rows="3" aria-label="Ma résolution" value={texteMien} oninput={(e) => (maResolution = e.currentTarget.value)}
					></textarea>
				{/if}
			</fieldset>
		</section>

		{#if notes.length}
			<section class="notes">
				<h2 class="pc">Notes</h2>
				<ol>
					{#each notes as [n, t] (n)}
						<li id="note-{n}" value={Number(n)}>{@html rendre(t)}</li>
					{/each}
				</ol>
			</section>
		{/if}

		<p class="source petit">
			{recueil?.source.auteur}, <i>{recueil?.source.ouvrage}</i>, dans {recueil?.source.edition}, col. {ex.colonnes} ; texte relu sur
			<a href={recueil?.source.url} rel="noopener" target="_blank">le scan</a>.
		</p>

		{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
		<div class="rangee">
			<button type="button" class="bouton principal" onclick={valider}>{enCours ? 'Enregistrer' : 'Commencer cet examen'}</button>
			<a class="bouton" href="/examen">Retour</a>
		</div>
	{/if}
</main>

<style>
	.annotation {
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.point {
		font-size: var(--hs-t2);
		margin-top: var(--hs-e6);
		color: var(--hs-lapis);
	}
	.questions {
		list-style: none;
		padding: 0;
	}
	.questions li {
		display: grid;
		grid-template-columns: auto auto 1fr;
		align-items: start;
		gap: var(--hs-e3);
		margin-top: var(--hs-e4);
	}
	.questions .n {
		padding-top: 4px;
		color: var(--hs-encre-douce);
	}
	.ecartee {
		opacity: 0.55;
	}
	.resolution {
		border: none;
		padding: 0;
		margin: 0;
	}
	.resolution legend {
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		margin-bottom: var(--hs-e2);
	}
	.choix {
		display: flex;
		align-items: center;
		gap: var(--hs-e2);
		min-height: 44px;
	}
	.choix input {
		width: 20px;
		height: 20px;
	}
	textarea {
		width: 100%;
	}
	.notes {
		margin-top: var(--hs-e6);
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	.notes h2 {
		font-size: var(--hs-t1);
	}
	.source {
		margin-top: var(--hs-e5);
	}
	.erreur {
		color: var(--hs-rubrique);
	}
	.rangee {
		display: flex;
		flex-wrap: wrap;
		gap: var(--hs-e3);
		margin: var(--hs-e5) 0;
	}
</style>
