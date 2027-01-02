<script lang="ts">
	/**
	 * Parcours de première ouverture (docs/conception/QUESTIONNAIRE_2027-01.md) : bienvenue, le temps, les prières à cocher
	 * (une page par groupe), « Votre journée », puis l'entrée au jardin. « Me parler de vous » (scapulaires, baptême…) et le
	 * compte se proposent à la fin, sans s'imposer. Il ne s'ouvre de lui-même que sur une app neuve ; « Plus tard » et
	 * « Passer » donnent les quatre prières seules. Chaque geste est gardé aussitôt, par les mêmes chemins qu'au Profil
	 * (choisir.ts, vos-reponses.ts, dates-profil.ts). Chargé à part (import()), seulement quand il s'ouvre.
	 */
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import { tick, untrack } from 'svelte';
	import { dateDuProfil, poserDate, type DateDuProfil } from '../dates-profil.ts';
	import { CHOIX, ECARTES_NEUF, estUnChoix, GROUPES, NIVEAUX, QUATRE, type Choix, type Niveau } from '../choix.ts';
	import { choixVivants } from '../choix-vivants.svelte.ts';
	import { db } from '../db.ts';
	import { enMinutes } from '../durees.ts';
	import { minutesDeLaLigne } from '../programme/bilan.ts';
	import { fichier, type Oeuvre } from '../illustrations.ts';
	import { iphoneSansInstall } from '../iphone.ts';
	import ListeDesChoix from '../ListeDesChoix.svelte';
	import { vivant } from '../live.ts';
	import MonCompte, { type Etape } from '../MonCompte.svelte';
	import { decompte, lignesAuRang } from '../programme/compte.ts';
	import { etatDesLectures } from '../programme/lectures.ts';
	import type { journeeVivante } from '../programme/vivant.svelte.ts';
	import { lireReponses, noterParcours, type ProfilReponses } from '../reponses.ts';
	import { departDesQuatre, poserDepart, seuilHabituel } from '../seuil.ts';
	import { compteDejaServi, etatSync } from '../sync.ts';
	import type { FetePerso } from '../types.ts';
	import { choisirReponse, suiteDesReponses } from '../vos-reponses.ts';
	import ConsigneIphone from '../ConsigneIphone.svelte';
	import { decoupe, perce, type Forme } from './arche.ts';
	import ArcheVivante from './ArcheVivante.svelte';
	import ChampDate from './ChampDate.svelte';
	import { COMMENCE, enCours, FINI, jamaisVu } from './etat.ts';
	import {
		APPARTENANCES,
		changements,
		jourEtMois,
		neuvaineAvant,
		OBJETS,
		porte,
		questionsPosees,
		reponseObjet,
		type Objet,
		type Question
	} from './parcours.ts';

	let {
		date,
		depart,
		profilAuDepart,
		vie,
		oeuvres,
		paraitre,
		entrer,
		plusTard
	}: {
		date: string;
		/** « bienvenue » : app neuve ; « reprise » : on revient au temps et aux prières. */
		depart: 'bienvenue' | 'reprise';
		profilAuDepart: ProfilReponses | undefined;
		/** La journée calculée, celle d'Aujourd'hui. */
		vie: ReturnType<typeof journeeVivante>;
		oeuvres: Oeuvre[];
		/** La liste du jour va se voir derrière l'arche : qu'elle suive déjà le temps choisi. */
		paraitre: () => void;
		/** Fin du parcours : on entre dans la liste du jour. */
		entrer: () => void;
		/** Remis à plus tard : l'app s'ouvre comme chaque jour. */
		plusTard: () => void;
	} = $props();

	/** Première ouverture, même reprise après une interruption : un temps coche moins (choix.ts). Jamais pour qui avait déjà l'app. */
	let neuf = $state(untrack(() => depart === 'bienvenue' || (departDesQuatre() && enCours(profilAuDepart))));
	const choix = choixVivants(
		untrack(() => vie),
		() => neuf
	);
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

	// ---- écrans : l'état est dans l'historique, pour que le retour du téléphone recule d'un écran sans quitter l'app
	type Ecran = 'bienvenue' | 'compte' | 'temps' | 'journee' | 'garder' | `g:${string}` | `q:${string}`;
	const posees = $derived(questionsPosees($profil));
	const ORDRE = $derived<Ecran[]>([
		'bienvenue',
		'compte',
		'temps',
		...GROUPES.map((g) => `g:${g.id}` as Ecran),
		'journee',
		...posees.map((q) => `q:${q.id}` as Ecran),
		'garder'
	]);
	let initial = $state<Ecran>(untrack(() => (depart === 'bienvenue' ? 'bienvenue' : 'temps')));
	/** L'écran gardé pendant la sortie : l'historique se vide, l'image ne bouge plus. */
	let fige = $state<Ecran | null>(null);
	const ecran = $derived<Ecran>(fige ?? (page.state.ouverture?.ecran as Ecran | undefined) ?? initial);
	const question = $derived<Question | undefined>(posees.find((q) => `q:${q.id}` === ecran));
	const groupe = $derived(GROUPES.find((g) => `g:${g.id}` === ecran));
	let sens = $state(1);
	/** Le premier écran est là d'emblée ; les suivants entrent. */
	let bouge = $state(false);
	function aller(e: Ecran) {
		sens = ORDRE.indexOf(e) >= ORDRE.indexOf(ecran) ? 1 : -1;
		bouge = true;
		pushState('', { ...page.state, ouverture: { ecran: e, pas: (page.state.ouverture?.pas ?? 0) + 1 } });
	}
	function reculer() {
		sens = -1;
		bouge = true;
		if (page.state.ouverture) return history.back();
		// repris au temps : rien derrière dans l'historique
		initial = 'bienvenue';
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
	// chaque écran s'annonce par son titre
	let scene = $state<HTMLElement>();
	let premier = true;
	$effect(() => {
		void ecran;
		if (premier) return void (premier = false);
		tick().then(() => scene?.querySelector<HTMLElement>('.pas:not([inert]) h1')?.focus({ preventScroll: true }));
	});

	// ---- l'arche : un seul objet, d'un bout à l'autre ; elle se réduit quand il y a beaucoup à lire ou à cocher
	const iphone = iphoneSansInstall();
	let hauteur = $state(typeof innerHeight === 'number' ? innerHeight : 800);
	const HAUT = 236;
	/** Petit écran (iPhone SE de 2016) : l'arche cède la place au conseil d'installer et aux quatre temps ; même seuil dans le style. */
	const COURT = 619;
	const echelle = $derived.by(() => {
		let [plein, part] =
			ecran === 'bienvenue' ? (iphone ? [1, 0.24] : [1.22, 0.36]) : ecran === 'temps' || ecran === 'journee' ? [0.86, 0.25] : [0.66, 0.2];
		if (hauteur <= COURT && ecran === 'temps') part = 0.2;
		if (hauteur <= COURT && ecran === 'bienvenue' && iphone) part = 0.1;
		return Math.min(plein, (hauteur * part) / HAUT);
	});
	const tete = $derived(Math.round(52 + HAUT * echelle + 28));

	/** La croix se pose à la clef quand tout ce que « Tout » coche est là. */
	const TOTAL = $derived(QUATRE.length + CHOIX.filter((c) => !c.ajoutee).length - (neuf ? Object.keys(ECARTES_NEUF.tout).length : 0));
	const gardees = $derived(ecran === 'bienvenue' || ecran === 'compte' ? 0 : QUATRE.length + choix.pris.size);

	// la prière qu'on vient de cocher montre son œuvre ; l'écran suivant reprend la sienne
	let touchee = $state<{ ecran: Ecran; id: string } | null>(null);
	const aConnu = (id: string) => oeuvres.find((o) => o.id === id) ?? null;
	const oeuvre = $derived(
		aConnu(
			(touchee?.ecran === ecran && touchee.id) ||
				(question?.oeuvre ?? groupe?.oeuvre ?? (ecran === 'temps' ? 'jerome-cima' : 'vierge-memling'))
		)
	);
	// les images de l'écran suivant sont prêtes d'avance : on ne les attend jamais
	$effect(() => {
		const i = ORDRE.indexOf(ecran);
		const suivants = ecran === 'bienvenue' ? ['temps'] : ORDRE.slice(i, i + 2);
		const ids = suivants.flatMap((e) => [
			...(e === 'temps' ? ['jerome-cima', GROUPES[0].oeuvre] : []),
			...GROUPES.filter((g) => `g:${g.id}` === e).flatMap((g) => [
				g.oeuvre,
				...CHOIX.filter((c) => c.groupe === g.id).map((c) => c.oeuvre)
			]),
			...posees.filter((q) => `q:${q.id}` === e).map((q) => q.oeuvre)
		]);
		for (const id of new Set(ids)) {
			const o = id && aConnu(id);
			if (o) new Image().src = fichier(o);
		}
	});

	// ---- le chemin
	/** Une app neuve commence par les quatre seules, tant que le temps n'a pas de réponse (seuil.ts). */
	async function partirDesQuatre() {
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
			await partirDesQuatre();
			await noterParcours({ vu: true, ...(neuf && { etape: COMMENCE }) });
			aller('temps');
		});
	async function remettre() {
		if (ecran === 'bienvenue') await partirDesQuatre();
		await noterParcours({ vu: true, ...(neuf && { etape: COMMENCE }) });
		fige = ecran;
		vider();
		plusTard();
	}
	const versLaJournee = () =>
		unSeul(async () => {
			await noterParcours({ vu: true, etape: FINI });
			aller('journee');
		});
	function continuer() {
		const suite = ORDRE[ORDRE.indexOf(ecran) + 1];
		if (suite === 'journee') return versLaJournee();
		aller(suite);
	}
	/** « Me parler de vous » : question suivante, relue après la réponse (une sous-question peut s'ajouter). */
	const questionSuivante = () =>
		unSeul(async () => {
			const apres = questionsPosees(await lireReponses());
			const suite = apres[apres.findIndex((q) => q.id === question?.id) + 1];
			aller(suite ? `q:${suite.id}` : 'journee');
		});

	// ---- le temps et les prières
	const regler = (n: Niveau) => choix.choisirNiveau(n);
	function cocher(c: Choix, oui: boolean) {
		if (oui && c.oeuvre) touchee = { ecran, id: c.oeuvre };
		choix.cocher(c, oui);
	}
	/** La durée défile : vers le haut quand elle monte. */
	const duree = $derived(choix.journee ? enMinutes(choix.minutes) : '');
	let avant = 0;
	let monte = $state(true);
	$effect.pre(() => {
		const m = choix.minutes;
		if (m !== avant) monte = m > avant;
		avant = m;
	});

	// ---- « Me parler de vous »
	async function choisir(cle: string, v: string) {
		occupe = true;
		await choisirReponse(cle, v).finally(() => (occupe = false));
	}
	/** Ce qui était dit en arrivant : une case touchée par erreur le retrouve. */
	const ditAvant = untrack(() => profilAuDepart)?.reponses ?? {};
	const portes = $derived(new Set([...OBJETS, ...APPARTENANCES].filter((o) => porte(valeur(o.id))).map((o) => o.id)));
	function porter(o: Objet, oui: boolean) {
		if (oui) touchee = { ecran, id: o.oeuvre };
		return choisir(o.id, reponseObjet(o, oui, ditAvant[o.id]?.v ?? ''));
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
	const repondu = $derived.by(() => {
		if (!question) return false;
		if (question.genre === 'objets') return !!question.objets?.some((o) => portes.has(o.id));
		if (question.genre === 'choix') return !!valeur(question.cle!);
		if (question.genre === 'bapteme') return !!bapteme;
		return ['communion', 'communion-solennelle', 'confirmation'].some((c) => dateDe(c));
	});
	const effet = $derived(question?.choix?.find((c) => c.v === valeur(question.cle!))?.effet);

	// ---- « Votre journée » : tirée de la journée calculée
	const jr = $derived(choix.journee);
	const duJour = $derived(lignesAuRang(jr, vie.pratiques, choix.seuil));
	const MOMENTS = [
		['matin', 'Matin'],
		['journee', 'Journée'],
		['soir', 'Soir']
	] as const;
	/** Le même compte que la liste du jour (« 0 / 12 ») : ses lignes, et « Lectures du jour » pour une. */
	const compte = $derived(decompte(duJour, () => 0, jr && etatDesLectures(jr, {}, vie.corps)));
	const dateLongue = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
	const nomsDe = (l: Choix[]) => l.map((c) => c.nom.replace(/^Les? /, (x) => x.toLowerCase())).join(', ');
	const aLeurDate = $derived(CHOIX.filter((c) => c.quand && c.groupe === 'annee' && choix.pris.has(c.id)));
	/** Ce qui se dit dans les quatre prières, sans ligne à soi. */
	const auMilieu = $derived([
		...CHOIX.filter((c) => c.ajoutee && c.horsRang && choix.pris.has(c.id)).map((c) => (c.quand ? `${c.nom} (${c.quand})` : c.nom)),
		...(choix.pris.has('courtes') || choix.pris.has('particulieres') ? ['les petites prières'] : [])
	]);
	const aLire = $derived(CHOIX.filter((c) => c.lecture && choix.pris.has(c.id)));

	/** Ce que les réponses sur soi changent aujourd'hui : la même journée, comparée avec les cases seules. */
	const change = $derived.by(() => {
		if (!jr || !Object.keys(choix.deSoi).length) return [];
		const sans = vie.selon(Object.fromEntries(Object.entries(vie.reponses ?? {}).filter(([k]) => estUnChoix(k))));
		if (!sans) return [];
		const montrees = new Set([...duJour, ...lignesAuRang(sans, vie.pratiques, choix.seuil)].map((l) => l.id));
		return changements(jr, sans, (l) => montrees.has(l.id));
	});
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
		neuf = false;
		await noterParcours({ vu: true });
		aller('temps');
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
		aller('journee');
	});

	// ---- « Entrer au jardin » : on passe l'arche. L'embrasure s'ouvre jusqu'aux bords de l'écran sur la liste du jour, qui
	// est dessous et répond déjà ; l'œuvre vient vers nous et s'efface. Une fois, 850 ms.
	const reduit = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	let vitre = $state<HTMLElement>();
	let feuille = $state<HTMLElement>();
	let peinture = $state<HTMLElement>();
	let passe = $state<{ style: string; src: string } | null>(null);
	async function finir() {
		fige = ecran;
		vider();
		if (reduit || !vitre || !feuille) return entrer();
		paraitre();
		document.documentElement.classList.remove('accueil-ouvert');
		const b = vitre.getBoundingClientRect();
		const { da } = document.documentElement.dataset;
		const forme: Forme = da === 'grecque' ? 'portique' : 'cintre';
		const plein = { l: innerWidth, h: innerHeight };
		const trou = (e: number) => perce(forme, { x: b.left, y: b.top, l: b.width, h: b.height }, plein, e);
		// assez grand pour que les épaules de l'arche sortent de l'écran
		const loin = 2.6 * Math.max(plein.l / b.width, (2 * Math.max(b.bottom, plein.h - b.top)) / b.height);
		passe = {
			src: oeuvre ? fichier(oeuvre) : '',
			style: `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;clip-path:${decoupe(forme)}`
		};
		const temps = { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' } as const;
		const a = feuille.animate([{ clipPath: trou(1) }, { clipPath: trou(loin) }], temps);
		await tick();
		// la peinture remplit l'embrasure d'un bout à l'autre : même agrandissement, même courbe
		peinture?.animate({ transform: ['none', `scale(${loin})`] }, temps);
		peinture?.animate({ opacity: [1, 0.9, 0] }, { duration: 560, easing: 'ease-in', fill: 'both' });
		await a.finished.catch(() => {});
		entrer();
	}

	const partir = (_: Element) => ({
		duration: reduit ? 0 : 160,
		css: (t: number) => `opacity:${t};transform:translateX(${(1 - t) * -18 * sens}px)`
	});
</script>

<svelte:window onpopstate={() => ((sens = -1), (bouge = true))} bind:innerHeight={hauteur} />

{#snippet retour()}
	<button class="dos brut" onclick={reculer} aria-label="Retour">
		<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5" /></svg>
	</button>
{/snippet}
{#snippet combien()}
	<p class="duree" role="status">
		{#key duree}<b class:monte class:descend={!monte}><span>{duree}</span></b>{/key}
		<span class="interface">aujourd’hui</span>
	</p>
{/snippet}

<div class="ouverture" class:passe role="dialog" aria-modal="true" aria-label="Première ouverture" inert={!!passe}>
	<div class="feuille" bind:this={feuille}>
		<div class="colonne" class:fixe={!bouge} bind:this={scene} style="--tete: {tete}px; --sens: {sens}">
			<header>
				<p class="nom">Hortus Sacrum</p>
				{#if groupe || ecran === 'temps'}
					<p class="compte interface">{ORDRE.indexOf(ecran) - 1} sur {GROUPES.length + 1}</p>
				{:else if question}
					<p class="compte interface">{question.numero} sur {posees.at(-1)?.numero}</p>
				{/if}
			</header>
			<div class="porte"><ArcheVivante total={TOTAL} {gardees} {oeuvre} {echelle} bind:vitre /></div>

			{#key ecran}
				<!-- l'écran qui s'en va ne répond plus : ni toucher, ni clavier, ni lecteur d'écran -->
				<section class="pas" out:partir onoutrostart={(e) => ((e.currentTarget as HTMLElement).inert = true)}>
					<p class="credit">
						{#if oeuvre}<em>{oeuvre.titre}</em>, {oeuvre.auteur}, {oeuvre.date}{/if}
					</p>
					{#if ecran === 'bienvenue'}
						<h1 tabindex="-1">Bienvenue dans Hortus Sacrum</h1>
						<p class="chapo">Dites le temps que vous voulez donner à la prière. Votre journée se compose sous vos yeux.</p>
						{#if iphone}
							<p class="epreuve iphone">
								Sur iPhone, ajoutez d’abord l’app à l’écran d’accueil : Safari et l’app installée ne partagent pas vos réponses.
								<ConsigneIphone /> Ouvrez ensuite Hortus Sacrum depuis l’écran d’accueil.
							</p>
						{/if}
						<p class="aide">Tout se change ensuite, dans le Profil. Vos réponses restent sur cet appareil.</p>
					{:else if ecran === 'compte'}
						<h1 tabindex="-1">Retrouver vos données</h1>
						<p class="aide">Si votre compte porte déjà vos réponses, vous entrez aussitôt, sans questions. Sinon, elles commencent ici.</p>
						<div class="compte-existant"><MonCompte bind:etape={etapeCompte} /></div>
					{:else if ecran === 'temps'}
						<h1 tabindex="-1" id="ouverture-question">
							Combien de temps <span class="ensemble">voulez-vous</span> donner à la prière&nbsp;?
						</h1>
						<div class="liste" role="radiogroup" aria-labelledby="ouverture-question">
							{#each NIVEAUX as n, i (n.id)}
								<label class="option rang" class:choisi={choix.niveau === n.id} style="--n: {i + 1}">
									<input type="radio" name="temps" value={n.id} checked={choix.niveau === n.id} onchange={() => regler(n.id)} />
									<span>{n.nom}</span>
									{#if vie.jr}<small>{enMinutes(choix.minutesDuNiveau(n.id))}</small>{/if}
								</label>
							{/each}
						</div>
						<p class="toujours">Toujours là : la prière du matin, l’Angélus, le chapelet et la prière du soir.</p>
						<p class="aide">Les durées sont celles d’aujourd’hui, sans les lectures. Rien n’est obligatoire.</p>
					{:else if groupe}
						<h1 tabindex="-1">{groupe.question}</h1>
						<ListeDesChoix lignes={CHOIX.filter((c) => c.groupe === groupe.id)} pris={choix.pris} dit={choix.dit} {cocher} />
					{:else if question}
						<h1 tabindex="-1" id="ouverture-question">{question.titre}</h1>
						{#if question.genre === 'objets'}
							<p class="aide">{question.aide}</p>
							<ListeDesChoix lignes={question.objets ?? []} pris={portes} cocher={porter}>
								{#snippet suite(o)}
									<div class="precision">
										{#if o.imposition}
											<label class="imposition">
												<input
													type="checkbox"
													checked={valeur(o.id) === 'impose'}
													onchange={(ev) => choisir(o.id, ev.currentTarget.checked ? 'impose' : 'porte')}
												/>
												<span>Un prêtre me l’a imposé</span>
											</label>
										{/if}
										<p class="effet" role="status">
											{o.effet}{#if valeur(o.id) === 'porte'}&nbsp;Demandez l’imposition à un prêtre.{/if}
										</p>
									</div>
								{/snippet}
							</ListeDesChoix>
							<details class="source">
								<summary>Ce que c’est, et d’où cela vient</summary>
								{#each question.objets ?? [] as o (o.id)}<p><strong>{o.nom}.</strong> {o.quoi} <cite>{o.source}</cite></p>{/each}
							</details>
						{:else if question.genre === 'choix'}
							<div class="liste" role="radiogroup" aria-labelledby="ouverture-question">
								{#each question.choix ?? [] as c, i (c.v)}
									<label class="option rang" class:choisi={valeur(question.cle!) === c.v} style="--n: {i + 1}">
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
						{:else}
							<ChampDate nom="Première communion" valeur={dateDe('communion')} changer={(d) => dater('communion', d)} />
							<ChampDate
								nom="Communion solennelle"
								valeur={dateDe('communion-solennelle')}
								changer={(d) => dater('communion-solennelle', d)}
							/>
							<ChampDate nom="Confirmation" valeur={dateDe('confirmation')} changer={(d) => dater('confirmation', d)} />
						{/if}
						{#if question.genre !== 'objets'}<p class="aide">{question.aide}</p>{/if}
						{#if question.source}
							<details class="source">
								<summary>D’où cela vient</summary>
								<p><cite>{question.source}</cite></p>
							</details>
						{/if}
					{:else if ecran === 'journee'}
						<h1 tabindex="-1">Votre journée</h1>
						{#if jr}
							<p class="chapo">
								Aujourd’hui, {dateLongue}&nbsp;: {compte.total} lignes à cocher{#if aLire.length}, avec les lectures{/if}.
							</p>
							{#each MOMENTS as [m, nom], k (m)}
								{@const l = duJour.filter((x) => x.moment === m)}
								{#if l.length}
									<div style="--n: {k + 2}">
										<h2>{nom}</h2>
										<ul class="recap">
											{#each l as x (x.id)}
												<li>{x.titre}<span class="interface">{enMinutes(minutesDeLaLigne(x, vie.corps))}</span></li>
											{/each}
										</ul>
									</div>
								{/if}
							{/each}
							{#if auMilieu.length}<p class="toujours">Au milieu des quatre : {auMilieu.join(', ')}.</p>{/if}
							{#if aLeurDate.length}<p class="toujours">À leur date : {nomsDe(aLeurDate)}.</p>{/if}
							{#if aLire.length}<p class="toujours">À lire : {nomsDe(aLire)}.</p>{/if}
						{/if}
						{#if change.length || anniversaires.length}
							<div style="--n: 6">
								<h2>Pour vous</h2>
								<ul class="soi">
									{#each change as c, i (i)}
										<li>
											<strong>{c.titre}</strong>
											{c.genre === 'retrait' ? 'Ne vous est plus proposé.' : (c.pourquoi ?? '')}
										</li>
									{/each}
									{#each anniversaires as a (a.cle)}
										<li>
											<strong>Le {a.quand}</strong>
											L’anniversaire de {a.nom}, rappelé la veille{#if a.cle === 'bapteme' && neuvaine && valeur('neuvaine-bapteme') !== 'non'}&nbsp;;
												la neuvaine le précède, du {neuvaine.du} au {neuvaine.au}{/if}.
										</li>
									{/each}
								</ul>
							</div>
						{/if}
						<div class="suites">
							<button onclick={() => aller(`q:${posees[0].id}`)}>Me parler de vous (facultatif)</button>
							{#if !connecte}<button class="discret" onclick={() => aller('garder')}>Garder mes choix dans un compte</button>{/if}
						</div>
						<p class="aide">Tout se change dans le Profil, à «&nbsp;Choisir mes prières&nbsp;».</p>
					{:else}
						<h1 tabindex="-1">Garder vos réponses</h1>
						<p class="chapo">Créez un compte pour ne rien perdre, même si vous supprimez l’icône de l’app.</p>
						<p class="aide">
							C’est facultatif. Avec un compte, vos réponses et vos dates sont gardées sur notre serveur, sous votre seul compte ; elles n’y
							sont pas chiffrées de bout en bout.
						</p>
						<div class="compte-existant"><MonCompte bind:etape={etapeGarder} /></div>
					{/if}
				</section>
			{/key}

			<!-- les gestes restent en bas, sous le pouce, d'un écran à l'autre -->
			<div class="bas" class:seuilbas={ecran === 'bienvenue'}>
				{#if ecran === 'bienvenue'}
					<button class="principal" disabled={occupe} onclick={commencer}>{iphone ? 'Continuer quand même' : 'Commencer'}</button>
					<button class="brut lien" onclick={() => aller('compte')}>J’ai déjà un compte</button>
					<button class="brut lien" onclick={remettre}>Plus tard</button>
				{:else if ecran === 'compte'}
					{@render retour()}
					{#if connecte && $etatSync.genre !== 'a_jour' && $etatSync.genre !== 'en_cours'}
						<button onclick={apresConnexion}>Continuer</button>
					{/if}
				{:else if ecran === 'temps'}
					{@render retour()}
					{#if choix.niveau}
						<button disabled={occupe} onclick={versLaJournee}>Garder ainsi</button>
						<button class="principal" disabled={occupe} onclick={continuer}>Mes prières</button>
					{:else}
						<button disabled={occupe} onclick={versLaJournee}>Passer</button>
					{/if}
				{:else if groupe}
					{@render retour()}
					{@render combien()}
					<button class="principal" disabled={occupe} onclick={continuer}>Continuer</button>
				{:else if question}
					{@render retour()}
					<button class="brut lien" onclick={() => aller('journee')}>Terminer</button>
					<button class:principal={repondu} disabled={occupe} onclick={questionSuivante}>{repondu ? 'Continuer' : 'Passer'}</button>
				{:else if ecran === 'journee'}
					{@render retour()}
					{@render combien()}
					<button class="principal" onclick={finir}>Entrer au jardin</button>
				{:else}
					{@render retour()}
				{/if}
			</div>
		</div>
	</div>
	{#if passe?.src}<img class="seuil" bind:this={peinture} src={passe.src} alt="" style={passe.style} />{/if}
</div>

<style>
	.ouverture {
		position: fixed;
		inset: 0;
		z-index: 20;
		overflow: hidden;
	}
	/* on passe l'arche : plus rien ne retient le toucher */
	.ouverture.passe {
		pointer-events: none;
	}
	.feuille {
		height: 100%;
		background: var(--hs-fond);
	}
	.passe .feuille {
		will-change: clip-path;
	}
	.passe .pas,
	.passe .bas,
	.passe header {
		animation: none;
		opacity: 0;
		transition: opacity 200ms;
	}
	.seuil {
		position: absolute;
		object-fit: cover;
		will-change: transform, opacity;
	}
	.colonne {
		--sur: env(safe-area-inset-top, 0px);
		position: relative;
		height: 100%;
		max-width: 30rem;
		margin-inline: auto;
	}
	header {
		position: absolute;
		z-index: 3;
		inset: calc(14px + var(--sur)) var(--hs-marge-mobile) auto;
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--hs-e3);
		pointer-events: none;
	}
	.nom {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: 1rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--hs-or-texte);
	}
	.compte {
		margin: 0;
		color: var(--hs-encre-douce);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* l'arche ne défile pas ; ce qu'on lit passe derrière elle, sous un voile du fond */
	.porte {
		position: absolute;
		z-index: 2;
		inset: calc(52px + var(--sur)) 0 auto;
		pointer-events: none;
	}
	.colonne::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0 0 auto;
		height: calc(var(--tete) - 22px + var(--sur));
		background: linear-gradient(var(--hs-fond) calc(100% - 14px), transparent);
		pointer-events: none;
	}
	.pas {
		position: absolute;
		inset: 0;
		box-sizing: border-box;
		padding: calc(var(--tete) + var(--sur)) var(--hs-marge-mobile) calc(96px + env(safe-area-inset-bottom, 0px));
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
		display: flex;
		flex-direction: column;
		gap: var(--hs-e3);
	}
	.pas::-webkit-scrollbar {
		display: none;
	}
	.pas > :global(*) {
		flex: none;
	}
	/* chaque écran se pose ligne à ligne, du côté où l'on va */
	.pas > :global(*),
	.rang,
	.pas :global(.liste-choix > *) {
		animation: venir 440ms var(--hs-courbe) both;
		animation-delay: calc(var(--n, 0) * 38ms + 120ms);
	}
	.fixe .pas > :global(*),
	.fixe .rang {
		animation: none;
	}
	@keyframes venir {
		from {
			opacity: 0;
			transform: translateX(calc(var(--sens) * 26px));
		}
	}
	.credit {
		margin: 0;
		min-height: 1.3em;
		font-size: 0.78125rem;
		line-height: 1.3;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-encre-douce);
	}
	h1 {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: 0;
		text-transform: none;
		text-align: start;
		text-wrap: balance;
	}
	.ensemble {
		white-space: nowrap;
	}
	h1:focus {
		outline: none;
	}
	h2 {
		margin: var(--hs-e2) 0 4px;
		font-family: var(--hs-lecture, inherit);
		font-size: var(--hs-t1);
		font-weight: 400;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.06em;
		text-align: start;
		color: var(--hs-rubrique);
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
	.liste {
		display: grid;
		gap: var(--hs-e2);
	}
	/* une réponse : une ligne entière à toucher */
	.option {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 56px;
		margin: 0;
		padding: 7px 14px;
		border: var(--hs-trait) solid var(--hs-filet);
		cursor: pointer;
		transition:
			border-color var(--hs-duree-vive) var(--hs-courbe),
			background-color var(--hs-duree-vive) var(--hs-courbe);
		-webkit-tap-highlight-color: transparent;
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
		outline-offset: 2px;
	}
	.option > span {
		flex: 1;
		margin: 0;
		font: inherit;
		font-size: 1.125rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		line-height: 1.25;
		color: var(--hs-encre);
	}
	.option small {
		flex: none;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		font-variant-caps: normal;
		letter-spacing: var(--hs-chasse-interface);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--hs-encre-douce);
	}
	/* le losange du choix : au trait, plein quand il est pris */
	.option input[type='radio'] {
		appearance: none;
		flex: none;
		width: 14px;
		height: 14px;
		margin: 0 4px;
		border: var(--hs-trait-icone) solid var(--hs-encre-douce);
		border-radius: 0;
		transform: rotate(45deg);
		background: transparent;
		transition:
			background-color var(--hs-duree-vive) var(--hs-courbe),
			border-color var(--hs-duree-vive) var(--hs-courbe);
	}
	.option input[type='radio']:checked {
		border-color: var(--hs-rubrique);
		background: var(--hs-rubrique);
		box-shadow: inset 0 0 0 2.5px var(--hs-fond);
	}
	.option input:focus-visible {
		outline: none;
	}
	.toujours {
		margin: 0;
		padding-top: var(--hs-e3);
		border-top: var(--hs-trait) solid var(--hs-filet);
		font-size: 1.0625rem;
		line-height: 1.35;
	}
	.effet {
		margin: 0;
		font-style: italic;
		line-height: 1.4;
	}
	.precision {
		display: grid;
		gap: 4px;
		margin: 0 0 var(--hs-e2) 14px;
		padding-inline-start: var(--hs-e3);
		border-inline-start: var(--hs-trait) solid var(--hs-or);
	}
	.imposition {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 44px;
		margin: 0;
		cursor: pointer;
	}
	.imposition span {
		margin: 0;
		font: inherit;
		font-size: 1.0625rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		color: var(--hs-encre);
	}
	.imposition input {
		flex: none;
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--hs-vert);
	}
	.source p + p {
		margin-top: var(--hs-e2);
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
	.recap,
	.soi {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.recap li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--hs-e3);
		padding: 7px 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
		font-size: 1.125rem;
		line-height: 1.25;
	}
	.recap span {
		flex: none;
		color: var(--hs-encre-douce);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.soi li {
		padding: 7px 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
		line-height: 1.4;
	}
	.soi strong {
		display: block;
		font-weight: 600;
	}
	.suites {
		display: grid;
		gap: var(--hs-e2);
		margin-top: var(--hs-e2);
	}
	.bas {
		position: absolute;
		z-index: 4;
		inset: auto 0 0;
		box-sizing: border-box;
		min-height: 74px;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px var(--hs-e4) calc(12px + env(safe-area-inset-bottom, 0px));
		background: var(--hs-fond);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	/* l'entrée : un geste, et deux autres dessous, tous sous le pouce même sur un petit écran */
	.seuilbas {
		flex-wrap: wrap;
		justify-content: space-between;
		row-gap: 2px;
		padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
	}
	.bas.seuilbas > .principal {
		flex: 0 0 100%;
	}
	.seuilbas .lien {
		min-height: 44px;
	}
	.pas:has(+ .seuilbas) {
		padding-bottom: calc(132px + env(safe-area-inset-bottom, 0px));
	}
	.bas > button:not(.brut) {
		flex: 1;
		min-height: 48px;
		padding-inline: var(--hs-e2);
	}
	.dos {
		flex: none;
		width: 44px;
		height: 48px;
		display: grid;
		place-items: center;
		color: var(--hs-encre-douce);
		cursor: pointer;
	}
	.dos svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.lien {
		flex: none;
		min-height: 48px;
		padding: 0 var(--hs-e2);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.dos:focus-visible,
	.lien:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	.duree {
		flex: none;
		width: 92px;
		margin: 0;
		line-height: 1.1;
	}
	.duree b {
		display: block;
		height: 24px;
		overflow: hidden;
		font-weight: 500;
		font-size: 1.3125rem;
		line-height: 24px;
		white-space: nowrap;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.duree b span {
		display: block;
	}
	.duree .interface {
		color: var(--hs-encre-douce);
	}
	.monte span {
		animation: monter var(--hs-duree) var(--hs-courbe);
	}
	.descend span {
		animation: descendre var(--hs-duree) var(--hs-courbe);
	}
	@keyframes monter {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes descendre {
		from {
			transform: translateY(-100%);
		}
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
	@media (max-height: 619px) {
		.credit {
			display: none;
		}
		.option {
			min-height: 48px;
			padding-block: 3px;
		}
		.iphone {
			padding: 6px var(--hs-e3);
			font-size: 0.9375rem;
			line-height: 1.34;
		}
		/* le conseil d'installer passe devant : il se lit avant de toucher « Continuer quand même » */
		.pas:has(> .iphone) > .chapo {
			order: 1;
		}
		.pas:has(> .iphone) > .aide {
			order: 2;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pas > :global(*),
		.rang,
		.pas :global(.liste-choix > *),
		.duree b span {
			animation: none;
		}
	}
</style>
