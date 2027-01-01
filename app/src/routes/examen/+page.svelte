<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import Case from '#lib/design/Case.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { oeuvreDeLecture } from '#lib/illustrations.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { lecturePliee } from '#lib/langues.ts';
	import { rendre } from '#lib/markup.ts';
	import type { Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import {
		actif,
		archives,
		avancement,
		comparaisons,
		DUREE_PAR_DEFAUT,
		DUREES,
		derniersJours,
		questionsRetenues,
		semaines,
		total,
		type CombatExamen
	} from '#lib/examen/carnet.ts';
	import Compteur from '#lib/examen/Compteur.svelte';
	import { ancreNote, chargerExamens, pagesMethode, rendreExamen, parGroupe, type ExamenLivre } from '#lib/examen/donnees.ts';
	import CarnetIci from '#lib/examen/CarnetIci.svelte';
	import { commencerCombat, compter, prolongerCombat, reglerCombat, terminerCombat } from '#lib/examen/stockage.ts';
	import { dateCourte, dateLongue, enClair } from '#lib/examen/textes.ts';
	import { lireTemperament, NOMS, NOTE_TEMPERAMENT, suggestions } from '#lib/examen/temperaments.ts';
	import type { NoteJour } from '#lib/types.ts';

	/**
	 * Examen particulier (docs/conception/EXAMEN_PARTICULIER_2026-12-11.md, § 6) : la méthode de saint Ignace, le choix
	 * d'un examen de Tronson (questions cochées, résolution du livre ou personnelle), le carnet du combat en cours et les
	 * archives. Les comptes du jour se font aussi dans la prière du matin, l'Angélus de midi et la prière du soir.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const aujourdhui = $derived(laDate.date);
	const vue = oeuvreDePage(
		() => aujourdhui,
		(d, j) =>
			oeuvreDeLecture(
				d,
				d.lectures.pages.examen.map((s) => [s]),
				j
			)
	);
	let livres = $state.raw<ExamenLivre[]>([]);
	let source = $state.raw<{ ouvrage: string; edition: string; url: string } | null>(null);
	chargerExamens().then((x) => {
		livres = x?.examens ?? [];
		source = x?.source ?? null;
	});
	const combats = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	const enCours = $derived(actif(combats.v));
	const passes = $derived(archives(combats.v));
	const parId = $derived(new Map(livres.map((e) => [e.id, e])));
	const examenEnCours = $derived(enCours && parId.get(enCours.examenId));

	const METHODE = ['ignace:examen-particulier', 'ignace:quatre-additions', 'manuel1813:examen', 'manuel1813:penitences-conditionnelles'];
	const methode = vivantSelon(() => () => db.textes.bulkGet(METHODE), [] as (Texte | undefined)[]);
	// un texte de la méthode absent de la base (jamais livré sur cet appareil) se lit dans les données du site
	let livresMethode = $state.raw<Texte[]>([]);
	let livresDemandes = false;
	$effect(() => {
		if (livresDemandes || !methode.v.length || methode.v.every(Boolean)) return;
		livresDemandes = true;
		// nommés ici, ils sont du lot du jour (scripts/lots.mjs)
		fetch('/data/prieres/textes/jour.json')
			.then((r) => (r.ok ? (r.json() as Promise<{ pieces: Texte[] }>) : { pieces: [] }))
			.then((d) => (livresMethode = d.pieces.filter((t) => METHODE.includes(t.id))))
			.catch(() => {});
	});
	const pagesDeLaMethode = $derived(pagesMethode(METHODE, methode.v, livresMethode));

	// examens proposés d'abord selon le tempérament indiqué dans le Profil (décision du 11 déc., § 9.4)
	const noteTemperament = vivantSelon(() => () => db.notes.get(NOTE_TEMPERAMENT), undefined as NoteJour | undefined);
	const temperament = $derived(lireTemperament(noteTemperament.v));
	const proposes = $derived(
		suggestions(temperament.dominante, temperament.composante).flatMap((s) =>
			parId.get(s.examenId) ? [{ ...s, e: parId.get(s.examenId)! }] : []
		)
	);
	const nomDuTemperament = $derived(
		temperament.dominante
			? NOMS[temperament.dominante].toLowerCase() + (temperament.composante ? `-${NOMS[temperament.composante].toLowerCase()}` : '')
			: ''
	);

	// ------------------------------------------------------------------ choix d'un examen
	const choisiId = $derived(page.url.searchParams.get('examen'));
	const choisi = $derived(choisiId ? parId.get(choisiId) : undefined);
	/** Questions cochées ; toutes par défaut (sélection enregistrée vide). */
	let cochees = $state<Set<number>>(new Set());
	let maResolution = $state(false);
	let resolutionPerso = $state('');
	/** Semaines pendant lesquelles garder le même examen. */
	let duree = $state<number>(DUREE_PAR_DEFAUT);
	let message = $state('');
	$effect(() => {
		const e = choisi;
		if (!e) return;
		// l'examen en cours garde ses choix ; un autre part de « toutes les questions » et de la résolution du livre
		const c = enCours?.examenId === e.id ? enCours : undefined;
		cochees = new Set(
			c
				? questionsRetenues(
						c,
						e.questions.map((q) => q.n)
					).valides
				: e.questions.map((q) => q.n)
		);
		maResolution = !!c && 'perso' in c.resolution;
		resolutionPerso = c && 'perso' in c.resolution ? c.resolution.perso : '';
		duree = c?.semaines ?? DUREE_PAR_DEFAUT;
		message = '';
	});
	function basculer(n: number) {
		const s = new Set(cochees);
		if (s.has(n)) s.delete(n);
		else s.add(n);
		cochees = s;
	}
	const toutes = $derived(!!choisi && choisi.questions.every((q) => cochees.has(q.n)));
	/** Toutes les questions cochées s'enregistrent comme « toutes » : une question ajoutée à l'édition y entrera. */
	const selection = () => (toutes ? [] : [...cochees]);
	const resolution = () => (maResolution ? { perso: resolutionPerso } : ({ livre: true } as const));
	const pret = $derived(!!choisi && cochees.size > 0 && (!maResolution || resolutionPerso.trim().length > 0));

	async function commencer() {
		if (!choisi || !pret) return;
		await commencerCombat({ examenId: choisi.id, questions: selection(), resolution: resolution(), semaines: duree }, aujourdhui);
		await goto('/examen#suivi', { replaceState: true });
	}
	async function enregistrer() {
		if (!enCours || !pret) return;
		await reglerCombat(enCours.id, { questions: selection(), resolution: resolution(), semaines: duree });
		message = 'Choix enregistrés.';
	}
	async function terminer() {
		if (!enCours) return;
		if (!confirm('Terminer cet examen ? Ses comptes restent dans les archives.')) return;
		await terminerCombat(enCours.id, aujourdhui);
	}

	const html = (s: string, e: ExamenLivre) => rendreExamen(s, e.id);
	const ancre = (e: ExamenLivre, n: string) => ancreNote(e.id, n);

	// ------------------------------------------------------------------ carnet
	const ou = $derived(enCours ? avancement(enCours, aujourdhui) : undefined);
	const enSemaines = (n: number) => `${n} semaine${n > 1 ? 's' : ''}`;
	const jours = $derived(enCours ? derniersJours(enCours, aujourdhui) : []);
	const lesSemaines = $derived(enCours ? semaines(enCours, aujourdhui).reverse() : []);
	const cmp = $derived(enCours ? comparaisons(enCours, aujourdhui) : undefined);
	const moyenne = (m: number | null) => (m === null ? '—' : m.toLocaleString('fr-FR', { maximumFractionDigits: 1 }));
	const bilan = (c: CombatExamen) => {
		const s = semaines(c, c.fin ?? aujourdhui).filter((x) => x.moyenne !== null);
		if (!s.length) return 'aucun compte noté';
		return `${moyenne(s[0].moyenne)} par jour la première semaine, ${moyenne(s.at(-1)!.moyenne)} la dernière`;
	};
</script>

<svelte:head><title>Examen particulier — Hortus Sacrum</title></svelte:head>

<main class="page entree livre">
	<div class="page-gauche">
		<div class="tete-page">
			<p class="etiquette">Dévotions</p>
			<h1>Examen particulier</h1>
			<Ornement nom="fleuron" />
		</div>
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans} />
	</div>
	<div class="page-droite">
		{#snippet notes(e: ExamenLivre)}
			{#if Object.keys(e.notes).length}
				<ol class="notes petit">
					{#each Object.entries(e.notes) as [n, t] (n)}
						<li id={ancre(e, n)} value={parseInt(n)} class:bis={n.endsWith('*')}>
							{#if n.endsWith('*')}<span class="num">{n}.</span>{/if}{@html rendre(t)}
						</li>
					{/each}
				</ol>
			{/if}
		{/snippet}

		{#if choisi}
			<!-- ------------------------------------------------------------ un examen : points, questions, résolution -->
			<section id="choix" class="choix">
				<p class="petit"><a href="/examen#choisir">← Tous les examens</a></p>
				<h2>{choisi.titre}</h2>
				<p class="petit">{choisi.serie} · Tronson, examen {choisi.numero}, col. {choisi.colonnes}</p>
				{#if enCours?.examenId === choisi.id}
					<p class="petit statut">Examen en cours depuis le {dateLongue(enCours.debut)}.</p>
				{/if}

				<h3 class="pc">I. Point</h3>
				<div class="lecture">{@html html(choisi.adoration, choisi)}</div>

				<h3 class="pc">II. Point</h3>
				{#if choisi.intro_questions}<div class="lecture">{@html html(choisi.intro_questions, choisi)}</div>{/if}
				<p class="petit">Cochez les questions à garder pour le combat ; toutes par défaut.</p>
				<div class="rangee petite-rangee">
					<button class="bouton discret" onclick={() => (cochees = new Set(choisi.questions.map((q) => q.n)))}>Toutes</button>
					<button class="bouton discret" onclick={() => (cochees = new Set())}>Aucune</button>
				</div>
				<ul class="questions">
					{#each choisi.questions as q (q.n)}
						<li>
							<Case libelle="Question {q.n}" bind:cochee={() => cochees.has(q.n), () => basculer(q.n)} />
							<div class="lecture">
								{#if choisi.questions_numerotees && !q.sans_numero}<span class="num">{q.n}.</span>{/if}
								{@html html(q.corps, choisi)}
							</div>
						</li>
					{/each}
				</ul>
				{#if choisi.apres_questions}<div class="lecture">{@html html(choisi.apres_questions, choisi)}</div>{/if}

				<h3 class="pc">III. Point</h3>
				<div class="segments" role="radiogroup" aria-label="Résolution">
					<button
						class="bouton"
						role="radio"
						aria-checked={!maResolution}
						class:actif={!maResolution}
						onclick={() => (maResolution = false)}>Résolution du livre</button
					>
					<button class="bouton" role="radio" aria-checked={maResolution} class:actif={maResolution} onclick={() => (maResolution = true)}
						>Ma résolution</button
					>
				</div>
				{#if maResolution}
					<label class="perso">
						<span class="petit">Ma résolution, en une ou deux phrases</span>
						<textarea rows="3" bind:value={resolutionPerso}></textarea>
					</label>
				{:else}
					<div class="lecture">{@html html(choisi.resolution, choisi)}</div>
				{/if}

				{@render notes(choisi)}

				<h3 class="pc">Durée</h3>
				<p class="petit">Le même examen chaque jour, pendant :</p>
				<div class="segments" role="radiogroup" aria-label="Durée">
					{#each DUREES as n (n)}
						<button class="bouton" role="radio" aria-checked={duree === n} class:actif={duree === n} onclick={() => (duree = n)}
							>{enSemaines(n)}</button
						>
					{/each}
				</div>
				<p class="petit">À la fin, vous choisirez de continuer une semaine de plus ou de passer à un autre examen.</p>

				<div class="rangee actions">
					{#if enCours?.examenId === choisi.id}
						<button class="principal" disabled={!pret} onclick={enregistrer}>Enregistrer les choix</button>
					{:else}
						<button class="principal" disabled={!pret} onclick={commencer}>Commencer cet examen</button>
					{/if}
				</div>
				{#if enCours && enCours.examenId !== choisi.id}
					<p class="petit">L’examen en cours ({examenEnCours?.titre ?? 'examen choisi'}) passera dans les archives, avec ses comptes.</p>
				{/if}
				{#if !cochees.size}<p class="petit">Gardez au moins une question.</p>{/if}
				{#if message}<p class="petit" role="status">{message}</p>{/if}
			</section>
		{:else}
			<!-- ------------------------------------------------------------ carnet du combat en cours -->
			<section id="suivi">
				<div class="tete-section">
					<Ornement nom="grecque" />
					<h2>En cours</h2>
				</div>
				{#if enCours}
					<p class="sujet">
						{#if examenEnCours}<a href="/examen?examen={encodeURIComponent(examenEnCours.id)}#choix">{examenEnCours.titre}</a>
						{:else}Examen choisi{/if}
					</p>
					{#if ou}
						<p class="petit avancement">
							Semaine {ou.semaine} sur {ou.sur} · depuis le {dateLongue(enCours.debut)}, jusqu’au {dateLongue(ou.dernierJour)}.
						</p>
					{:else}
						<p class="petit">Depuis le {dateLongue(enCours.debut)}.</p>
					{/if}
					{#if ou?.atteint}
						<div class="echeance" role="status">
							<p class="petit">
								La durée prévue ({enSemaines(ou.sur)}) est atteinte depuis le {dateLongue(ou.dernierJour)}. Le même examen continue tant que
								vous ne changez pas.
							</p>
							<div class="rangee petite-rangee">
								<button class="bouton" onclick={() => prolongerCombat(enCours.id, aujourdhui)}>Une semaine de plus</button>
								<a class="bouton" href="#choisir">Choisir le suivant</a>
							</div>
						</div>
					{:else if !ou}
						<div class="echeance">
							<p class="petit">Garder cet examen, à compter du {dateLongue(enCours.debut)}, pendant :</p>
							<div class="rangee petite-rangee">
								{#each DUREES as n (n)}
									<button class="bouton" onclick={() => reglerCombat(enCours.id, { semaines: n })}>{enSemaines(n)}</button>
								{/each}
							</div>
						</div>
					{/if}
					{#if 'perso' in enCours.resolution}
						<div class="lecture resolution">{@html rendre(enCours.resolution.perso)}</div>
					{:else if examenEnCours}
						<details class="resolution">
							<summary class="petit">La résolution du livre</summary>
							<div class="lecture">{@html html(examenEnCours.resolution, examenEnCours)}</div>
						</details>
					{/if}

					<h3 class="pc">Aujourd’hui</h3>
					<Compteur libelle="Midi" valeur={enCours.comptes[aujourdhui]?.midi} onpas={(p) => compter(enCours.id, aujourdhui, 'midi', p)} />
					<Compteur libelle="Soir" valeur={enCours.comptes[aujourdhui]?.soir} onpas={(p) => compter(enCours.id, aujourdhui, 'soir', p)} />
					{#if cmp}
						<ul class="comparaisons petit">
							{#if cmp.dansLeJour}<li>Du midi au soir : {enClair(cmp.dansLeJour)}.</li>{/if}
							{#if cmp.jourPrecedent && cmp.dUnJourALautre}<li>
									Par rapport au {dateCourte(cmp.jourPrecedent)} : {enClair(cmp.dUnJourALautre)}.
								</li>{/if}
							{#if cmp.dUneSemaineALautre}<li>Par rapport à la semaine dernière : {enClair(cmp.dUneSemaineALautre)}.</li>{/if}
						</ul>
					{/if}

					<h3 class="pc">Les derniers jours</h3>
					<table class="jours chiffres-alignes">
						<thead><tr><th scope="col">Jour</th><th scope="col">Midi</th><th scope="col">Soir</th><th scope="col">Total</th></tr></thead>
						<tbody>
							{#each [...jours].reverse() as j (j.date)}
								<tr class:aujourdhui={j.date === aujourdhui}>
									<th scope="row">{dateCourte(j.date)}</th>
									<td>{j.compte?.midi ?? '—'}</td>
									<td>{j.compte?.soir ?? '—'}</td>
									<td>{j.total ?? '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>

					{#if lesSemaines.length > 1 || lesSemaines[0]?.joursNotes}
						<h3 class="pc">Semaine par semaine</h3>
						<table class="jours chiffres-alignes">
							<thead><tr><th scope="col">Semaine</th><th scope="col">Jours notés</th><th scope="col">Par jour</th></tr></thead>
							<tbody>
								{#each lesSemaines as s (s.rang)}
									<tr>
										<th scope="row">{s.rang}<span class="petit"> · {dateCourte(s.du)}</span></th>
										<td>{s.joursNotes}</td>
										<td>{moyenne(s.moyenne)}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					{/if}

					<div class="rangee actions">
						<a class="bouton" href="#choisir">Passer à un autre examen</a>
						<button class="bouton discret" onclick={terminer}>Terminer</button>
					</div>
				{:else}
					<p class="petit">
						Aucun examen en cours. Choisissez un défaut à combattre ci-dessous ; il entrera dans la prière du matin, l’Angélus de midi et la
						prière du soir.
					</p>
				{/if}

				<p class="petit"><a href="/examen/confession">Préparer ma confession</a></p>

				{#if passes.length}
					<details class="reste">
						<summary>Archives ({passes.length})</summary>
						<ul class="reglee">
							{#each passes as c (c.id)}
								<li>
									<span class="titre">{parId.get(c.examenId)?.titre ?? c.examenId}</span>
									<span class="detail petit"
										>du {dateCourte(c.debut)}{c.fin ? ` au ${dateCourte(c.fin)}` : ''} ; {bilan(c)} ; {Object.values(c.comptes).filter(
											(x) => total(x) !== null
										).length} jours notés</span
									>
								</li>
							{/each}
						</ul>
					</details>
				{/if}
			</section>

			<!-- ------------------------------------------------------------ la méthode -->
			<section>
				<div class="tete-section">
					<Ornement nom="grecque" />
					<h2>La méthode</h2>
				</div>
				{#each pagesDeLaMethode as { texte: t, enBase } (t.id)}
					<details class="methode">
						<summary>{t.titre}</summary>
						<div class="lecture">{@html lecturePliee(t.corps, t.id)}</div>
						{#if enBase}<p class="seule petit"><a href="/prieres/{encodeURIComponent(t.id)}">sa source</a></p>{/if}
					</details>
				{/each}
			</section>

			<CarnetIci />

			<!-- ------------------------------------------------------------ les examens -->
			<section id="choisir">
				<div class="tete-section">
					<Ornement nom="grecque" />
					<h2>Choisir un examen</h2>
				</div>
				{#if !livres.length}
					<p class="aide">Chargement des examens…</p>
				{/if}
				{#if !temperament.dominante}
					<p class="petit">
						Indiquez votre tempérament dans <a href="/profil/moi/temperament">le Profil</a> pour voir d’abord les examens qui répondent à ses
						pentes.
					</p>
				{:else if livres.length}
					<h3 class="groupe">Proposés pour un tempérament {nomDuTemperament}</h3>
					{#if proposes.length}
						<ul class="reglee proposes">
							{#each proposes as { e, pentes } (e.id)}
								<li>
									<a href="/examen?examen={encodeURIComponent(e.id)}#choix">
										<span class="titre">{e.titre}</span>
										<span class="detail"
											>{e.groupe} · pente : {pentes.join(', ').toLowerCase()}{enCours?.examenId === e.id ? ' ; en cours' : ''}</span
										>
									</a>
								</li>
							{/each}
						</ul>
						<p class="petit">Une pente est une inclination à surveiller, non une faute. Tous les examens restent au choix ci-dessous.</p>
					{:else}
						<p class="petit">
							Aucun des examens transcrits ne répond encore aux pentes de ce tempérament. Tous les examens restent au choix ci-dessous.
						</p>
					{/if}
				{/if}
				{#each parGroupe(livres) as [groupe, liste] (groupe)}
					<h3 class="groupe">{groupe}</h3>
					<ul class="reglee">
						{#each liste as e (e.id)}
							<li>
								<a href="/examen?examen={encodeURIComponent(e.id)}#choix">
									<span class="titre">{e.titre}</span>
									<span class="detail">{e.questions.length} questions{enCours?.examenId === e.id ? ' ; en cours' : ''}</span>
								</a>
							</li>
						{/each}
					</ul>
				{/each}
				{#if source}
					<p class="petit source">
						Louis Tronson, <i>{source.ouvrage}</i>, {source.edition} (<a href={source.url} rel="noopener">scan</a>).
					</p>
				{/if}
			</section>
		{/if}
	</div>
</main>

<style>
	section {
		margin-top: var(--hs-e6);
	}
	.choix h2 {
		font-size: var(--hs-t3);
		margin-bottom: var(--hs-e1);
	}
	.choix h3,
	#suivi h3 {
		margin: var(--hs-e5) 0 var(--hs-e2);
		color: var(--hs-lapis);
	}
	.echeance {
		margin: var(--hs-e3) 0;
		padding-left: var(--hs-e3);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.statut,
	.sujet {
		font-style: italic;
	}
	.questions {
		list-style: none;
		padding: 0;
		margin: var(--hs-e3) 0;
	}
	.questions li {
		display: flex;
		gap: 14px;
		align-items: flex-start;
		margin-bottom: var(--hs-e3);
	}
	.questions .lecture {
		flex: 1;
		min-width: 0;
	}
	.questions .lecture :global(p) {
		margin-top: 0;
	}
	.num {
		font-weight: 600;
		margin-right: 4px;
	}
	.petite-rangee {
		gap: 8px;
	}
	.perso {
		display: grid;
		gap: 6px;
		margin-top: var(--hs-e3);
	}
	.perso textarea {
		width: 100%;
	}
	.notes {
		margin-top: var(--hs-e4);
		padding-left: 1.6em;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
		padding-top: var(--hs-e2);
	}
	.notes :global(p) {
		margin: 0;
	}
	/* note imprimée « 142* » : son numéro tient lieu de marqueur */
	.notes li.bis {
		list-style: none;
		position: relative;
	}
	.notes li.bis .num {
		position: absolute;
		right: 100%;
		margin-right: 0.3em;
		font-weight: inherit;
		white-space: nowrap;
	}
	.actions {
		margin-top: var(--hs-e5);
	}
	.comparaisons {
		list-style: none;
		padding: 0;
	}
	.jours {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.jours th,
	.jours td {
		text-align: right;
		padding: 6px 8px;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.jours th:first-child {
		text-align: left;
		font-weight: normal;
	}
	.jours tr.aujourdhui {
		color: var(--hs-lapis);
	}
	.methode {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.methode summary,
	.resolution summary {
		padding: 12px 0;
		cursor: pointer;
		min-height: 44px;
	}
	.seule {
		text-align: right;
	}
	.groupe {
		margin: var(--hs-e4) 0 0;
		font-size: var(--hs-t1);
		color: var(--hs-encre-douce);
	}
	.reglee li a,
	.reglee li {
		display: flex;
		flex-direction: column;
		text-decoration: none;
	}
	.detail {
		color: var(--hs-encre-douce);
		font-size: var(--hs-t0);
	}
	.source {
		margin-top: var(--hs-e4);
	}
</style>
