<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { dateDeLaPage, jourCourant, jourTenu } from '#lib/jour.svelte.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { afterNavigate, goto, pushState } from '$app/navigation';
	import { page } from '$app/state';
	import Partition from '#lib/Partition.svelte';
	import { introitVersCorps, iso, rangLisible, solennite, teinte } from '#lib/calendrier.ts';
	import { planEcarte } from '#lib/choix.ts';
	import { db } from '#lib/db.ts';
	import { appNeuve } from '#lib/sync.ts';
	import { seuilDu, seuilHabituel, seuilSansChoixDuJour } from '#lib/seuil.ts';
	import { NOM_DE_LA_TREVE, treveDu } from '#lib/treve.ts';
	import { aReprendre, jamaisVu } from '#lib/ouverture/etat.ts';
	import { lireReponses, type ProfilReponses } from '#lib/reponses.ts';
	import { leverLAttente } from '#lib/attente.ts';
	import SansCalendrier from '#lib/SansCalendrier.svelte';
	import { deploie } from '#lib/deploiement.ts';
	import Arche from '#lib/design/Arche.svelte';
	import Case from '#lib/design/Case.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { invocation, nomLatin, TOUS_LES_SAINTS } from '#lib/invocations.ts';
	import { invocationLatine } from '#lib/invocations-latines.ts';
	import { JACULATOIRES } from '#lib/liste.ts';
	import { indexDesValeurs } from '#lib/dimensions.ts';
	import { quantieme } from '#lib/dates-profil.ts';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { depliees } from '#lib/langues.ts';
	import { rendre } from '#lib/markup.ts';
	import { eloges, rendreEloge } from '#lib/martyrologe.ts';
	import NoteLibre from '#lib/NoteLibre.svelte';
	import { occurrenceDu } from '#lib/pratiques.ts';
	import type { Coche, Fait, FetePerso, NoteJour, Rang } from '#lib/types.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import {
		cadrage,
		derriere,
		chargerIllustrations,
		fichier,
		illustrationDeLEcran,
		oeuvreDeLaCarte,
		RETABLES,
		selonDirection,
		type DonneesIllustrations
	} from '#lib/illustrations.ts';
	import NoteDuReport from '#lib/NoteDuReport.svelte';
	import NoteDeFrance from '#lib/NoteDeFrance.svelte';
	import { sansDoublon } from '#lib/propre-de-france.ts';
	import SaintDuJour from '#lib/SaintDuJour.svelte';
	import { actif, avancement, type CombatExamen } from '#lib/examen/carnet.ts';
	import { chargerExamens } from '#lib/examen/donnees.ts';
	import { gracesIlYAUnAn } from '#lib/graces.ts';
	import { actionsDeGraces, memoireDuDefunt, nomDuDefunt, prieresPour } from '#lib/anniversaires.ts';
	import Accueil from '#lib/design/Accueil.svelte';
	import CarteCouronne from '#lib/design/CarteCouronne.svelte';
	import CarteResume from '#lib/design/CarteResume.svelte';
	import CarteCommunion from '#lib/design/CarteCommunion.svelte';
	import { cartesDuJour, type GenreDeCarte } from '#lib/communion.ts';
	import { annonceDuJour, recevoir, type Annonce } from '#lib/couronnes.ts';
	import { estSamedi, rappelDuSamedi } from '#lib/messe.ts';
	import { enMinutes } from '#lib/durees.ts';
	import { chargerIndulgences, enClair, enJours, type Indulgences } from '#lib/indulgences.ts';
	import {
		indulgencesDuJour,
		jaculatoireAOuvrir,
		jaculatoiresPermises,
		minutesDeLaLigne,
		minutesDUneRecitation,
		recitations,
		texteDeLaJournee
	} from '#lib/programme/bilan.ts';
	import { avancee } from '#lib/avancee.svelte.ts';
	import { empreinte } from '#lib/programme/avancee.ts';
	import { compterLesCoches, decompte, lignesAuRang, recitationsFaites } from '#lib/programme/compte.ts';
	import { etatDesLectures } from '#lib/programme/lectures.ts';
	import { cocher, direJaculatoire } from '#lib/programme/suivi.ts';
	import { journeeVivante } from '#lib/programme/vivant.svelte.ts';
	import { AUJOURDHUI, DIMENSIONS, type Ligne, type Moment } from '#lib/programme/types.ts';
	import TitreLie from '#lib/design/TitreLie.svelte';

	/**
	 * Aujourd'hui (SPEC § 11) : la journée calculée par le programme unique. Une page par pratique, une seule fois par
	 * jour ; ce qui se lit est résumé en une ligne ; jauges et bilan derrière un bouton ; une jaculatoire à chaque ouverture.
	 */
	const laDate = dateDeLaPage();
	// une carte ouverte ou une note en cours d'écriture gardent leur jour à minuit ; la liste, elle, passe au lendemain
	const tenu = jourTenu();
	let occupe = $state(false);
	const date = $derived(page.url.searchParams.has('date') || !occupe ? laDate.date : tenu.date);
	function garderLeJour() {
		tenu.commencer();
		occupe = true;
	}
	const vie = journeeVivante(() => date);
	const jour = $derived(vie.jour);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const oeuvre = $derived(illustrations && jour ? illustrationDeLEcran(illustrations, 'jour', jour) : null);
	const oeuvreAccueil = $derived(illustrations && jour ? illustrationDeLEcran(illustrations, 'accueil', jour) : null);
	const jr = $derived(vie.jr);
	// l'attente d'app.html reste jusqu'au premier écran : le parcours, l'accueil ou la liste
	$effect(() => {
		if (accueilPret && (parcours || jour || vie.sansJour)) leverLAttente();
	});

	const d = $derived(new Date(date + 'T12:00:00'));
	const dateLongue = $derived(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
	/** Ce que le jour porte d'ornement : la mesure unique de calendrier.ts. */
	const degre = $derived(jour ? solennite(jour) : 'ordinaire');
	const fete = $derived(degre === 'premiere' || degre === 'deuxieme');
	const NOM_DE_LA_CARTE: Record<GenreDeCarte, string> = { communion: 'Communion', spirituelle: 'Communion spirituelle' };
	const offertes = $derived(jour ? cartesDuJour(jour) : null);
	const MOMENTS: [Moment, string][] = [
		['matin', 'Matin'],
		['journee', 'Au fil du jour'],
		['soir', 'Soir']
	];

	// coches et faits du jour
	const cochesDuJour = vivantSelon(() => {
		const k = date;
		return () => db.coches.where('date').equals(k).toArray();
	}, [] as Coche[]);
	const faitsDuJour = vivantSelon(() => {
		const k = date;
		return () => db.faits.where('date').equals(k).toArray();
	}, [] as Fait[]);
	const coches = $derived(compterLesCoches(cochesDuJour.v));
	const idsPratiques = $derived(new Set(vie.pratiques.map((p) => p.id)));
	/** Récitations faites d'une ligne (une pratique du plan se suit dans `faits`). */
	const idsFaits = $derived(new Set(faitsDuJour.v.map((f) => f.pratiqueId)));
	const faites = (l: Ligne) => recitationsFaites(l, idsPratiques, idsFaits, coches);
	const finie = (l: Ligne) => faites(l) >= recitations(l);

	// jour chargé : seules les pratiques du rang choisi et au-dessus (réglage gardé pour ce jour, sur cet appareil)
	// le choix du jour, sinon le choix habituel (« Vos réponses »), sinon tout
	// relu quand les réponses changent : un temps choisi sur un autre appareil arrive avec elles
	let seuil = $derived<Rang>((void vie.reponses, seuilDu(date)));
	/** Malade ou en voyage ce jour-là : l'essentiel suffit. */
	const treve = $derived(seuil === 'praecipua' ? treveDu(date) : undefined);
	/** Récollection du mois, les jours choisis ; jamais un jour de trêve, quel que soit le temps affiché. */
	const proposees = $derived(treveDu(date) ? [] : (jr?.proposees.filter((l) => l.dans === AUJOURDHUI) ?? []));
	// retour d'une pratique marquée « faite » (/?#ligne-<id>) : la liste se calcule après coup, on y va une fois rendue
	// (de même au retour d'une prière quittée sans la cocher : on retrouve sa ligne)
	let ancreFaite = '';
	let revenuDe = $state('');
	let vientDeFaire = false;
	afterNavigate((n) => {
		if (n.from?.route.id === '/pratique/[id]' && n.from.params?.id) revenuDe = `#ligne-${n.from.params.id}`;
		// « Fait » ramène par goto(), les autres retours par un lien ou l'historique
		vientDeFaire = n.type === 'goto';
	});
	$effect(() => {
		// la prière quittée passe avant l'adresse, qui peut garder la ligne de la précédente « Fait »
		const h = revenuDe || decodeURIComponent(page.url.hash);
		if (!jr || !h.startsWith('#ligne-') || ancreFaite === h) return;
		const el = document.getElementById(h.slice(1));
		if (!el) return;
		ancreFaite = h;
		// « Fait » vient d'être touché dans la prière : son moment est peut-être achevé
		if (vientDeFaire) momentTouche = jr.lignes.find((l) => h === `#ligne-${l.id}`)?.moment ?? null;
		const dUnCoup = deploie() || matchMedia('(prefers-reduced-motion: reduce)').matches;
		el.scrollIntoView({ block: 'center', behavior: dUnCoup ? 'auto' : 'smooth' });
	});
	function regler(r: Rang) {
		seuil = r;
		try {
			localStorage.setItem(`seuil:${date}`, r);
		} catch {
			/* stockage indisponible */
		}
	}
	const SEUILS: [Rang, string, string][] = [
		['supererogatoria', 'Omnia', 'tout'],
		['pia', 'Sine supererogatoriis', 'sans les optionnelles'],
		['praecipua', 'Præcipua tantum', 'les principales']
	];
	const lignes = $derived(lignesAuRang(jr, vie.pratiques, seuil));
	/** Lignes que le choix du jour laisse de côté. */
	const laissees = $derived((jr?.lignes.length ?? 0) - lignes.length);

	// lectures du jour : une ligne qui les résume (n/N), cochées une à une
	const etatLectures = $derived(jr ? etatDesLectures(jr, coches, vie.corps) : null);
	const lectures = $derived(etatLectures?.lectures ?? []);
	const lues = $derived(etatLectures?.lues ?? 0);
	async function lire(id: string) {
		momentTouche = 'journee';
		if (coches[id]) await db.coches.where('[date+elementId]').equals([date, id]).delete();
		else await db.coches.add({ date, elementId: id, rang: 0, horodatage: new Date().toISOString() });
	}

	// avancement : chaque ligne compte pour une, et « Lectures du jour » pour une
	const avance = $derived(decompte(lignes, faites, etatLectures));
	const total = $derived(avance.total);
	/** Moment où l'on vient de cocher : s'il s'achève, l'or court le long de son filet, une fois ; jamais à la simple ouverture. */
	let momentTouche = $state<Moment | null>(null);
	function cocherIci(l: Ligne, fait: number) {
		momentTouche = l.moment;
		return cocher(l, date, fait, idsPratiques);
	}
	const faits = $derived(avance.faits);
	// les perles de la barre du bas suivent ce compte (lib/avancee.svelte.ts)
	$effect(() => {
		if (estAujourdhui && jr && jour) avancee.poser(date, empreinte(cochesDuJour.v, faitsDuJour.v), avance);
	});

	// durées d'après les pages composées
	const minutes = $derived.by(() => {
		let tout = 0,
			fait = 0;
		for (const l of lignes) {
			const m = minutesDeLaLigne(l, vie.corps);
			tout += m;
			fait += (m * Math.min(faites(l), recitations(l))) / recitations(l);
		}
		return { tout, fait };
	});

	// indulgences : seulement les fiches de l'Enchiridion de 1952 (traduction approuvée)
	let ind = $state<Indulgences | null>(null);
	chargerIndulgences().then((x) => (ind = x));
	const jaculatoiresDites = $derived(
		new Map(
			Object.entries(coches)
				.filter(([k]) => k.startsWith('jac:'))
				.map(([k, n]) => [k.slice(4), n])
		)
	);
	const indulgences = $derived(ind && jr ? indulgencesDuJour({ ...jr, lignes }, faites, jaculatoiresDites, ind, jour?.tempora) : null);

	// jaculatoire d'ouverture : une autre à chaque ouverture, jamais une de celles que disent déjà les pages du jour
	let jaculatoire = $state<string | undefined>();
	let ditePourCetteOuverture = $state(false);
	$effect(() => {
		if (jaculatoire || !jr || !ind) return;
		let derniere: string | undefined;
		try {
			derniere = localStorage.getItem('jaculatoire-derniere') ?? undefined;
		} catch {
			/* stockage indisponible */
		}
		const permises = jaculatoiresPermises(JACULATOIRES, ind, (id) => vie.textes.has(id));
		jaculatoire = jaculatoireAOuvrir(permises, vie.corps, texteDeLaJournee([...jr.lignes, ...jr.lectures], vie.corps), derniere);
		try {
			if (jaculatoire) localStorage.setItem('jaculatoire-derniere', jaculatoire);
		} catch {
			/* stockage indisponible */
		}
	});
	// l'app restée ouverte jusqu'au lendemain : une autre jaculatoire, à dire de nouveau
	$effect(() => {
		void jourCourant.date;
		jaculatoire = undefined;
		ditePourCetteOuverture = false;
	});
	async function dire() {
		if (!jaculatoire || ditePourCetteOuverture) return;
		ditePourCetteOuverture = true;
		await direJaculatoire(jaculatoire, date);
	}
	const valeurJaculatoire = $derived(jaculatoire && ind?.fiches[jaculatoire]?.partielles.map((p) => p.texte).join(' ; '));

	// lot « Dimensions » : le contexte du jour et ce que couvrent ses prières, calculés par journee() ; ils décrivent la
	// journée, ils ne la changent pas
	const libelle = (d: string, v: string) =>
		vie.vocabulaire?.dimensions[d as keyof NonNullable<typeof vie.vocabulaire>['dimensions']]?.valeurs[v] ?? v;
	const de = (nom: string, tete: string) => `${tete} ${/^[aeiouyhàâéèêîôû]/i.test(nom) ? 'd’' : 'de '}${nom}`;
	const ligneDeContexte = $derived(
		jr
			? [...jr.contexte.objets.map((o) => libelle('objet', o)), ...jr.contexte.fins.map((f) => de(libelle('fin', f), 'temps'))].join(' · ')
			: ''
	);
	const sourcesDuContexte = $derived(jr ? jr.contexte.sources.map((s) => `${libelle(s.dimension, s.valeur)} ← ${s.de}`).join(' ; ') : '');
	// l'index classe toute la bibliothèque (plusieurs centaines de textes) : calculé seulement quand le volet est ouvert,
	// jamais à l'affichage de la liste
	let voletOuvert = $state(false);
	let introitOuvert = $state(false); // la partition n'est lue qu'une fois l'Introït déplié
	const index = $derived(voletOuvert ? indexDesValeurs(vie.textes.values(), vie.classements) : null);
	/** Une prière de la bibliothèque, la plus courte, qui porte la valeur et n'est pas déjà dite ce jour-là. */
	const propositionPour = (d: string, v: string) => index?.get(`${d}:${v}`)?.find((t) => !jr?.textes.has(t.id));
	// promesses attachées aux pratiques du jour
	const promesses = $derived(
		vie.pratiques
			.filter((p) => p.active && !p.supprimeLe && p.promesses?.trim() && !planEcarte(p.id, vie.reponses))
			.map((p) => ({ p, o: occurrenceDu(p, date) }))
			.filter((x) => x.o)
	);

	/** Sous-titre d'une ligne : la prière du jour quand elle change (chapelet, couronne), et les pratiques du plan. */
	function sousTitre(l: Ligne): string {
		const premier = l.sections.find((s) => s.genre === 'texte' && s.texte && s.origine === l.id);
		const variante = l.sousTitre || (premier?.variante && premier.texte ? (vie.textes.get(premier.texte)?.titre ?? '') : '');
		return [variante, ...l.annotations.map((a) => a.texte)].filter(Boolean).join(' · ');
	}
	const ROMAINS = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'];

	// fêtes et anniversaires personnels du jour
	const fetes = vivantSelon(() => {
		const md = [d.getMonth() + 1, d.getDate()];
		return () => db.fetes.where('[mois+jour]').equals(md).toArray();
	}, [] as FetePerso[]);
	const graceDUnAn = $derived(gracesIlYAUnAn(date).length > 0);
	const fetesDuJour = $derived(
		sansDoublon(
			fetes.v.filter((f) => !f.supprimeLe && (f.profil !== 'defunt' || memoireDuDefunt(f, d.getFullYear()))),
			jour
		)
	);
	const elogesDuJour = $derived(eloges(jour?.martyrologe ?? []));

	// note du jour : dépliée quand elle est écrite
	const note = vivantSelon(
		() => {
			const k = `note:${date}`;
			return () => db.notes.get(k);
		},
		undefined as NoteJour | undefined
	);
	const decaler = (n: number) => {
		const x = new Date(d);
		x.setDate(x.getDate() + n);
		return iso(x);
	};
	const suffixe = $derived(laDate.suffixe);
	// facultatif (messe.ts) : rien tant qu'on ne l'a pas demandé au bas de la page de la messe
	const messeDemain = $derived(estSamedi(date) && rappelDuSamedi());
	const estAujourdhui = $derived(date === jourCourant.date);

	// accès direct à l'examen particulier : l'examen en cours, ou l'invitation à en choisir un
	const combatsExamen = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	let titresExamens = $state.raw(new Map<string, string>());
	$effect(() => {
		chargerExamens().then((x) => (titresExamens = new Map((x?.examens ?? []).map((e) => [e.id, e.titre]))));
	});
	const examenEnCours = $derived.by(() => {
		const c = actif(combatsExamen.v);
		if (!c) return undefined;
		const ou = avancement(c, jourCourant.date);
		const titre = titresExamens.get(c.examenId) ?? 'en cours';
		return ou ? `${titre} (${ou.atteint ? 'durée atteinte' : `semaine ${ou.semaine} sur ${ou.sur}`})` : titre;
	});

	// écran d'accueil : une fois par ouverture de l'app (mémorisé pour la session de l'onglet)
	let accueil = $state(false);
	$effect(() => {
		try {
			accueil = !sessionStorage.getItem('accueil-vu');
		} catch {
			accueil = false;
		}
	});
	function entrer() {
		accueil = false;
		try {
			sessionStorage.setItem('accueil-vu', '1');
		} catch {
			/* stockage indisponible */
		}
	}
	// app neuve ou réinstallée, sans compte : « Retrouver mes données »
	let neuve = $state(false);
	// parcours de première ouverture (docs/conception/PREMIERE_OUVERTURE.md, lot 4) : il s'ouvre de lui-même sur une app
	// neuve où rien n'a été dit ni remis à plus tard ; `appNeuve()` n'est lue qu'ici, la première date saisie la rendrait fausse
	let Ouverture = $state.raw<typeof import('#lib/ouverture/Ouverture.svelte').default | null>(null);
	let parcours = $state<{ depart: 'bienvenue' | 'reprise'; profil: ProfilReponses | undefined } | null>(null);
	let accueilPret = $state(false);
	const chargerLeParcours = async () => (Ouverture ??= (await import('#lib/ouverture/Ouverture.svelte')).default);
	Promise.all([appNeuve(), lireReponses()])
		.then(async ([oui, p]) => {
			neuve = oui;
			if (!oui || !jamaisVu(p) || seuilHabituel() !== null) return;
			await chargerLeParcours();
			parcours = { depart: 'bienvenue', profil: p };
		})
		.catch((e) => console.error(e))
		.finally(() => (accueilPret = true));
	function fermerLeParcours() {
		parcours = null;
		// la liste suit aussitôt le temps choisi dans le parcours
		seuil = seuilDu(date);
	}
	// ensuite, rien ne se rouvre seul : l'accueil propose, en petit, de reprendre ses questions ou d'aller à « Vos réponses »
	const reponsesDuProfil = vivantSelon(() => lireReponses, undefined as ProfilReponses | undefined);
	let inviteFermee = $state(true);
	$effect(() => {
		try {
			inviteFermee = localStorage.getItem('invite-reponses') === '1';
		} catch {
			inviteFermee = true;
		}
	});
	function fermerLInvite() {
		inviteFermee = true;
		try {
			localStorage.setItem('invite-reponses', '1');
		} catch {
			/* stockage indisponible */
		}
	}
	const invite = $derived.by(() => {
		const p = reponsesDuProfil.v;
		if (inviteFermee || !accueilPret) return undefined;
		if (aReprendre(p))
			return {
				texte: 'Choisir mes prières',
				ouvrir: async () => {
					await chargerLeParcours();
					parcours = { depart: 'reprise', profil: p };
				},
				fermer: fermerLInvite
			};
		if (p || neuve) return undefined;
		return {
			texte: 'Dites-nous ce que vous portez',
			ouvrir: () => {
				fermerLInvite();
				entrer();
				goto('/profil/moi/reponses');
			},
			fermer: fermerLInvite
		};
	});
	function retrouver() {
		entrer();
		goto('/profil/application/compte?compte=connexion');
	}
	// cartes de communion : les intentions du jour affiché, plein écran
	// (l'état est dans l'historique : le bouton retour du téléphone ferme la carte, et ne quitte pas l'app)
	const carte = $derived(page.state.carte ?? null);
	$effect(() => {
		if (carte) return (garderLeJour(), () => (occupe = false));
	});
	function ouvrirCarte(g: GenreDeCarte) {
		pushState('', { carte: g });
	}
	// couronnes : une quête achevée s'annonce une fois, par une carte, une au plus par jour (recalculée quand on coche)
	let nouvelle = $state<Annonce | null>(null);
	let tour = 0;
	async function annoncer() {
		const moi = ++tour;
		const a = await annonceDuJour(date);
		// une demande plus récente est partie : elle seule répond, une carte déjà reçue ne revient pas
		if (moi === tour) nouvelle = a;
	}
	const listeAffichee = $derived(!!jr);
	$effect(() => {
		void cochesDuJour.v.length;
		void faitsDuJour.v.length;
		void date;
		// l'historique se lit après l'affichage de la liste, sans la retarder
		if (!estAujourdhui || !listeAffichee) return;
		const attente = setTimeout(() => annoncer().catch((e) => console.error(e)), 50);
		return () => clearTimeout(attente);
	});
	// la barre d'onglets se retire derrière la carte, comme pour l'écran d'accueil
	$effect(() => {
		const ouvert = !!nouvelle && estAujourdhui && !accueil;
		document.documentElement.classList.toggle('accueil-ouvert', ouvert);
		return () => document.documentElement.classList.remove('accueil-ouvert');
	});
	async function rendreGrace() {
		if (nouvelle) await recevoir(nouvelle, date);
		await annoncer();
	}
</script>

<svelte:head><title>Aujourd’hui — Hortus Sacrum</title></svelte:head>

{#if accueil && estAujourdhui && parcours && Ouverture}
	<Ouverture
		{date}
		depart={parcours.depart}
		profilAuDepart={parcours.profil}
		{vie}
		oeuvres={illustrationsLivrees?.oeuvres ?? []}
		paraitre={() => (seuil = seuilDu(date))}
		entrer={() => (fermerLeParcours(), entrer())}
		plusTard={fermerLeParcours}
	/>
{:else if jour && accueil && estAujourdhui && accueilPret}
	<Accueil
		{date}
		fete={jour.office}
		couleur={jour.couleur === 'blanc' ? 'var(--hs-lit-or)' : teinte(jour)}
		deuil={jour.couleur === 'noir'}
		introit={jour.introit_incipit ?? ''}
		introitFr={jour.introit?.fr?.[0] ?? ''}
		invocation={jour.martyrologe.map((m) => invocation(m.texte)?.texte).find(Boolean) ?? ''}
		avancement={total ? faits / total : 0}
		oeuvre={oeuvreAccueil}
		{entrer}
		retrouver={neuve ? retrouver : undefined}
		{invite}
	/>
{:else if nouvelle && estAujourdhui}
	<div
		class="voile-couronne"
		role="dialog"
		aria-modal="true"
		aria-label={'une' in nouvelle ? `Couronne achevée : ${nouvelle.une.titre}` : 'Ce que vous avez reçu'}
	>
		{#if 'une' in nouvelle}{#key nouvelle.une.id}<CarteCouronne c={nouvelle.une} fermer={rendreGrace} annonce />{/key}
		{:else}<CarteResume recues={nouvelle.resume} fermer={rendreGrace} />{/if}
	</div>
{/if}
{#if jour && carte && offertes?.cartes.includes(carte)}
	{#key carte}
		<CarteCommunion
			genre={carte}
			{jour}
			{jr}
			{illustrations}
			programme={vie.programme}
			pratiques={vie.pratiques}
			textes={vie.textes}
			vocabulaire={vie.vocabulaire}
			partielles={indulgences && enJours(indulgences.possibles) > 0 ? enClair(indulgences.possibles) : ''}
			fermer={() => history.back()}
		/>
	{/key}
{/if}
{#if jour}
	<div class="bandeau" style="--teinte: {teinte(jour)}"></div>
	<main class="ecran entree livre" data-prete={jr ? date : undefined}>
		<header class="jour page-gauche">
			<p class="date pc chiffres-alignes">
				<a class="pas" href="/?date={decaler(-1)}" aria-label="Jour précédent"><Icone nom="retour" taille={16} /></a>
				{dateLongue}
				<a class="pas" href="/?date={decaler(1)}" aria-label="Jour suivant"><Icone nom="chevron" taille={16} /></a>
			</p>
			{#if !estAujourdhui}<p class="revenir"><a href="/">Revenir à aujourd’hui</a></p>{/if}
			<p class="temps">
				<span class="etiquette">{jour.temps}</span>
				{#if ligneDeContexte}<span class="contexte" title={sourcesDuContexte}><TitreLie texte={ligneDeContexte} /></span>{/if}
			</p>

			<Arche solennite={degre} couleur={jour.couleur}>
				{#snippet tympan()}<Illustration {oeuvre} taille="min(100vw, 26rem)" attendre={false} grande pleine />{/snippet}
				<h1 class:fete class:etendu={jour.office.length > 40}><TitreLie texte={jour.office} /></h1>
				<p class="rang pc" title="Couleur liturgique : {jour.couleur}">{rangLisible(jour)} · {jour.couleur}</p>
				<NoteDuReport {jour} />
				<NoteDeFrance {jour} />
				{#if jour.commemoraisons.length}
					<p class="comm"><span class="pc">Comm.</span> {jour.commemoraisons.join('\u00a0; ')}</p>
				{/if}
				{#if jour.jeune_abstinence}<p class="jeune rub pc">{jour.jeune_abstinence.libelle}</p>{/if}
			</Arche>

			<div class="cartes" role="group" aria-label="Cartes de communion">
				{#each offertes?.cartes ?? [] as genre (genre)}
					{@const o = illustrations && oeuvreDeLaCarte(illustrations, genre, jour)}
					<button class="brut vers-carte" onclick={() => ouvrirCarte(genre)}>
						<img
							src={o ? fichier(o) : RETABLES[genre].image}
							alt=""
							width="48"
							height="62"
							style:object-position={o ? cadrage(o) : null}
							style:background={o ? derriere(o) : null}
						/>
						<span>{NOM_DE_LA_CARTE[genre]}</span>
					</button>
				{/each}
			</div>
			{#if offertes?.regle}<p class="regle-communion">{offertes.regle}</p>{/if}

			{#each fetesDuJour as f (f.id)}
				{#if f.profil === 'defunt'}
					<p class="perso">
						<span class="signe-perso" aria-hidden="true">†</span>
						{nomDuDefunt(f)}&nbsp;: {memoireDuDefunt(f, d.getFullYear())}
					</p>
					<p class="graces petit">
						<span class="pc rub">Pour son âme :</span>
						{#each prieresPour(f.profil) as [id, nom], i (id)}{i ? ' · ' : ''}<a href="/prieres/{encodeURIComponent(id)}">{nom}</a>{/each}
					</p>
				{:else}
					<p class="perso"><span class="signe-perso" aria-hidden="true">✦</span> {f.titre}{quantieme(f, d.getFullYear())}</p>
				{/if}
				{#if actionsDeGraces(f.profil, jr?.textes).length}
					<p class="graces petit">
						<span class="pc rub">En action de grâces :</span>
						{#each actionsDeGraces(f.profil, jr?.textes) as [id, nom], i (id)}{i ? ' · ' : ''}<a href="/prieres/{encodeURIComponent(id)}"
								>{nom}</a
							>{/each}
					</p>
				{/if}
			{/each}

			{#if graceDUnAn}
				<p class="perso">
					<span class="signe-perso" aria-hidden="true">✦</span> Il y a un an, vous avez noté une grâce.
					<a href="/profil/moi/graces">La relire</a>
				</p>
			{/if}

			{#if jour.introit_incipit}
				<details class="introit" ontoggle={(e) => (introitOuvert ||= e.currentTarget.open)}>
					<summary>
						<span class="pc rub">Introït</span>
						<em lang="la">{jour.introit_incipit}</em>
						{#if jour.station}<span class="station imprime">{jour.station}</span>{/if}
					</summary>
					{#if jour.introit}
						<div class="colonnes">
							<div class="lecture" lang="la">{@html rendre(introitVersCorps(jour.introit.la))}</div>
							{#if jour.introit.fr}
								<div>
									<BoutonLangue cle="introit" nom="Français" />
									<div class="autre-langue lecture" data-autre="introit" hidden={!$depliees.has('introit')}>
										{@html rendre(introitVersCorps(jour.introit.fr))}
									</div>
								</div>
							{/if}
						</div>
						<p class="source imprime">{jour.introit.source ?? 'Missel romain, d’après Divinum Officium.'}</p>
						{#if introitOuvert}{#key jour.date}<Partition {jour} />{/key}{/if}
					{/if}
				</details>
			{:else if jour.station}
				<!-- Vendredi et Samedi saints : la fonction n'a pas d'Introït ; la station demeure -->
				<p class="station seule imprime">{jour.station}</p>
			{/if}
		</header>

		<div class="page-droite">
			{#if jaculatoire && vie.textes.get(jaculatoire)}
				{@const t = vie.textes.get(jaculatoire)!}
				<button class="jaculatoire brut" class:dite={ditePourCetteOuverture} onclick={dire} aria-pressed={ditePourCetteOuverture}>
					<span class="jac-texte">{t.corps.replace(/\s+/g, ' ').trim()}</span>
					<span class="jac-pied interface">
						{#if ditePourCetteOuverture}Dite{valeurJaculatoire ? ` · ${valeurJaculatoire}` : ''}{:else}Toucher pour la dire{valeurJaculatoire
								? ` · ${valeurJaculatoire}`
								: ''}{/if}
					</span>
				</button>
			{/if}

			<section class="liste" aria-label="Liste du jour">
				<details class="bilan">
					<summary class="interface">
						<span class="etiquette">Bilan du jour</span>
						<span class="trait"><span style="width: {total ? (100 * faits) / total : 0}%"></span></span>
						<span class="chiffres-alignes"
							>{faits} / {total}{minutes.tout > 0 ? ` · ${enMinutes(Math.max(0, minutes.tout - minutes.fait))} restantes` : ''}</span
						>
					</summary>
					<div
						class="avancement interface temps"
						title="Durée estimée d’après les pages du jour ; chaque durée se règle dans «&nbsp;Régler le programme&nbsp;»"
					>
						<span class="etiquette">Temps de prière</span>
						<span class="trait"><span style="width: {minutes.tout ? (100 * minutes.fait) / minutes.tout : 0}%"></span></span>
						<span class="chiffres-alignes">{enMinutes(minutes.fait)} / {enMinutes(minutes.tout)}</span>
					</div>
					{#if indulgences && enJours(indulgences.possibles) > 0}
						<div class="avancement interface indulg" title="Indulgences partielles des prières cochées (Enchiridion de 1952)">
							<span class="etiquette">Indulgences</span>
							<span class="trait"
								><span style="width: {Math.min(100, (100 * enJours(indulgences.gagnees)) / enJours(indulgences.possibles))}%"></span></span
							>
							<span class="chiffres-alignes">{enClair(indulgences.gagnees)}</span>
						</div>
						<p class="aide total">
							sur {enClair(indulgences.possibles)} pour le programme entier ; indulgences partielles de l’Enchiridion de 1952
						</p>
					{/if}
					{#if promesses.length}
						<p class="aide"><strong>Promesses en cours</strong></p>
						{#each promesses as { p, o } (p.id)}<p class="aide">
								<strong>{p.titre}</strong>{#if o?.total}
									({o.rang}/{o.total}){/if} : {p.promesses}
							</p>{/each}
					{/if}
					{#if jr && vie.vocabulaire}
						<details class="cadre" bind:open={voletOuvert}>
							<summary class="aide">Fins, objets, grâces, personnes, formes</summary>
							{#each DIMENSIONS as d (d)}
								{@const couvertes = jr.couverture[d]}
								{@const manques = jr.manques.filter((m) => m.dimension === d)}
								<p class="aide">
									<strong>{vie.vocabulaire.dimensions[d].libelle}</strong> — couvert : {couvertes
										.map((c) => libelle(d, c.valeur))
										.join(', ') || 'rien'}.
								</p>
								{#if manques.length}
									<ul class="aide manques">
										{#each manques as m (m.valeur)}
											{@const p = propositionPour(d, m.valeur)}
											<li class:requis={m.requis}>
												{libelle(d, m.valeur)}{#if p}
													: <a href={`/prieres/${encodeURIComponent(p.id)}`}>{p.titre}</a>{/if}
											</li>
										{/each}
									</ul>
								{/if}
							{/each}
							<p class="aide">Le classement des prières se relit dans leur fiche (Modifier) ; il ne change pas la liste du jour.</p>
						</details>
					{/if}
					<div class="seuils interface" role="group" aria-label="Jour chargé : quelles dévotions afficher">
						{#each SEUILS as [r, latin, fr] (r)}
							<button class="brut" aria-pressed={seuil === r} onclick={() => regler(r)}
								><span lang="la">{latin}</span> <span class="fr">{fr}</span></button
							>
						{/each}
					</div>
					<p class="regler">
						<a href="/programme#rangs">Choisir ce qui est optionnel</a> · <a href="/programme">Régler le programme</a>
					</p>
				</details>

				{#if !jr}
					<p class="aide attente">Le programme du jour se prépare…</p>
				{/if}
				{#each proposees as x (x.id)}
					<aside class="proposee" aria-labelledby="proposee-{x.id}">
						<p class="etiquette">Si vous le souhaitez</p>
						<h2 id="proposee-{x.id}">{x.titre}</h2>
						<p class="petit">≈ {enMinutes(minutesDUneRecitation(x, vie.corps))} de lecture{finie(x) ? ' · faite' : ''}</p>
						<p><a class="bouton" href="/pratique/{encodeURIComponent(x.id)}{laDate.suffixe}">Ouvrir : {x.titre}</a></p>
					</aside>
				{/each}
				{#each MOMENTS as [moment, nom] (moment)}
					{@const elements = lignes.filter((l) => l.moment === moment)}
					{#if elements.length || (moment === 'journee' && lectures.length)}
						{@const avecLectures = moment === 'journee' && lectures.length > 0}
						{@const nFaits = elements.filter(finie).length + (avecLectures && lues === lectures.length ? 1 : 0)}
						{@const nTout = elements.length + (avecLectures ? 1 : 0)}
						<div class="tete" class:acheve={nFaits === nTout} class:touche={momentTouche === moment}>
							<div class="filet-moment" aria-hidden="true">
								<span></span><Icone nom={moment === 'matin' ? 'matin' : moment === 'soir' ? 'soir' : 'midi'} taille={24} /><span></span>
							</div>
							<h2>{nom}</h2>
							<p class="compte-moment pc chiffres-alignes">{nFaits} sur {nTout}</p>
						</div>
						<ul>
							{#each elements as l (l.id)}
								{@const n = recitations(l)}
								{@const fait = faites(l)}
								{@const sous = sousTitre(l)}
								{@const m = minutesDUneRecitation(l, vie.corps)}
								<li class:fini={fait >= n} id="ligne-{l.id}">
									<Case libelle={l.titre} bind:cochee={() => fait >= n, () => cocherIci(l, fait)} />
									<div class="corps">
										<a class="titre" href="/pratique/{encodeURIComponent(l.id)}{suffixe}"><span class="fil">{l.titre}</span></a>
										{#if sous}<span class="sous">{sous}</span>{/if}
										{#if l.heures?.length || l.fois || m > 0}
											<span class="meta chiffres-alignes">
												{#if l.heures?.length}<span class="heures">{l.heures.join(' · ')}</span>{:else if l.fois}<span class="heures"
														>{l.fois} fois</span
													>{/if}
												{#if m > 0}<span class="duree">≈ {enMinutes(m)}</span>{/if}
											</span>
										{/if}
									</div>
									{#if n > 1}
										<button
											class="medaillon brut"
											onclick={() => fait < n && cocherIci(l, fait)}
											aria-disabled={fait >= n}
											aria-label={fait < n ? `${fait} sur ${n} : compter une récitation de plus` : `${n} sur ${n} : tout est dit`}
										>
											<Ornement nom="medaillon" taille={34} />
											<span class="pc">{ROMAINS[fait] || '·'}<i>/</i>{ROMAINS[n]}</span>
										</button>
									{/if}
								</li>
							{/each}
							{#if moment === 'journee' && lectures.length}
								<li class="lectures" class:fini={lues === lectures.length}>
									<span class="compte pc chiffres-alignes" aria-hidden="true">{lues}/{lectures.length}</span>
									<div class="corps">
										<a class="titre" href="/lecture{suffixe}"><span class="fil">Lectures du jour ({lues}/{lectures.length})</span></a>
										<details class="a-lire">
											<summary class="sous">{lectures.map((x) => x.lecture.titre).join(' · ')}</summary>
											{#each lectures as x (x.lecture.id)}
												{@const l = x.lecture}
												{@const lien = `${l.route}${suffixe}`}
												<p class="lu">
													{#if x.heures}
														<span class="heures-dites pc chiffres-alignes" aria-hidden="true">{x.faites}/{x.total}</span>
														<a href={lien}
															>{l.titre} : {x.faites} heure{(x.faites ?? 0) > 1 ? 's' : ''} dite{(x.faites ?? 0) > 1 ? 's' : ''} sur {x.total}</a
														>
													{:else}
														<Case libelle="{l.titre} : lu" bind:cochee={() => x.lu, () => lire(l.id)} />
														<a href={lien}>{l.titre}</a>
													{/if}
												</p>
											{/each}
										</details>
									</div>
								</li>
							{/if}
						</ul>
					{/if}
				{/each}
				{#if laissees > 0}
					<div class="laissees">
						{#if treve}<p>{NOM_DE_LA_TREVE[treve.genre]}&nbsp;: l’essentiel suffit. <a href="/treve">Changer</a></p>{/if}
						{#if treve || seuil === seuilSansChoixDuJour()}
							<!-- le choix de chaque jour, ou la maladie, ou le voyage : rien n'est compté comme laissé, le reste se propose -->
							<p>D’autres prières se proposent aussi.</p>
						{:else}
							<p>
								{laissees}
								{laissees > 1 ? 'dévotions laissées' : 'dévotion laissée'} de côté aujourd’hui
							</p>
						{/if}
						<button class="discret" onclick={() => regler('supererogatoria')}>Tout afficher</button>
						<p>
							<a href="/profil/prieres/choisir">Choisir mes prières</a> ·
							<a href="/programme#rangs">Choisir ce qui est optionnel</a>
						</p>
					</div>
				{/if}
				{#if messeDemain}<p class="acces-examen"><a href="/messe{suffixe}">Lire la messe de demain</a></p>{/if}
				<p class="acces-examen">
					<a href="/examen"
						>{examenEnCours
							? `Examen particulier : ${examenEnCours}`
							: 'Choisir son examen particulier (questions et résolution du jour)'}</a
					>
				</p>
			</section>

			<details class="note-jour" open={!!note.v?.corps}>
				<summary class="pc">Note du jour</summary>
				{#key date}
					<NoteLibre
						id="note:{date}"
						{date}
						nom="Note du jour"
						placeholder="Une résolution, une grâce reçue"
						debut={garderLeJour}
						fin={() => (occupe = false)}
					/>
				{/key}
			</details>

			<details class="martyrologe">
				<summary>
					<span class="pc">Martyrologe</span>
					<span class="etiquette">{elogesDuJour.length} éloge{elogesDuJour.length > 1 ? 's' : ''} · les saints de ce jour</span>
				</summary>
				<SaintDuJour {date} {jour} />
				<BoutonLangue cle="martyrologe" />
				{#each elogesDuJour as m, i (i)}
					{@const inv = invocation(m.texte)}
					{@const la = invocationLatine(m.texte_la)?.texte ?? nomLatin(m.texte_la)}
					<details class="eloge">
						<summary>
							{#if inv}<span class="invocation">{inv.texte}</span>{:else if m.texte}<span class="invocation sans"
									>{m.texte.split(/[.,]/)[0]}…</span
								>{/if}
							{#if la && (!m.texte || $depliees.has('martyrologe'))}<span class="nom-latin" lang="la">{la}</span>{/if}
						</summary>
						{#if m.texte}<div class="texte">{@html rendreEloge(m.texte)}</div>{/if}
						{#if m.texte_la && (!m.texte || $depliees.has('martyrologe'))}<div class="texte" lang="la">
								{@html rendreEloge(m.texte_la)}
							</div>{/if}
						{#if !m.texte}<p class="source">Cet éloge n’a pas ici de traduction française.</p>{/if}
					</details>
				{/each}
				<p class="tous"><span class="rub">✠</span> {TOUS_LES_SAINTS}</p>
				<p class="source imprime">Martyrologe romain, traduction française donnée par Divinum Officium.</p>
			</details>

			<div class="cul"><Ornement nom="fleuron" /></div>
		</div>
	</main>
{:else if vie.sansJour}
	<SansCalendrier {date} />
{/if}

<style>
	.bandeau {
		height: 5px;
		background: var(--teinte);
		border-bottom: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.ecran {
		max-width: var(--hs-colonne);
		margin: 0 auto;
		padding: var(--hs-e6) var(--hs-marge-mobile) 0;
	}
	.jour {
		text-align: center;
	}
	.date {
		margin: 0;
		font-size: 1.0625rem;
		color: var(--hs-encre-douce);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
	}
	.pas {
		display: inline-grid;
		place-items: center;
		width: 40px;
		height: 40px;
		color: var(--hs-encre-douce);
	}
	.contexte {
		font-size: 0.9375rem;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.contexte::before {
		content: '· ';
	}
	ul.manques {
		margin: 0 0 var(--hs-e2);
		padding-left: 1.2em;
		list-style: disc;
	}
	.manques li {
		display: list-item;
		min-height: 0;
		padding: 2px 0;
		border: 0;
	}
	.manques li.requis {
		color: var(--hs-encre);
		font-weight: 600;
	}
	.revenir {
		margin: 0;
		font-size: 1rem;
	}
	a.titre {
		color: var(--hs-encre);
		text-decoration: none;
	}
	.temps {
		margin: 0 0 var(--hs-e3);
		line-height: 1.35;
		text-wrap: balance;
	}
	h1 {
		font-size: var(--hs-t3);
	}
	/* un long titre de fête : « Circoncision de » tient sur une ligne au téléphone */
	:global(:root[data-da][data-clarte] .hs .arche.en-fete) h1.etendu {
		font-size: min(var(--hs-t4), 8.6cqi);
	}
	h1.fete {
		color: var(--hs-rubrique);
	}
	.rang {
		margin: 0;
		color: var(--hs-encre-douce);
		font-size: 1.0625rem;
	}
	.comm {
		margin: 0;
		font-size: 1rem;
		font-style: italic;
		line-height: 1.4;
		text-wrap: balance;
	}
	.comm .pc {
		font-style: normal;
		color: var(--hs-encre-douce);
	}
	.jeune {
		margin: 0;
		font-size: 1.0625rem;
	}

	.introit {
		margin-top: var(--hs-e4);
		border-block: var(--hs-cheveu) solid var(--hs-filet);
		text-align: left;
	}
	.introit summary {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 4px 12px;
		padding: var(--hs-e3) 0;
	}
	.station {
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
		font-style: italic;
		flex-basis: 100%;
		text-align: center;
	}
	.station.seule {
		margin: var(--hs-e5) 0 0;
	}
	.colonnes {
		display: grid;
		gap: var(--hs-e5);
		padding: var(--hs-e2) 0 var(--hs-e4);
	}
	.colonnes :global(.lecture p) {
		text-align: left;
		font-size: 1.0625rem;
	}
	.source {
		font-size: 0.875rem;
		color: var(--hs-encre-douce);
		font-style: italic;
		text-align: center;
		margin: 0 0 var(--hs-e4);
	}

	/* les deux cartes, côte à côte sous l'arche : une vignette en plein cintre et le nom */
	.cartes {
		display: grid;
		/* côte à côte ; l'une sous l'autre quand le texte est agrandi */
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.4rem), 1fr));
		gap: var(--hs-e3);
		max-width: 26rem;
		margin: var(--hs-e4) auto 0;
	}
	.vers-carte {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-width: 0;
		padding: 6px var(--hs-e2) 6px 6px;
		border: var(--hs-trait) solid var(--hs-lapis);
		box-shadow:
			inset 0 0 0 2px var(--hs-fond),
			inset 0 0 0 2.75px var(--hs-or-trait);
		background: none;
		color: var(--hs-lapis);
		text-align: left;
		cursor: pointer;
	}
	.regle-communion {
		margin: var(--hs-e2) 0 0;
		text-align: center;
		text-wrap: balance;
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
	}
	.vers-carte:hover {
		background: color-mix(in srgb, var(--hs-lapis) 8%, transparent);
	}
	.vers-carte img {
		flex: none;
		object-fit: cover;
		border-radius: 1000px 1000px 0 0;
		outline: 1px solid var(--hs-or);
		outline-offset: 1px;
	}
	.vers-carte span {
		min-width: 0;
		line-height: 1.2;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.05em;
		font-size: 1.0625rem;
	}
	/* téléphone étroit : « Communion » tient à côté de sa vignette ; plus étroit encore, les deux cartes se suivent */
	@media (max-width: 389px) {
		.vers-carte {
			gap: var(--hs-e2);
		}
		.vers-carte span {
			font-size: 1rem;
			letter-spacing: 0.03em;
		}
	}
	.liste {
		margin-top: var(--hs-e2);
	}
	.avancement {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--hs-encre-douce);
	}
	.trait {
		flex: 1;
		height: 1px;
		background: var(--hs-filet);
		position: relative;
	}
	.trait span {
		position: absolute;
		inset: -1px auto -1px 0;
		background: var(--hs-vert);
		transition: width var(--hs-duree-lente) var(--hs-courbe);
	}

	.indulg {
		margin-top: var(--hs-e2);
	}
	.indulg .trait span {
		background: var(--hs-or);
	}
	.total {
		margin: 2px 0 0;
		text-align: right;
	}
	.perso {
		margin: var(--hs-e3) 0 0;
		font-style: italic;
	}
	.voile-couronne {
		position: fixed;
		inset: 0;
		z-index: 30;
		overflow-y: auto;
		padding: calc(24px + env(safe-area-inset-top)) var(--hs-marge-mobile) calc(24px + env(safe-area-inset-bottom));
		background: color-mix(in srgb, var(--hs-fond) 94%, transparent);
		display: grid;
		place-items: center;
		animation: venir-carte 700ms var(--hs-courbe);
	}
	@media (prefers-reduced-motion: reduce) {
		.voile-couronne,
		.acheve.touche .filet-moment span::after {
			animation: none;
		}
	}
	@keyframes venir-carte {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.graces {
		margin: 2px 0 0;
		padding-left: 1.2em;
	}
	.note-jour {
		margin-top: var(--hs-e6);
		border-block: var(--hs-cheveu) solid var(--hs-filet);
	}
	.note-jour summary {
		padding: 12px 0;
		color: var(--hs-encre-douce);
	}
	.note-jour :global(textarea) {
		margin-bottom: var(--hs-e4);
	}
	.acces-examen {
		margin: var(--hs-e3) 0;
		color: var(--hs-encre-douce);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		letter-spacing: var(--hs-chasse-interface);
	}
	.laissees p {
		margin: var(--hs-e2) 0;
	}
	.laissees {
		margin: var(--hs-e4) 0 0;
		color: var(--hs-encre-douce);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		letter-spacing: var(--hs-chasse-interface);
	}
	/* discret : la couleur du texte, le soulignement seul dit le lien */
	:is(.laissees, .acces-examen) a {
		color: inherit;
	}
	.regler {
		margin: var(--hs-e2) 0 0;
		text-align: right;
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		letter-spacing: var(--hs-chasse-interface);
	}
	/* tête d'un moment : filet d'or, l'astre de l'heure au milieu, le titre, puis le compte */
	.tete {
		margin-top: var(--hs-e7);
		text-align: center;
		display: grid;
		justify-items: center;
		gap: 2px;
	}
	/* le premier moment suit le bilan de près : la première prière reste haut sur l'écran */
	.bilan + .tete {
		margin-top: var(--hs-e3);
	}
	.filet-moment {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		color: var(--hs-or-texte);
		margin-bottom: 4px;
	}
	.filet-moment span {
		flex: 1;
		height: 4px;
		border-block: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	/* moment achevé : l'or emplit le filet, à partir de l'icône */
	.acheve .filet-moment span {
		position: relative;
	}
	.acheve .filet-moment span::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--hs-or);
		transform-origin: right;
	}
	.acheve.touche .filet-moment span::after {
		animation: dorer 600ms var(--hs-courbe) both;
	}
	.acheve .filet-moment span:last-child::after {
		transform-origin: left;
	}
	@keyframes dorer {
		from {
			transform: scaleX(0);
		}
	}
	.tete h2 {
		font-size: var(--hs-t2);
		line-height: 1.15;
	}
	.compte-moment {
		margin: 0;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
		transition: color var(--hs-duree) var(--hs-courbe);
	}
	.tete.acheve .compte-moment {
		color: var(--hs-vert);
	}
	ul {
		list-style: none;
		margin: var(--hs-e3) 0 0;
		padding: 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	li {
		display: flex;
		align-items: center;
		gap: var(--hs-e4);
		padding: var(--hs-e3) 2px;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		min-height: 60px;
		transition: background var(--hs-duree) var(--hs-courbe);
	}
	li.fini {
		background: linear-gradient(to right, color-mix(in srgb, var(--hs-vert) 7%, transparent), transparent 70%);
	}
	.corps {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 1px;
	}
	.titre {
		font-size: 1.1875rem;
		line-height: 1.3;
		transition: color var(--hs-duree) var(--hs-courbe);
	}
	/* titre : barré d'un fil d'or qui se tire de gauche à droite quand la ligne est faite */
	.fil {
		background-image: linear-gradient(var(--hs-or-texte), var(--hs-or-texte));
		background-repeat: no-repeat;
		background-position: 0 58%;
		background-size: 0% 1px;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		transition: background-size var(--hs-duree-lente) var(--hs-courbe);
	}
	li.fini > .corps > a.titre {
		color: var(--hs-encre-douce);
	}
	li.fini > .corps > a.titre .fil {
		background-size: 100% 1px;
	}
	.sous {
		font-style: italic;
		font-size: 1rem;
		line-height: 1.35;
		color: var(--hs-encre-douce);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 14px;
		margin-top: 2px;
		font-size: 0.9375rem;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.05em;
		color: var(--hs-encre-douce);
		line-height: 1.3;
	}
	.heures {
		color: var(--hs-or-texte);
	}
	.seuils {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: var(--hs-e1, 6px) var(--hs-e2);
		margin: var(--hs-e1, 6px) 0 0;
		font-size: var(--hs-t0);
		letter-spacing: var(--hs-chasse-interface);
	}
	.seuils button {
		color: var(--hs-encre-douce);
		padding: 2px 0;
		min-height: 44px;
		background: none;
		border: 0;
		border-bottom: 1px solid transparent;
		font: inherit;
		letter-spacing: inherit;
		cursor: pointer;
	}
	/* le latin nomme le choix, le français le dit dessous */
	.seuils button span {
		display: block;
	}
	.seuils .fr {
		font-size: 0.875rem;
		letter-spacing: 0;
	}
	.seuils button[aria-pressed='true'] {
		color: var(--hs-encre);
		border-bottom-color: currentColor;
	}
	/* un touché de trop n'efface rien : pour décocher, la case */
	button.brut.medaillon {
		position: relative;
		flex: none;
		width: 34px;
		height: 34px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--hs-or);
		cursor: pointer;
		line-height: 0;
	}
	.medaillon span {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		grid-auto-flow: column;
		justify-content: center;
		color: var(--hs-encre);
		font-size: 0.8125rem;
		line-height: 1;
	}
	.medaillon i {
		font-style: normal;
		color: var(--hs-encre-douce);
		margin: 0 1px;
	}
	li.fini button.brut.medaillon {
		color: var(--hs-vert);
	}

	.eloge {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.eloge summary {
		padding: 10px 0;
	}
	.invocation::before {
		content: '✠';
		color: var(--hs-rubrique);
		margin-right: 10px;
		font-size: 0.8em;
	}
	.invocation.sans {
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.invocation.sans::before {
		content: '·';
	}
	.nom-latin {
		display: block;
		margin-left: 1.55rem;
		font-size: 1rem;
		font-style: italic;
		color: var(--hs-encre-douce);
		line-height: 1.35;
	}
	.texte {
		margin: 0 0 12px 1.5rem;
		font-size: 1.0625rem;
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.tous {
		text-align: center;
		margin: var(--hs-e5) 0 var(--hs-e2);
		font-style: italic;
	}
	.cul {
		margin: var(--hs-e7) auto 0;
		max-width: 16rem;
	}

	.jaculatoire {
		display: grid;
		gap: 4px;
		width: 100%;
		margin: var(--hs-e2) 0 0;
		padding: var(--hs-e3) var(--hs-e2);
		background: none;
		border: 0;
		border-block: var(--hs-cheveu) solid var(--hs-or-trait);
		text-align: center;
		cursor: pointer;
		color: var(--hs-encre);
		font: inherit;
	}
	/* un seul filet entre l'introït et la jaculatoire */
	header:has(.introit) + .page-droite > .jaculatoire {
		margin-top: 0;
		border-top: 0;
	}
	.jac-texte {
		font-style: italic;
		font-size: 1.125rem;
		line-height: 1.4;
		text-wrap: balance;
	}
	.jac-pied {
		font-size: var(--hs-t0);
		letter-spacing: var(--hs-chasse-interface);
		color: var(--hs-encre-douce);
	}
	.jaculatoire.dite .jac-pied {
		color: var(--hs-vert);
	}
	.bilan summary {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--hs-encre-douce);
		cursor: pointer;
		min-height: 44px;
	}
	.bilan[open] summary {
		margin-bottom: var(--hs-e2);
	}
	.proposee {
		margin: var(--hs-e4) 0 var(--hs-e5);
		padding: var(--hs-e4) 0;
		border-block: var(--hs-cheveu) solid var(--hs-or-trait);
		text-align: center;
	}
	.proposee h2 {
		margin: 0;
		font-size: var(--hs-t3);
	}
	.proposee p {
		margin: 0 0 var(--hs-e2);
	}
	.attente {
		margin-top: var(--hs-e5);
		font-style: italic;
	}
	li.lectures {
		align-items: flex-start;
	}
	.compte {
		flex: none;
		width: 26px;
		text-align: center;
		color: var(--hs-or-texte);
		font-size: 0.875rem;
		padding-top: 4px;
	}
	.heures-dites {
		flex: none;
		width: 26px;
		text-align: center;
		font-size: 0.75rem;
		color: var(--hs-or-texte);
	}
	.a-lire summary {
		cursor: pointer;
	}
	.lu {
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 8px 0 0;
	}
	.martyrologe {
		margin-top: var(--hs-e6);
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.martyrologe > summary {
		display: grid;
		justify-items: center;
		gap: 2px;
		padding: var(--hs-e3) 0;
		cursor: pointer;
		font-size: var(--hs-t2);
	}

	@media (min-width: 700px) {
		h1 {
			font-size: var(--hs-t4);
		}
		.colonnes {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
