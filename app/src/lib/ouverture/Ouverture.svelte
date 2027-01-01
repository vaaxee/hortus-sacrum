<script lang="ts">
	/**
	 * Parcours de première ouverture (docs/conception/PREMIERE_OUVERTURE.md, lot 4) : bienvenue, sept questions (une par
	 * écran), « Votre journée », « Garder vos réponses », puis « Entrer au jardin ». Il ne s'ouvre de lui-même que sur une
	 * app neuve ; jamais bloquant : « Passer » n'écrit rien, « Plus tard » referme, le retour du téléphone recule d'une
	 * question. Chaque réponse est gardée aussitôt, par les chemins de « Vos réponses » (vos-reponses.ts) et du Profil
	 * (dates-profil.ts) : aucun autre stockage. Chargé à part (import()), seulement quand il s'ouvre.
	 */
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import { tick, untrack } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { dateDuProfil, poserDate, type DateDuProfil } from '../dates-profil.ts';
	import { db } from '../db.ts';
	import Illustration from '../design/Illustration.svelte';
	import { enMinutes } from '../durees.ts';
	import { minutesDeLaLigne, type Corps } from '../programme/bilan.ts';
	import { fichier, type Oeuvre } from '../illustrations.ts';
	import { iphoneSansInstall } from '../iphone.ts';
	import { vivant } from '../live.ts';
	import MonCompte, { type Etape } from '../MonCompte.svelte';
	import { decompte, lignesAuRang } from '../programme/compte.ts';
	import { etatDesLectures } from '../programme/lectures.ts';
	import type { Journee, Programme, ReglageProgramme } from '../programme/types.ts';
	import { lireReponses, noterParcours, type ProfilReponses } from '../reponses.ts';
	import { commenceParLEssentiel, poserDepart, seuilDu, seuilHabituel } from '../seuil.ts';
	import { compteDejaServi, etatSync } from '../sync.ts';
	import type { FetePerso, Pratique, Rang } from '../types.ts';
	import {
		CHOISIES,
		choisirReponse,
		choisirTemps,
		garderAvecLEssentiel,
		seuilDuTemps,
		suiteDesReponses,
		type Temps
	} from '../vos-reponses.ts';
	import ConsigneIphone from '../ConsigneIphone.svelte';
	import ArcheAvancement from './ArcheAvancement.svelte';
	import ChampDate from './ChampDate.svelte';
	import { jamaisVu, TOTAL } from './etat.ts';
	import { changements, jourEtMois, neuvaineAvant, questionsPosees, reprise, type Question } from './parcours.ts';

	let {
		date,
		depart,
		profilAuDepart,
		jr,
		sans,
		pratiques,
		corps,
		programme,
		oeuvres,
		entrer,
		plusTard
	}: {
		date: string;
		/** « bienvenue » : app neuve ; « reprise » : le parcours reprend où il s'était arrêté. */
		depart: 'bienvenue' | 'reprise';
		profilAuDepart: ProfilReponses | undefined;
		/** La journée calculée avec les réponses, et la même sans elles. */
		jr: Journee | null;
		sans: Journee | null;
		pratiques: Pratique[];
		corps: Corps;
		programme: Programme | null;
		oeuvres: Oeuvre[];
		/** Fin du parcours : on entre dans la liste du jour. */
		entrer: () => void;
		/** Remis à plus tard : l'app s'ouvre comme chaque jour. */
		plusTard: () => void;
	} = $props();

	const profil = vivant(
		lireReponses,
		untrack(() => profilAuDepart)
	);
	const valeur = (cle: string) => $profil?.reponses?.[cle]?.v ?? '';
	const fetes = vivant(async () => (await db.fetes.toArray()).filter((f) => f.profil && !f.supprimeLe), [] as FetePerso[]);
	const dateDe = (cle: string): DateDuProfil | undefined => {
		const f = $fetes.filter((x) => x.profil === cle).sort((a, b) => a.mois - b.mois || a.jour - b.jour)[0];
		return f && { jour: f.jour, mois: f.mois, ...(f.annee && { annee: f.annee }) };
	};

	// ---- écrans : l'état est dans l'historique, pour que le retour du téléphone recule d'une question sans quitter l'app
	type Ecran = 'bienvenue' | 'compte' | 'journee' | 'garder' | 'fin' | `q:${string}`;
	const posees = $derived(questionsPosees($profil));
	const ORDRE = $derived<Ecran[]>(['bienvenue', 'compte', ...posees.map((q) => `q:${q.id}` as Ecran), 'journee', 'garder', 'fin']);
	const premierEcran = (p: ProfilReponses | undefined): Ecran => {
		const q = reprise(p);
		return q ? `q:${q.id}` : 'journee';
	};
	let initial = $state<Ecran>(untrack(() => (depart === 'bienvenue' ? 'bienvenue' : premierEcran(profilAuDepart))));
	const ecran = $derived<Ecran>((page.state.ouverture?.ecran as Ecran | undefined) ?? initial);
	const question = $derived<Question | undefined>(posees.find((q) => `q:${q.id}` === ecran));
	let sens = $state(1);
	function aller(e: Ecran) {
		sens = ORDRE.indexOf(e) >= ORDRE.indexOf(ecran) ? 1 : -1;
		pushState('', { ...page.state, ouverture: { ecran: e, pas: (page.state.ouverture?.pas ?? 0) + 1 } });
	}
	function reculer() {
		sens = -1;
		if (page.state.ouverture) return history.back();
		// repris au milieu : rien derrière dans l'historique, on recule dans la liste
		const i = ORDRE.indexOf(initial);
		initial = i > 2 ? ORDRE[i - 1] : 'bienvenue';
	}
	/** Les écrans empilés dans l'historique s'en vont avec le parcours. */
	function vider() {
		const pas = page.state.ouverture?.pas ?? 0;
		if (pas) history.go(-pas);
	}
	// la barre d'onglets se retire, comme derrière l'écran d'accueil
	$effect(() => {
		document.documentElement.classList.add('accueil-ouvert');
		return () => document.documentElement.classList.remove('accueil-ouvert');
	});
	// chaque écran s'annonce par son titre, et commence en haut
	let feuille = $state<HTMLElement>();
	let premier = true;
	$effect(() => {
		void ecran;
		if (premier) return void (premier = false);
		tick().then(() => {
			feuille?.parentElement?.scrollTo({ top: 0 });
			feuille?.querySelector<HTMLElement>('.pas h1')?.focus({ preventScroll: true });
		});
	});

	// ---- avancement : un segment de l'arche par question passée
	const faits = $derived(question ? question.numero - 1 : ecran === 'bienvenue' || ecran === 'compte' ? 0 : TOTAL);
	const aConnu = (id: string) => oeuvres.find((o) => o.id === id) ?? null;
	const oeuvre = $derived(aConnu(question?.oeuvre ?? 'vierge-memling'));
	// l'image de la question suivante est décodée d'avance : on ne l'attend jamais pour répondre
	$effect(() => {
		const suivante = posees[posees.findIndex((q) => q === question) + 1] ?? (ecran === 'bienvenue' ? posees[0] : undefined);
		const o = suivante && aConnu(suivante.oeuvre);
		if (!o) return;
		const im = new Image();
		im.src = fichier(o);
		im.decode?.().catch(() => {});
	});

	/** Une app neuve commence par l'essentiel, tant que la question du temps n'a pas de réponse (seuil.ts). */
	async function partirDeLEssentiel() {
		if (depart !== 'bienvenue' || seuilHabituel() !== null) return;
		poserDepart(true);
		await suiteDesReponses();
	}
	// la base peut se faire attendre (les textes s'y écrivent encore) : un second toucher vaudrait pour le même écran
	let occupe = $state(false);
	async function unSeul(faire: () => Promise<void>) {
		if (occupe) return;
		occupe = true;
		await faire().finally(() => (occupe = false));
	}
	const commencer = () =>
		unSeul(async () => {
			await partirDeLEssentiel();
			await noterParcours({ vu: true });
			aller(premierEcran($profil));
		});
	async function remettre() {
		// « Plus tard » au milieu des questions : le départ est déjà posé, ou le compte retrouvé n'en veut pas
		if (ecran === 'bienvenue') await partirDeLEssentiel();
		await noterParcours({ vu: true });
		vider();
		plusTard();
	}
	/** Question suivante ; passée ou répondue, son rang est noté : c'est là qu'on reprendra. */
	const suivant = () =>
		unSeul(async () => {
			if (!question) return;
			const apres = questionsPosees(await lireReponses());
			const suite = apres[apres.findIndex((q) => q.id === question.id) + 1];
			if (!suite || suite.numero > question.numero) await noterParcours({ vu: true, etape: question.numero });
			aller(suite ? `q:${suite.id}` : 'journee');
		});

	// ---- réponses
	async function choisir(cle: string, v: string) {
		occupe = true;
		await choisirReponse(cle, v).finally(() => (occupe = false));
	}
	async function dater(cle: string, d: DateDuProfil | null) {
		const neuf = cle === 'bapteme' && d && !(await dateDuProfil('bapteme'));
		await poserDate(cle, d);
		// la neuvaine du baptême est proposée, à cocher : sans coche, elle n'entre pas dans la journée
		if (neuf && !valeur('neuvaine-bapteme')) await choisirReponse('neuvaine-bapteme', 'non');
		else await suiteDesReponses();
	}
	const bapteme = $derived(dateDe('bapteme'));
	const neuvaine = $derived(bapteme ? neuvaineAvant(bapteme.jour, bapteme.mois) : null);

	// ---- temps de chaque jour
	const reglages = vivant(() => db.programme.toArray(), [] as ReglageProgramme[]);
	const gardees = $derived(new Set($reglages.filter((r) => r.rang === 'praecipua' && CHOISIES.includes(r.id)).map((r) => r.id)));
	let seuil = $state(seuilHabituel());
	let aChoisir = $state(false);
	const temps = $derived<Temps>(
		seuil === 'supererogatoria' ? 'tout' : seuil === 'praecipua' ? (aChoisir || gardees.size ? 'choisi' : 'essentiel') : ''
	);
	async function regler(v: Temps) {
		aChoisir = v === 'choisi';
		seuil = seuilDuTemps(v);
		await choisirTemps(v);
	}
	async function basculer(id: string, oui: boolean) {
		await garderAvecLEssentiel(id, oui);
		await suiteDesReponses();
	}
	const minutesAu = (r: Rang) => lignesAuRang(jr, pratiques, r).reduce((n, l) => n + minutesDeLaLigne(l, corps), 0);
	const dureeEssentiel = $derived(minutesAu('praecipua'));
	const dureeTout = $derived(minutesAu('supererogatoria'));

	const repondu = $derived.by(() => {
		if (!question) return false;
		if (question.genre === 'choix') return !!valeur(question.cle!);
		if (question.genre === 'bapteme') return !!bapteme;
		if (question.genre === 'sacrements') return ['communion', 'communion-solennelle', 'confirmation'].some((c) => dateDe(c));
		return seuil !== null;
	});
	const effet = $derived(question?.choix?.find((c) => c.v === valeur(question.cle!))?.effet);

	// ---- « Votre journée » : tirée de la journée calculée
	// `seuil` : la liste et sa durée suivent le temps choisi à l'instant
	const duJour = $derived((void seuil, jr ? lignesAuRang(jr, pratiques, seuilDu(date)) : []));
	/** Le même compte que la liste du jour (« 0 / 12 ») : ses lignes, et « Lectures du jour » pour une. */
	const compte = $derived(decompte(duJour, () => 0, jr && etatDesLectures(jr, {}, corps)));
	const dureeDuJour = $derived(duJour.reduce((n, l) => n + minutesDeLaLigne(l, corps), 0));
	/** La durée est celle des prières ; les lectures, dites à part, font la ligne de plus que la liste compte. */
	const bilanDuJour = $derived(
		`${duJour.length} prières` +
			(dureeDuJour > 0 ? `, environ ${enMinutes(dureeDuJour)}` : '') +
			(compte.total > duJour.length ? `, et les lectures du jour. La liste compte ${compte.total} lignes à cocher.` : '.')
	);
	const change = $derived.by(() => {
		if (!jr || !sans) return [];
		void seuil;
		const rang = seuilDu(date);
		const montrees = new Set([...lignesAuRang(jr, pratiques, rang), ...lignesAuRang(sans, pratiques, rang)].map((l) => l.id));
		return changements(jr, sans, (l) => montrees.has(l.id));
	});
	const dateLongue = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
	const ANNIVERSAIRES: [string, string][] = [
		['bapteme', 'votre baptême'],
		['ceremonies-bapteme', 'les cérémonies de votre baptême'],
		['communion', 'votre première communion'],
		['communion-solennelle', 'votre communion solennelle'],
		['confirmation', 'votre confirmation']
	];
	const anniversaires = $derived(
		ANNIVERSAIRES.flatMap(([cle, nom]) => {
			const d = dateDe(cle);
			return d ? [{ cle, nom, quand: jourEtMois(d.jour, d.mois) }] : [];
		})
	);
	const lEssentiel = $derived((void seuil, seuilDu(date) === 'praecipua'));
	const rienDit = $derived(!anniversaires.length && seuil === null && !Object.values($profil?.reponses ?? {}).some((r) => r.v));

	// ---- compte : retrouvé à l'entrée, ou créé à la fin
	const connecte = $derived($etatSync.genre !== 'deconnecte' && $etatSync.genre !== 'choix');
	let etapeCompte = $state<Etape>('connexion');
	let etapeGarder = $state<Etape>('repos');
	/** Le compte retrouvé : s'il porte déjà des réponses, on entre sans questions ; sinon elles commencent. */
	async function apresConnexion() {
		const p = await lireReponses();
		if (!jamaisVu(p)) return finir();
		if (!compteDejaServi()) return commencer();
		// un compte qui servait déjà, sans réponse : sa liste reste telle qu'elle est
		await noterParcours({ vu: true });
		aller(premierEcran($profil));
	}
	let decide = false;
	$effect(() => {
		if (ecran !== 'compte' || decide || etapeCompte !== 'repos' || $etatSync.genre !== 'a_jour') return;
		decide = true;
		apresConnexion();
	});
	let garde = false;
	$effect(() => {
		if (ecran !== 'garder' || garde || etapeGarder !== 'repos' || !connecte) return;
		garde = true;
		aller('fin');
	});

	// ---- « Entrer au jardin » : la feuille avance et s'efface ; la liste, dessous, répond aussitôt
	const reduit = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	let passe = $state(false);
	function finir() {
		vider();
		if (reduit) return entrer();
		passe = true;
	}

	// ---- passage d'un écran à l'autre : l'ancien s'efface (140 ms), le nouveau entre (260 ms, 16 px), opacité et transform
	const venir = (_: Element, { sens }: { sens: number }) => ({
		delay: reduit ? 0 : 140,
		duration: reduit ? 0 : 260,
		easing: cubicOut,
		css: (t: number) => `opacity:${t};transform:translateX(${(1 - t) * 16 * sens}px)`
	});
	const partir = (_: Element) => ({ duration: reduit ? 0 : 140, css: (t: number) => `opacity:${t};pointer-events:none` });
	const iphone = iphoneSansInstall();
