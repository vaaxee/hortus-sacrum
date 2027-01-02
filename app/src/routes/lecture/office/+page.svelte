<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { page } from '$app/state';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { db } from '#lib/db.ts';
	import { dansLAnnee, jourDu, RANG, type Jour, type JourDeLAnnee } from '#lib/calendrier.ts';
	import { lendemainDe } from '#lib/oraison.ts';
	import { manquesDuBreviaire, officeAVenir } from '#lib/propre-de-france.ts';
	import { siegeVacant } from '#lib/siege-vacant.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import { chargerIllustrations, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import ModeEglise from '#lib/ModeEglise.svelte';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { avecSonBouton, rendrePriere } from '#lib/langues.ts';
	import Office from '#lib/Office.svelte';
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import { breviaireDuJour, chargerCommuns, horsDuBreviaire, prechargerSemaine, type JourBreviaire } from '#lib/office/breviaire.ts';
	import { enluminuresDuJour } from '#lib/office/enluminures.ts';
	import { chargerParvum, parvumDuJour, type DonneesParvum } from '#lib/office/parvum.ts';
	import { avecLeFrancais } from '#lib/office/breviaire-france.ts';
	import { chargerHeureFr, rendreEnFrancais, type HeureFr } from '#lib/office/hugueny-fr.ts';
	import { chargerPsautierFr, type PsautierFr } from '#lib/office/psautier-fr.ts';
	import { extraire } from '#lib/programme/texte.ts';
	import { heuresDe } from '#lib/programme/heures.ts';
	import { heuresDeLaLecture } from '#lib/programme/lectures.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';
	import { choixGarde, garderChoix } from '#lib/reprise.ts';
	import type { Coche } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';

	/**
	 * Lecture › Office (REFONTE § 4.4) : le bréviaire du jour, une heure à la fois. Le Petit bréviaire du Sacré-Cœur est
	 * l'office compté dans « Lectures du jour ». L'Officium parvum (latin, d'après Divinum Officium) s'affiche dans le
	 * même composant, ses heures cochées à part (« lec:parvum:<heure> ») ; le Bréviaire romain aussi (« lec:romain:<heure> »,
	 * heures complètes d'après le moteur de Divinum Officium, lot 9), en latin, et sous le bouton « Français » Fillion (1917)
	 * en regard des psaumes et des cantiques, Hugueny (1934) en regard du reste ; le latin reste le texte de l'office (CLAUDE.md § 15).
	 */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const q = $derived(laDate.suffixe);
	const vie = journeeVivante(() => date);
	const lecture = $derived(vie.jr?.lectures.find((l) => l.id === 'lec:office'));
	const texte = $derived.by(() => {
		const id = lecture?.sections.find((s) => s.texte)?.texte;
		return id ? vie.textes.get(id) : undefined;
	});
	const heures = $derived(lecture ? heuresDeLaLecture(lecture, vie.corps) : []);
	const cochesDuJour = vivantSelon(() => {
		const k = date;
		return () => db.coches.where('date').equals(k).toArray();
	}, [] as Coche[]);
	const coches = $derived.by(() => {
		const n: Record<string, number> = {};
		for (const c of cochesDuJour.v) n[c.elementId] = (n[c.elementId] ?? 0) + 1;
		return n;
	});
	const BREVIAIRES = [
		{ cle: 'sacre-coeur', nom: 'Petit bréviaire du Sacré-Cœur' },
		{ cle: 'romain', nom: 'Bréviaire romain' },
		{ cle: 'parvum', nom: 'Officium parvum' }
	] as const;
	type Cle = (typeof BREVIAIRES)[number]['cle'];
	const demande = choixGarde('breviaire') ?? page.url.searchParams.get('breviaire');
	let breviaire = $state<Cle>(BREVIAIRES.find((b) => b.cle === demande)?.cle ?? 'sacre-coeur');
	$effect(() => garderChoix('breviaire', breviaire));
	let parvum = $state<DonneesParvum | null | undefined>();
	/** Augmenté pour redemander un fichier que l'on n'a pas pu lire. */
	let essai = $state(0);
	$effect(() => {
		if (breviaire === 'parvum' && parvum === undefined) chargerParvum().then((d) => (parvum = d));
	});
	// Bréviaire romain (lot 9) : un fichier par jour, chargé à la demande ; la semaine qui vient est préchargée
	let romain = $state<JourBreviaire | null | undefined>();
	let sourceRomain = $state('');
	/** Rien à montrer : le jour n'est pas calculé (vrai), ou son fichier n'est pas encore sur l'appareil (faux). */
	let horsCalcul = $state(false);
	$effect(() => {
		if (breviaire !== 'romain') return;
		const d = date;
		void essai;
		void $siegeVacant;
		romain = undefined;
		breviaireDuJour(d).then(async (j) => {
			const hors = !j && (await horsDuBreviaire(d));
			if (d !== date) return;
			horsCalcul = hors;
			romain = j;
			if (j) prechargerSemaine(d);
		});
		chargerCommuns(2026).then((c) => (sourceRomain = c?.source.depot ?? ''));
	});
	const heuresRomain = $derived(romain ? heuresDe(romain.corps) : []);
	// le français en regard (préférence gardée sur l'appareil) : fermé d'abord, une seule langue à l'écran (langues.ts)
	let fillion = $state<PsautierFr | null | undefined>();
	let hugueny = $state.raw<Record<string, HeureFr | null>>({});
	let francais = $state(false);
	$effect(() => {
		try {
			francais = localStorage.getItem('breviaire-francais') === '1';
		} catch {
			/* stockage indisponible : réglage par défaut */
		}
	});
	$effect(() => {
		if (breviaire === 'romain' && francais && fillion === undefined) chargerPsautierFr().then((d) => (fillion = d));
	});
	$effect(() => {
		const h = heureVue;
		if (breviaire === 'romain' && francais && h) chargerHeureFr(h).then((d) => (hugueny = { ...hugueny, [h]: d }));
	});
	function basculerFrancais() {
		francais = !francais;
		try {
			localStorage.setItem('breviaire-francais', francais ? '1' : '0');
		} catch {
			/* stockage indisponible */
		}
	}
	/** Ce que la France met dans ces heures : un office entier, des mémoires. */
	const deFrance = $derived([romain?.officeDeFrance ?? [], romain?.deFrance ?? []].flat());
	const enRegard = $derived(breviaire === 'romain' && francais && !!fillion && !!romain);
	const renduRomain = $derived(
		enRegard ? (t: string, h: string) => rendreEnFrancais(t, fillion, avecLeFrancais(hugueny[h], deFrance, h)) : undefined
	);
	const renduDuTexte = $derived(texte && ((t: string) => avecSonBouton(rendrePriere(texte, t), texte.id)));
	const jourParvum = $derived(parvum ? parvumDuJour(parvum, date) : undefined);
	const heuresParvum = $derived(jourParvum ? heuresDe(jourParvum.corps) : []);
	// bréviaires enluminés : une grande œuvre ouvre l'heure (en tête du texte, ou page de gauche du livre ouvert), et une
	// miniature par partie
	let heureVue = $state<string | undefined>();
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	let jour = $state<Jour | undefined>();
	let demain = $state<JourDeLAnnee | undefined>();
	$effect(() => {
		const d = date;
		jourDu(d).then((j) => d === date && (jour = j));
		dansLAnnee(lendemainDe(d)).then((j) => d === date && (demain = j));
	});
	const manques = $derived(
		manquesDuBreviaire(
			jour,
			demain,
			(r) => RANG[r] ?? r,
			deFrance.map((m) => m.nom)
		)
	);
	const office = $derived(
		breviaire === 'romain'
			? { corps: romain?.corps, heures: heuresRomain }
			: breviaire === 'parvum'
				? { corps: jourParvum?.corps, heures: heuresParvum }
				: { corps: texte?.corps, heures }
	);
	const enluminures = $derived.by(() => {
		const { corps, heures } = office;
		if (!illustrations || !jour || !corps || !heures.length) return null;
		const parties = heures.map((h) => ({ cle: h.cle, texte: extraire(corps, h.extrait) ?? '' }));
		return enluminuresDuJour(illustrations, breviaire, parties, jour);
	});
	const oeuvre = $derived((heureVue && enluminures?.[heureVue]?.ouverture) || null);
	const jourFr = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
</script>

<svelte:head><title>Office — Hortus Sacrum</title></svelte:head>

<!-- le Bréviaire avec les psaumes en français : le latin à gauche, le français à droite (`.regard`) ; sinon le livre ouvert -->
<main class="page entree" class:regard={enRegard} class:livre={!enRegard}>
	<div class="page-gauche">
		<div class="barre-page">
			<a class="retour" href="/lecture{q}"><Icone nom="retour" taille={16} /> Lecture</a>
			<ModeEglise />
		</div>
		<div class="tete-page">
			<p class="etiquette">Office · {jourFr}</p>
			<h1>{BREVIAIRES.find((b) => b.cle === breviaire)?.nom}</h1>
			{#if breviaire === 'sacre-coeur'}<Pourquoi phrases={[vie.jr?.pourquoi['lec:office']]} />{/if}
			<Ornement nom="fleuron" />
		</div>

		<div class="breviaires" role="group" aria-label="Bréviaire">
			{#each BREVIAIRES as b (b.cle)}
				<button class="brut" aria-pressed={breviaire === b.cle} onclick={() => (breviaire = b.cle)}>{b.nom}</button>
			{/each}
		</div>
		{#if !enRegard}<div class="face pyle"><Illustration {oeuvre} grande livre /></div>{/if}
	</div>
	<div class="page-droite">
		{#if breviaire === 'sacre-coeur'}
			{#if texte && heures.length}
				<p class="petit">{texte.titre.replace('Petit bréviaire du Sacré-Cœur — ', '')}</p>
				<Office corps={texte.corps} rendu={renduDuTexte} {heures} ligne="lec:office" {date} {coches} {enluminures} bind:heureVue />
				<p class="source"><a href="/prieres/{encodeURIComponent(texte.id)}">L’office entier, sa source</a></p>
			{:else if vie.jr}
				<p class="aide">L’office du jour n’est pas dans la bibliothèque.</p>
			{:else}
				<p class="aide">Préparation de l’office…</p>
			{/if}
		{:else if breviaire === 'romain'}
			{#if romain && heuresRomain.length}
				<div class="bascule-fr">
					<p class="petit"><em lang="la">{romain.office}</em> · latin{enRegard ? ' et français' : ''}</p>
					<BoutonLangue nom="Français" ouvert={francais} basculer={basculerFrancais} />
				</div>
				{#each manques as m (m)}<p class="petit" data-test="manque-de-france">{m}</p>{/each}
				<Office
					corps={romain.corps}
					heures={heuresRomain}
					ligne="lec:romain"
					{date}
					{coches}
					rendu={renduRomain}
					langue="la"
					demandee={page.url.searchParams.get('heure') ?? undefined}
					{enluminures}
					bind:heureVue
				/>
				<p class="source">
					Texte de <a href={sourceRomain}>Divinum Officium</a>, rubriques de 1954 (<em>Divino afflatu</em>).{#if enRegard && fillion}&#32;
						Français : P. Hugueny, O. P., et abbé Obert,
						<a href="https://archive.org/details/le-breviaire-romain-000001439"><em>Le Bréviaire romain, textes latins et français</em></a>,
						Paris, Labergerie, 1934. Psaumes et cantiques : L.-Cl. Fillion,
						<a href={fillion.source.url}><em>Le nouveau psautier du Bréviaire romain</em></a>, 7<sup>e</sup> éd., Paris, Lecoffre-Gabalda,
						1917 (<em>imprimatur</em> Paris, 1912).{/if}
					{#each deFrance as m (m.fete)}
						<span data-test="source-de-france"
							>{m === romain.officeDeFrance ? 'Office propre à la France' : 'Mémoire de la France'} ({m.nom})&nbsp;:
							<a href={m.source.url}><em>{m.source.ouvrage}</em></a>, {m.source.edition}, p. {m.source
								.page}.{#if enRegard && m.francais}&#32; Français : <a href={m.francais.source.url}><em>{m.francais.source.ouvrage}</em></a
								>, {m.francais.source.edition}, p. {m.francais.source.page}.{/if}</span
						>
					{/each}
					{#if romain.officeDeFrance?.nom !== jour?.office}La traduction des leçons est sur
						<a href="/saint{q}">la page du saint</a>.{/if}
				</p>
			{:else if romain === null && !horsCalcul && officeAVenir(jour)}
				<p class="aide" data-test="office-a-venir">
					En France, on fête ce jour : {jour?.office}. Son office n’est pas encore dans l’app. Pour prier celui du calendrier universel,
					décochez «&nbsp;Fêtes propres à la France&nbsp;» dans <a href="/profil/application/calendrier">les réglages du calendrier</a>.
				</p>
			{:else if romain === null && !horsCalcul}
				<PasEncoreLa quoi="Le Bréviaire romain de ce jour" reessayer={() => essai++} />
			{:else if romain === null}
				<p class="aide">
					Le Bréviaire romain n’est calculé que pour l’année liturgique 2026-2027. <a href="/saint{q}"
						>Les leçons du jour et la vie du saint</a
					>.
				</p>
			{:else}
				<p class="aide">Préparation de l’office…</p>
			{/if}
		{:else if jourParvum && heuresParvum.length}
			<p class="petit">{jourParvum.nomDuTemps.replace(/\s*\(.*\)$/, '')} · latin</p>
			<Office corps={jourParvum.corps} heures={heuresParvum} ligne="lec:parvum" {date} {coches} langue="la" {enluminures} bind:heureVue />
			<p class="source">
				Texte de <a href={parvum?.source.depot}>Divinum Officium</a>, rubriques de 1954 ({jourParvum.nomDuTemps.match(/\((.*)\)$/)?.[1] ??
					'Commune/C12'})
			</p>
		{:else if parvum === null}
			<PasEncoreLa quoi="L’Officium parvum" reessayer={() => (parvum = undefined)} />
		{:else if parvum}
			<p class="aide">L’Officium parvum n’est pas calculé pour ce jour.</p>
		{:else}
			<p class="aide">Préparation de l’office…</p>
		{/if}
	</div>
</main>

<style>
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		text-decoration: none;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.breviaires {
		display: flex;
		flex-wrap: wrap;
		gap: 0 14px;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.breviaires button {
		padding: 6px 0;
		min-height: 36px;
		background: none;
		border: 0;
		border-bottom: 1px solid transparent;
		color: var(--hs-encre-douce);
		cursor: pointer;
	}
	.breviaires button[aria-pressed='true'] {
		color: var(--hs-encre);
		border-bottom-color: currentColor;
	}
	/* l'œuvre qui ouvre l'heure : au livre ouvert, sur la page de gauche ; sinon en tête du texte (Office.svelte) */
	.face {
		display: none;
	}
	@media screen and (min-width: 1000px) and (min-height: 560px) {
		:global(:root:not([data-eglise])) .face {
			display: block;
			margin-top: var(--hs-e4);
		}
		/* place des palmettes du tapis */
		:global(:root[data-da='grecque']:not([data-eglise])) .face {
			margin-top: calc(var(--hs-e6) + 4px);
		}
	}
	.bascule-fr {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 14px;
	}
	.bascule-fr .petit {
		margin: 0;
	}
	.source {
		text-align: right;
		font-size: 0.875rem;
	}
</style>