</script>

<svelte:window onpopstate={() => (sens = -1)} />

<div
	class="ouverture"
	class:passe
	role="dialog"
	aria-modal="true"
	aria-label="Première ouverture"
	onanimationend={(ev) => ev.target === ev.currentTarget && passe && entrer()}
>
	<div class="feuille" bind:this={feuille}>
		<header>
			<p class="nom">Hortus Sacrum</p>
			{#if question}<p class="compte interface" aria-live="polite">{question.numero} sur {TOTAL}</p>{/if}
		</header>

		<div class="porte">
			<ArcheAvancement total={TOTAL} {faits}>
				<Illustration {oeuvre} legende={false} taille="100%" attendre={false} contempler={false} />
			</ArcheAvancement>
			{#if oeuvre}
				<p class="credit"><em>{oeuvre.titre}</em>, {oeuvre.auteur}, {oeuvre.date}. {oeuvre.musee}.</p>
			{/if}
		</div>

		<div class="scene">
			{#key ecran}
				<!-- l'écran qui s'en va ne répond plus : ni toucher, ni clavier, ni lecteur d'écran -->
				<section class="pas" in:venir={{ sens }} out:partir onoutrostart={(e) => ((e.currentTarget as HTMLElement).inert = true)}>
					{#if ecran === 'bienvenue'}
						<h1 tabindex="-1">Bienvenue dans Hortus Sacrum</h1>
						<p class="chapo">Quelques questions, et votre journée de prière sera faite pour vous.</p>
						{#if iphone}
							<p class="epreuve iphone">
								Sur iPhone, ajoutez d’abord l’app à l’écran d’accueil : Safari et l’app installée ne partagent pas vos réponses.
								<ConsigneIphone /> Ouvrez ensuite Hortus Sacrum depuis l’écran d’accueil.
							</p>
						{/if}
						<p class="aide">Vos réponses restent sur cet appareil. Si vous créez un compte, elles y sont gardées aussi.</p>
						<div class="actions premier">
							<button class="principal" disabled={occupe} onclick={commencer}>{iphone ? 'Continuer quand même' : 'Commencer'}</button>
						</div>
						<div class="actions colonne">
							<button onclick={() => aller('compte')}>J’ai déjà un compte</button>
							<button class="brut lien" onclick={remettre}>Plus tard</button>
						</div>
					{:else if ecran === 'compte'}
						<h1 tabindex="-1">Retrouver vos données</h1>
						<p class="aide">Si votre compte porte déjà vos réponses, vous entrez aussitôt, sans questions. Sinon, elles commencent ici.</p>
						<div class="compte-existant"><MonCompte bind:etape={etapeCompte} /></div>
						<div class="actions">
							<button class="discret" onclick={reculer}>Retour</button>
							{#if connecte && $etatSync.genre !== 'a_jour' && $etatSync.genre !== 'en_cours'}
								<button onclick={apresConnexion}>Continuer</button>
							{/if}
						</div>
					{:else if question}
						<h1 tabindex="-1" id="ouverture-question">{question.titre}</h1>
						{#if question.genre === 'choix'}
							<div class="choix" role="radiogroup" aria-labelledby="ouverture-question">
								{#each question.choix ?? [] as c (c.v)}
									<label class="option" class:choisi={valeur(question.cle!) === c.v}>
										<input
											type="radio"
											name={question.cle}
											value={c.v}
											checked={valeur(question.cle!) === c.v}
											onchange={() => choisir(question.cle!, c.v)}
										/>
										<span>{c.nom}</span>
									</label>
								{/each}
							</div>
							{#if effet}<p class="effet" role="status">{effet}</p>{/if}
						{:else if question.genre === 'bapteme'}
							<ChampDate nom="Date de votre baptême" valeur={bapteme} changer={(d) => dater('bapteme', d)} />
							{#if bapteme && neuvaine}
								<label class="option coche" class:choisi={valeur('neuvaine-bapteme') !== 'non'}>
									<input
										type="checkbox"
										checked={valeur('neuvaine-bapteme') !== 'non'}
										onchange={(ev) => choisir('neuvaine-bapteme', ev.currentTarget.checked ? 'oui' : 'non')}
									/>
									<span>Me proposer la neuvaine avant cet anniversaire : neuf jours, environ 14 minutes par jour</span>
								</label>
								<p class="effet" role="status">
									{#if valeur('neuvaine-bapteme') !== 'non'}
										La neuvaine ira du {neuvaine.du} au {neuvaine.au}, veille de l’anniversaire. Elle est proposée, non obligatoire.
									{:else}
										L’anniversaire du {jourEtMois(bapteme.jour, bapteme.mois)} sera rappelé, sans neuvaine.
									{/if}
								</p>
								<ChampDate
									nom="Si les cérémonies du baptême ont été faites plus tard, leur date"
									valeur={dateDe('ceremonies-bapteme')}
									changer={(d) => dater('ceremonies-bapteme', d)}
								/>
								<p class="aide">
									Seulement si les exorcismes et les onctions ont été ajoutés après un baptême reçu sans eux : une page revient chaque mois
									à ce jour, une autre à l’anniversaire.
								</p>
							{/if}
						{:else if question.genre === 'sacrements'}
							<ChampDate nom="Première communion" valeur={dateDe('communion')} changer={(d) => dater('communion', d)} />
							<ChampDate
								nom="Communion solennelle"
								valeur={dateDe('communion-solennelle')}
								changer={(d) => dater('communion-solennelle', d)}
							/>
							<ChampDate nom="Confirmation" valeur={dateDe('confirmation')} changer={(d) => dater('confirmation', d)} />
						{:else}
							<div class="choix" role="radiogroup" aria-labelledby="ouverture-question">
								{#each [['essentiel', 'L’essentiel', dureeEssentiel], ['tout', 'Tout', dureeTout], ['choisi', 'L’essentiel et ce que je choisis', 0]] as const as [v, nom, minutes] (v)}
									<label class="option" class:choisi={temps === v}>
										<input type="radio" name="temps" value={v} checked={temps === v} onchange={() => regler(v)} />
										<span
											>{nom}{#if minutes > 0}<small>environ {enMinutes(minutes)} aujourd’hui</small>{/if}</span
										>
									</label>
								{/each}
							</div>
							{#if temps === 'choisi'}
								<div class="gardees" role="group" aria-label="Gardées avec l’essentiel">
									{#each CHOISIES as id (id)}
										{@const e = programme?.entrees.find((x) => x.id === id)}
										{#if e}
											<label class="option coche" class:choisi={gardees.has(id)}>
												<input type="checkbox" checked={gardees.has(id)} onchange={(ev) => basculer(id, ev.currentTarget.checked)} />
												<span
													>{e.titre}{#if e.duree}<small>{e.duree} min</small>{/if}</span
												>
											</label>
										{/if}
									{/each}
								</div>
							{/if}
							{#if temps === '' && commenceParLEssentiel()}
								<p class="aide">Sans réponse, Aujourd’hui montre d’abord l’essentiel ; le reste s’ouvre sous la liste.</p>
							{/if}
							{#if temps === 'essentiel' || temps === 'choisi'}
								<p class="effet" role="status">
									Aujourd’hui ne montrera d’abord que l’essentiel{#if gardees.size}&nbsp;et ce que vous gardez{/if}. Les rappels à heure
									fixe suivent le même choix.
								</p>
							{/if}
						{/if}
						<p class="aide">{question.aide}</p>
						{#if question.source}
							<details class="source">
								<summary>D’où cela vient</summary>
								<p><cite>{question.source}</cite></p>
							</details>
						{/if}
						<div class="actions">
							<button class="discret" onclick={reculer}>Retour</button>
							<button class="brut lien" onclick={remettre}>Plus tard</button>
							<button class:principal={repondu} disabled={occupe} onclick={suivant}>{repondu ? 'Continuer' : 'Passer'}</button>
						</div>
					{:else if ecran === 'journee'}
						<h1 tabindex="-1">Votre journée</h1>
						{#if jr}
							<p class="chapo">
								Aujourd’hui, {dateLongue}&nbsp;: {bilanDuJour}
							</p>
						{/if}
						{#if rienDit}
							<p class="aide">
								{#if lEssentiel}
									Vous n’avez rien renseigné : Aujourd’hui montre d’abord l’essentiel. Le reste s’ouvre sous la liste, par «&nbsp;Tout
									afficher&nbsp;». Tout se règle quand vous voudrez, dans le Profil, à «&nbsp;Vos réponses&nbsp;».
								{:else}
									Vous n’avez rien renseigné : votre journée est celle de tous. Tout se règle quand vous voudrez, dans le Profil, à
									«&nbsp;Vos réponses&nbsp;».
								{/if}
							</p>
						{:else}
							<ul class="recap">
								{#each change as c, i (i)}
									<li>
										{#if c.genre === 'retrait'}
											<strong>{c.titre}</strong> Ne vous est plus proposé.
										{:else}
											<strong>{c.titre}</strong>{c.pourquoi ?? ''}
										{/if}
									</li>
								{/each}
								{#each anniversaires as a (a.cle)}
									<li>
										<strong>Le {a.quand}</strong>
										L’anniversaire de {a.nom}, rappelé la veille{#if a.cle === 'bapteme' && neuvaine && valeur('neuvaine-bapteme') !== 'non'}&nbsp;;
											la neuvaine le précède, du {neuvaine.du} au {neuvaine.au}{/if}.
									</li>
								{/each}
								{#if lEssentiel}
									<li>
										<strong>Chaque jour</strong>
										Aujourd’hui montre d’abord l’essentiel{#if gardees.size}&nbsp;et ce que vous gardez{/if}. Le reste s’ouvre sous la
										liste, par «&nbsp;Tout afficher&nbsp;».
									</li>
								{/if}
							</ul>
							<p class="aide">
								Ce qui ne tombe pas aujourd’hui (le 27 du mois, le mercredi) paraîtra à son jour. Tout se modifie dans le Profil, à
								«&nbsp;Vos réponses&nbsp;».
							</p>
						{/if}
						<div class="actions">
							<button class="discret" onclick={() => aller(`q:${posees[0].id}`)}>Modifier</button>
							<button class="principal" onclick={() => aller(connecte ? 'fin' : 'garder')}>Continuer</button>
						</div>
					{:else if ecran === 'garder'}
						<h1 tabindex="-1">Garder vos réponses</h1>
						<p class="chapo">Créez un compte pour ne rien perdre, même si vous supprimez l’icône de l’app.</p>
						<p class="aide">
							C’est facultatif. Avec un compte, vos réponses et vos dates sont gardées sur notre serveur, sous votre seul compte ; elles n’y
							sont pas chiffrées de bout en bout.
						</p>
						<div class="compte-existant"><MonCompte bind:etape={etapeGarder} /></div>
						<div class="actions">
							<button class="discret" onclick={reculer}>Retour</button>
							<button onclick={() => aller('fin')}>Continuer sans compte</button>
						</div>
					{:else}
						<h1 tabindex="-1">Votre jardin est prêt</h1>
						<p class="chapo">Vos réponses sont gardées. Vous les retrouverez dans le Profil, à «&nbsp;Vos réponses&nbsp;».</p>
						<div class="actions colonne">
							<button class="principal" onclick={finir}>Entrer au jardin</button>
							<button class="discret" onclick={reculer}>Retour</button>
						</div>
					{/if}
				</section>
			{/key}
		</div>
	</div>
</div>

<style>
	.ouverture {
		position: fixed;
		inset: 0;
		z-index: 20;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--hs-fond);
	}
	/* on passe l'arche : la feuille avance et s'efface, et ne retient plus aucun toucher */
	.ouverture.passe {
		pointer-events: none;
		transform-origin: 50% 30%;
		animation: passer 360ms var(--hs-courbe) both;
	}
	@keyframes passer {
		to {
			opacity: 0;
			transform: scale(1.08);
		}
	}
	.feuille {
		min-height: 100%;
		box-sizing: border-box;
		max-width: 30rem;
		margin-inline: auto;
		display: flex;
		flex-direction: column;
		gap: var(--hs-e4);
		padding: calc(var(--hs-e4) + env(safe-area-inset-top)) var(--hs-marge-mobile) 0;
	}
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--hs-e3);
		min-height: 1.5rem;
	}
	.nom {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: 1.0625rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--hs-or-texte);
	}
	.compte {
		margin: 0;
		color: var(--hs-encre-douce);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* la hauteur compte aussi : la question et ses réponses restent à l'écran */
	.porte {
		display: grid;
		justify-items: center;
		gap: var(--hs-e2);
		margin-top: var(--hs-e3);
	}
	.porte > :global(.arche-avancement) {
		width: min(50vw, 12.5rem, 25dvh);
	}
	.credit {
		margin: 0;
		max-width: 22rem;
		font-size: 0.75rem;
		line-height: 1.35;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-encre-douce);
	}
	/* l'écran qui part et celui qui vient occupent la même place : rien ne saute */
	.scene {
		flex: 1;
		display: grid;
	}
	.pas {
		grid-area: 1 / 1;
		display: flex;
		flex-direction: column;
		gap: var(--hs-e3);
		min-width: 0;
	}
	h1 {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		font-weight: 500;
		line-height: 1.15;
		letter-spacing: 0;
		text-transform: none;
		text-wrap: balance;
	}
	h1:focus {
		outline: none;
	}
	.chapo {
		margin: 0;
		font-size: var(--hs-t1);
		line-height: 1.4;
	}
	.pas > .aide {
		margin: 0;
		max-width: var(--hs-mesure);
	}
	.iphone {
		margin: 0;
		padding: var(--hs-e3) var(--hs-e4);
		font-size: 1rem;
		line-height: 1.45;
	}
	.choix,
	.gardees {
		display: grid;
		gap: var(--hs-e2);
	}
	/* une réponse : une ligne entière à toucher, 48 px au moins */
	.option {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 48px;
		margin: 0;
		padding: var(--hs-e2) var(--hs-e4);
		border: var(--hs-trait) solid var(--hs-filet);
		cursor: pointer;
		transition:
			border-color var(--hs-duree-vive) var(--hs-courbe),
			background-color var(--hs-duree-vive) var(--hs-courbe);
	}
	.option:hover {
		border-color: var(--hs-or);
	}
	.option.choisi {
		border-color: var(--hs-or);
		background: color-mix(in srgb, var(--hs-or) 12%, var(--hs-fond));
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
	}
	.option:has(:focus-visible) {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 3px;
	}
	.option > span {
		display: block;
		margin: 0;
		font: inherit;
		font-size: 1.125rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		line-height: 1.3;
		color: var(--hs-encre);
	}
	.option small {
		display: block;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	/* le losange du choix : au trait, plein quand il est pris */
	.option input[type='radio'] {
		appearance: none;
		flex: none;
		width: 14px;
		height: 14px;
		margin: 0 3px;
		border: var(--hs-trait-icone) solid var(--hs-encre-douce);
		border-radius: 0;
		transform: rotate(45deg);
		background: transparent;
	}
	.option input[type='radio']:checked {
		border-color: var(--hs-rubrique);
		background: var(--hs-rubrique);
		box-shadow: inset 0 0 0 2.5px var(--hs-fond);
	}
	.option input:focus-visible {
		outline: none;
	}
	.option input[type='checkbox'] {
		flex: none;
	}
	.effet {
		margin: 0;
		font-style: italic;
		line-height: 1.4;
	}
	.source summary {
		min-height: 44px;
		display: flex;
		align-items: center;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
		list-style: none;
	}
	.source summary::-webkit-details-marker {
		display: none;
	}
	.source p {
		margin: 0;
		font-size: 1rem;
		color: var(--hs-encre-douce);
	}
	.recap {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: var(--hs-e3);
	}
	.recap li {
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
		line-height: 1.4;
	}
	.recap strong {
		display: block;
		font-weight: 600;
	}
	/* les gestes restent en bas, sous le pouce, quelle que soit la longueur de l'écran */
	.actions {
		position: sticky;
		bottom: 0;
		z-index: 1;
		margin: auto calc(-1 * var(--hs-marge-mobile)) 0;
		padding: var(--hs-e3) var(--hs-marge-mobile) calc(var(--hs-e4) + env(safe-area-inset-bottom));
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--hs-e2);
		background: var(--hs-fond);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	/* la bienvenue : le geste principal est toujours à l'écran, même sous le conseil de l'iPhone ; les autres suivent */
	.actions.premier {
		margin-top: 0;
		padding-block: var(--hs-e3);
		border-top: 0;
	}
	.actions.premier + .actions {
		margin-top: 0;
		padding-top: 0;
	}
	/* la bienvenue et la fin : les gestes suivent le texte (sur un petit écran, on lit d'abord, on défile ensuite) */
	.actions.colonne {
		position: static;
		flex-direction: column;
		align-items: stretch;
		gap: var(--hs-e3);
		border-top: 0;
	}
	.actions > button:not(.discret):not(.lien) {
		flex: 1;
		min-height: 48px;
	}
	.pas button.lien {
		min-height: 44px;
		padding: 0 var(--hs-e3);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	/* « Mon compte », le même qu'au Profil, sans son titre ni sa marge de page */
	.compte-existant :global(section) {
		margin-top: 0;
	}
	.compte-existant :global(h2) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	@media (prefers-reduced-motion: reduce) {
		.ouverture.passe {
			animation: none;
		}
	}
</style>
