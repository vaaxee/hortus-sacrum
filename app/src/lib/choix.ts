/**
 * « Choisir mes prières » (docs/conception/QUESTIONNAIRE_2027-01.md) : les prières qu'on coche, à la première ouverture et
 * au Profil. Quatre sont toujours là ; tout le reste est au choix.
 *
 * Un seul mécanisme, celui qui existe : le temps choisi est le seuil habituel (seuil.ts), et ce sont les rangs qui cochent
 * les lignes. Une case ne note que l'écart avec ce temps, dans « Vos réponses » (`choix:<id>` : oui ou non ; reponses.ts).
 * Elle vaut donc à partir de son jour, suit le compte, et sans elle la journée est celle de tous. Fonctions pures.
 */
import { appliquerReglages } from './programme/journee.ts';
import type { Programme, ReglageProgramme } from './programme/types.ts';
import { garde } from './rangs.ts';
import type { Rang } from './types.ts';

/** Prière du matin, Angélus, chapelet, prière du soir : jamais au choix. */
export const QUATRE = ['prog:priere-du-matin', 'prog:angelus', 'prog:chapelet', 'prog:priere-du-soir'];

export interface Choix {
	id: string;
	groupe: Groupe['id'];
	nom: string;
	aide?: string;
	/** Entrées du programme que la case allume et éteint. */
	entrees: string[];
	/** Pratiques du plan de l'année : celles de `LONGUES`, ou toutes les autres. */
	plan?: 'longues' | 'autres';
	/** Le seuil ne cache ni une prière insérée, ni une lecture, ni le plan : il faut alors la réponse « non ». */
	horsRang?: true;
	lecture?: true;
	/** Ce qui se dit à la place de la durée, quand rien n'en paraît ce jour-là. */
	quand?: string;
	/** Œuvre livrée, montrée dans l'arche quand on la prend. */
	oeuvre?: string;
	/** Rangée derrière « En voir d'autres », sous ce titre (vide : sans titre). */
	derriere?: string;
	/** Sans réponse à elle, la case suit celle-ci : les deux n'en faisaient qu'une (janvier 2027), et rien ne change pour qui l'avait dite. */
	suit?: string;
	/** Aucun temps ne la coche : elle n'existe que si on l'ajoute soi-même, et changer de temps la garde (janvier 2027). */
	ajoutee?: true;
}
export interface Groupe {
	id: 'jour' | 'annee' | 'petites';
	/** Titre de la page du parcours. */
	question: string;
	nom: string;
	oeuvre: string;
}

export const GROUPES: Groupe[] = [
	{ id: 'jour', question: 'Des prières de chaque jour\u00a0?', nom: 'Chaque jour', oeuvre: 'vierge-lochner' },
	{ id: 'annee', question: 'Et au fil de l’année\u00a0?', nom: 'Au fil de l’année', oeuvre: 'toussaint-dominicain' },
	{ id: 'petites', question: 'De petites prières, des lectures\u00a0?', nom: 'Petites prières et lectures', oeuvre: 'annonciation-eyck' }
];

const prog = (...ids: string[]) => ids.map((i) => `prog:${i}`);

const LES_SIENS = 'Vos proches et l’Église';

export const CHOIX: Choix[] = [
	{
		id: 'communion-spirituelle',
		groupe: 'jour',
		nom: 'Communion spirituelle',
		aide: 'De saint Alphonse, à la fin de la prière du matin',
		entrees: prog('communion-spirituelle'),
		horsRang: true,
		ajoutee: true,
		oeuvre: 'communion-heures'
	},
	{
		id: 'souvenez-vous',
		groupe: 'jour',
		nom: 'Souvenez-vous',
		aide: 'À la sainte Vierge, à la fin du chapelet',
		entrees: prog('souvenez-vous'),
		horsRang: true,
		ajoutee: true,
		oeuvre: 'vierge-memling'
	},
	{
		id: 'famille',
		groupe: 'jour',
		nom: 'Pour votre famille',
		aide: 'Le soir',
		entrees: prog('pour-votre-famille'),
		horsRang: true,
		ajoutee: true
	},
	{
		id: 'defunts',
		groupe: 'jour',
		nom: 'Pour vos défunts',
		aide: 'Le De profundis, le soir',
		entrees: prog('pour-vos-defunts'),
		horsRang: true,
		ajoutee: true
	},
	{
		id: 'brigitte',
		groupe: 'jour',
		nom: 'Quinze oraisons de sainte Brigitte',
		entrees: prog('brigitte'),
		oeuvre: 'crucifixion-weyden',
		derriere: 'Jésus'
	},
	{
		id: 'plaies',
		groupe: 'jour',
		nom: 'Salut à toutes les plaies de Jésus',
		aide: 'De sainte Gertrude',
		entrees: prog('salut-plaies'),
		oeuvre: 'plaies-bening',
		derriere: 'Jésus'
	},
	{
		id: 'petite-couronne',
		groupe: 'jour',
		nom: 'Petite couronne de la sainte Vierge',
		entrees: prog('petite-couronne'),
		oeuvre: 'vierge-lochner',
		derriere: 'Marie'
	},
	{
		id: 'lourdes',
		groupe: 'jour',
		nom: 'Prière à Notre-Dame de Lourdes',
		entrees: prog('notre-dame-de-lourdes'),
		horsRang: true,
		ajoutee: true,
		oeuvre: 'immaculee-murillo',
		derriere: 'Marie'
	},
	{
		id: 'saint-michel',
		groupe: 'jour',
		nom: 'Chapelet de saint Michel',
		entrees: prog('couronne-angelique'),
		oeuvre: 'michel-lathem',
		derriere: 'Les saints'
	},
	{
		id: 'joseph',
		groupe: 'jour',
		nom: 'Sept Gloria Patri à saint Joseph',
		entrees: prog('cordon-gloria', 'purete-saint-joseph'),
		quand: 'chaque jour',
		oeuvre: 'joseph-kupelwieser',
		derriere: 'Les saints'
	},
	{
		id: 'antoine',
		groupe: 'jour',
		nom: 'À saint Antoine de Padoue',
		entrees: prog('saint-antoine-du-mardi'),
		horsRang: true,
		quand: 'le mardi',
		ajoutee: true,
		derriere: 'Les saints'
	},
	{
		id: 'therese',
		groupe: 'jour',
		nom: 'Oraison de sainte Thérèse de l’Enfant Jésus',
		entrees: prog('sainte-therese-du-soir'),
		horsRang: true,
		ajoutee: true,
		derriere: 'Les saints'
	},
	{
		id: 'malade',
		groupe: 'jour',
		nom: 'Pour un malade',
		entrees: prog('pour-un-malade'),
		horsRang: true,
		ajoutee: true,
		derriere: LES_SIENS
	},
	{
		id: 'mere',
		groupe: 'jour',
		nom: 'Prière d’une mère',
		aide: 'Pour son époux et ses enfants',
		entrees: prog('priere-d-une-mere'),
		horsRang: true,
		quand: 'le samedi',
		ajoutee: true,
		derriere: LES_SIENS
	},
	{
		id: 'pretres',
		groupe: 'jour',
		nom: 'Pour les prêtres',
		entrees: prog('pour-les-pretres'),
		horsRang: true,
		ajoutee: true,
		derriere: LES_SIENS
	},
	{
		id: 'france',
		groupe: 'jour',
		nom: 'Pour la France',
		entrees: prog('pour-la-france'),
		horsRang: true,
		ajoutee: true,
		derriere: LES_SIENS
	},
	{
		id: 'semaine',
		groupe: 'annee',
		nom: 'La dévotion du jour',
		aide: 'Lundi les âmes du purgatoire, mercredi saint Joseph…',
		entrees: prog(
			'devotion-dimanche',
			'devotion-lundi',
			'devotion-mardi',
			'devotion-mercredi',
			'devotion-jeudi',
			'devotion-vendredi',
			'devotion-samedi'
		)
	},
	{
		id: 'neuvaines',
		groupe: 'annee',
		nom: 'Les neuvaines et les fêtes',
		aide: 'À leur date seulement',
		entrees: prog(
			'veni-creator-1er-janvier',
			'saint-nom-de-jesus',
			'te-deum-31-decembre',
			'christ-roi',
			'neuvaine-saint-esprit',
			'neuvaine-trinite',
			'neuvaine-premier-vendredi',
			'neuvaine-reparation-sacre-coeur',
			'neuvaine-sainte-face',
			'neuvaine-saint-joseph-janvier',
			'neuvaine-saint-joseph-montreal',
			'triduums-saint-joseph',
			'octave-patronage-saint-joseph',
			'supplique-medaille-miraculeuse',
			'neuvaine-saint-francois-xavier',
			'neuvaine-notre-dame-bon-conseil',
			'neuvaine-saint-vincent-de-paul',
			'neuvaine-sainte-anne',
			'neuvaine-sainte-philomene',
			'neuvaine-fete-dieu',
			'neuvaine-saints-auxiliaires',
			'neuvaine-purification',
			'neuvaine-annonciation',
			'octave-immaculee-conception',
			'neuvaine-sept-douleurs-septembre',
			'neuvaine-sept-douleurs-careme',
			'neuvaine-saints-anges',
			'neuvaine-saint-francois',
			'neuvaine-sainte-therese',
			'neuvaine-ames-du-purgatoire',
			'consecrations-fetes'
		),
		plan: 'autres',
		horsRang: true,
		quand: 'à leur date'
	},
	{
		id: 'mois',
		groupe: 'annee',
		nom: 'Les mois consacrés',
		aide: 'Mars, mai, septembre…',
		entrees: prog('sept-douleurs-septembre', 'mois-saint-joseph', 'trentaine-sainte-vierge', 'sainte-famille'),
		horsRang: true,
		quand: 'à leur mois'
	},
	{
		id: 'longues',
		groupe: 'annee',
		nom: 'Les dévotions sur plusieurs semaines',
		aide: 'Premiers vendredis, mardis de saint Antoine…',
		entrees: prog('cinq-dimanches-berchmans', 'dix-dimanches-stanislas'),
		plan: 'longues',
		horsRang: true,
		quand: 'à leurs jours'
	},
	{
		id: 'chemin-de-croix',
		groupe: 'annee',
		nom: 'Le chemin de la Croix',
		aide: 'Le vendredi, sauf au temps pascal et aux grandes fêtes',
		entrees: prog('chemin-de-croix'),
		quand: 'le vendredi',
		ajoutee: true,
		oeuvre: 'crucifixion-weyden'
	},
	{
		id: 'courtes',
		groupe: 'petites',
		nom: 'Les petites prières',
		aide: 'Salve Regina, prière de Fatima, pour les agonisants, pour les âmes du purgatoire… Elles se disent au milieu des quatre prières de chaque jour.',
		entrees: prog(
			'salve-regina',
			'agonisants',
			'fin-dizaine-fatima',
			'fin-dizaine-o-marie',
			'fruits-des-mysteres',
			'ames-du-soir',
			'jesus-doux-et-humble',
			'don-du-jour'
		),
		horsRang: true
	},
	{
		id: 'particulieres',
		groupe: 'petites',
		nom: 'Petites prières moins connues',
		aide: 'Flèche d’or, louange de sainte Mechtilde, prière de Marie-Julie Jahenny. Elles se disent, elles aussi, au milieu des quatre.',
		entrees: prog('fleche-d-or', 'laudate-mechtilde', 'scapulaire-jahenny'),
		horsRang: true,
		derriere: '',
		suit: 'courtes'
	},
	{ id: 'evangile', groupe: 'petites', nom: 'Évangile', entrees: ['lec:ecriture'], horsRang: true, lecture: true },
	{
		id: 'meditation',
		groupe: 'petites',
		nom: 'Méditation du jour',
		entrees: ['lec:meditation', ...prog('meditations-avent', 'meditations-noel-epiphanie')],
		horsRang: true,
		lecture: true
	},
	{
		id: 'saint',
		groupe: 'petites',
		nom: 'Office et vie du saint',
		// la prière de sainte Gertrude se dit dans cette lecture : sans elle, elle ferait une ligne à part
		entrees: ['lec:saint', ...prog('gertrude-saint-du-jour')],
		horsRang: true,
		lecture: true
	},
	{ id: 'somme', groupe: 'petites', nom: 'Somme théologique', entrees: ['lec:doctrine'], horsRang: true, lecture: true, derriere: '' },
	{
		id: 'breviaire',
		groupe: 'petites',
		nom: 'Petit bréviaire du Sacré-Cœur',
		entrees: ['lec:office'],
		horsRang: true,
		lecture: true,
		derriere: ''
	}
];

/** Pratiques du plan qui reviennent sur plusieurs semaines ou plusieurs mois ; le reste du plan suit « neuvaines et fêtes ». */
export const LONGUES = [
	'premier-vendredi-du-mois',
	'premier-samedi-du-mois',
	'premier-mercredi-s-joseph',
	'heure-sainte-veille-du-premier-vendredi',
	'quinze-samedis-du-rosaire',
	'douze-samedis-avant-l-immaculee-conception',
	'sept-samedis-de-n-d-de-la-merci',
	'sept-vendredis-des-douleurs',
	'treize-vendredis-de-s-francois-de-paule',
	'treize-mardis-de-s-antoine',
	'quinze-mardis-de-s-dominique',
	'sept-dimanches-de-s-joseph',
	'six-dimanches-de-s-thomas-d-aquin',
	'dix-dimanches-de-s-ignace',
	'six-dimanches-de-s-louis-de-gonzague',
	'sept-dimanches-de-l-immaculee-conception',
	'cinq-dimanches-des-stigmates-de-s-francois',
	'preparation-a-la-consecration-de-montfort'
];

/**
 * Entrées demandées par ailleurs, sans case : une réponse (« Me parler de vous »), une date du profil ou l'examen en
 * cours les appelle. Avec une réponse ici, c'est elle qui vaut, même si la case du groupe n'est pas cochée.
 */
export const DEMANDEES: Record<string, [cle: string, valeur: string] | null> = {
	'prog:supplique-medaille-miraculeuse': ['medaille-miraculeuse', 'oui'],
	'prog:cordon-gloria': ['cordon-saint-joseph', 'oui'],
	'prog:neuvaine-quatorze-auxiliaires': ['neuvaine-bapteme', 'oui'],
	'prog:ceremonies-bapteme-mois': null,
	'prog:ceremonies-bapteme-anniversaire': null,
	'prog:examen-particulier': null,
	// jamais une ligne : un bouton dans la dévotion du jeudi, qu'il suit
	'prog:heure-sainte': null,
	// un bouton d'Aujourd'hui, les seuls jours choisis sur sa page (recollection.ts)
	'prog:recollection-veille': null,
	'prog:recollection': null,
	// s'allume par son propre réglage, sur la page du chapelet
	'prog:meditations-du-chapelet': null,
	'prog:reine-du-carmel': null,
	'prog:flos-carmeli': null,
	'prog:saint-michel-du-soir': null,
	// à qui est inscrit à l'une d'elles (ouverture/parcours.ts, APPARTENANCES)
	'prog:offrande-apostolat': null,
	'prog:douze-pater': ['tiers-ordre-saint-francois', 'oui'],
	'prog:heure-de-garde': ['garde-d-honneur', 'oui']
};

export type Reponses = Record<string, string>;
const PREFIXE = 'choix:';
export const cleDuChoix = (id: string) => PREFIXE + id;
export const estUnChoix = (cle: string) => cle.startsWith(PREFIXE);
const AJOUTEES = new Set(CHOIX.filter((c) => c.ajoutee).map((c) => cleDuChoix(c.id)));
/** Une case que le temps choisi règle ; celles qu'on a ajoutées soi-même n'en dépendent pas. */
const suitLeTemps = (cle: string) => estUnChoix(cle) && !AJOUTEES.has(cle);
/** Ce qui vaut pour une case : sa réponse, sinon celle de la case qu'elle suit. */
const reponseDe = (c: Choix, r?: Reponses): string | undefined => r?.[cleDuChoix(c.id)] || (c.suit && r?.[cleDuChoix(c.suit)]) || undefined;

// ------------------------------------------------------------------ les trois temps

export type Niveau = 'essentiel' | 'plus' | 'tout';
export const NIVEAUX: { id: Niveau; nom: string; rang: Rang }[] = [
	{ id: 'essentiel', nom: 'L’essentiel', rang: 'praecipua' },
	{ id: 'plus', nom: 'Un peu plus', rang: 'pia' },
	{ id: 'tout', nom: 'Tout', rang: 'supererogatoria' }
];
/**
 * Le temps, gardé aussi comme réponse datée : le rang habituel (seuil.ts) ne dit que le choix d'aujourd'hui, l'Historique a
 * besoin de celui de chaque jour.
 */
export const CLE_TEMPS = cleDuChoix('temps');
export const niveauDe = (reponses?: Reponses): Niveau | null => NIVEAUX.find((n) => n.id === reponses?.[CLE_TEMPS])?.id ?? null;
export const niveauDuRang = (r: Rang | null): Niveau | null => NIVEAUX.find((n) => n.rang === r)?.id ?? null;
export const rangDuNiveau = (n: Niveau): Rang => NIVEAUX.find((x) => x.id === n)!.rang;

const non = (ids: string[]): Reponses => Object.fromEntries(ids.map((id) => [cleDuChoix(id), 'non']));
/** Ce que chaque temps écarte et que le rang ne peut pas écarter : insertions, plan et lectures. */
export const ECARTES: Record<Niveau, Reponses> = {
	essentiel: non(CHOIX.filter((c) => c.horsRang && !c.suit && !c.ajoutee).map((c) => c.id)),
	plus: non(['saint', 'somme', 'breviaire']),
	tout: {}
};
/**
 * À la première ouverture seulement, un temps ne coche pas non plus ce qui tient du goût ou de l'engagement de chacun : on l'ajoute
 * soi-même. Au Profil, et pour qui avait déjà l'app, chaque temps coche ce qu'il a toujours coché.
 */
export const ECARTES_NEUF: Record<Niveau, Reponses> = {
	essentiel: ECARTES.essentiel,
	plus: { ...ECARTES.plus, ...non(['joseph', 'plaies', 'longues', 'particulieres']) },
	tout: non(['brigitte', 'breviaire', 'somme', 'particulieres'])
};
const ecartes = (n: Niveau, neuf: boolean) => (neuf ? ECARTES_NEUF : ECARTES)[n];
/** Les réponses, avec les cases du temps choisi à la place de celles d'avant ; ce qu'on a ajouté soi-même reste. */
export const reponsesDuNiveau = (n: Niveau, avant?: Reponses, neuf = false): Reponses => ({
	...Object.fromEntries(Object.entries(avant ?? {}).filter(([k]) => !suitLeTemps(k))),
	...ecartes(n, neuf),
	[CLE_TEMPS]: n
});
/** La même chose pour la base : chaque case y est, vide quand elle suit le temps, pour l'emporter sur un autre appareil. */
export const aEcrire = (n: Niveau, neuf = false): Record<string, string | null> => ({
	...Object.fromEntries(CHOIX.filter((c) => !c.ajoutee).map((c) => [cleDuChoix(c.id), null])),
	...ecartes(n, neuf),
	[CLE_TEMPS]: n
});

// ------------------------------------------------------------------ effet sur la journée

/**
 * Les réglages de l'utilisateur, complétés par ses cases : « non » éteint les entrées, « oui » les garde quel que soit le
 * temps. Un réglage fait à la main dans « Régler le programme » l'emporte. Sans case, rien n'est ajouté.
 */
export function appliquerChoix(reglages: ReglageProgramme[] = [], reponses?: Reponses): ReglageProgramme[] {
	if (!reponses || !Object.keys(reponses).some((k) => estUnChoix(k) && k !== CLE_TEMPS)) return reglages;
	const out = new Map(reglages.map((r) => [r.id, r]));
	const poser = (id: string, champ: 'actif' | 'rang', v: ReglageProgramme[typeof champ]) => {
		const r = out.get(id);
		if (r?.[champ] === undefined) out.set(id, { modifieLe: '', ...r, id, [champ]: v });
	};
	const demandee = (id: string) => {
		const d = DEMANDEES[id];
		return !!d && reponses[d[0]] === d[1];
	};
	for (const c of CHOIX) {
		const v = reponseDe(c, reponses);
		for (const id of v ? c.entrees : []) {
			if (demandee(id)) continue;
			if (v === 'non') poser(id, 'actif', false);
			else poser(id, 'rang', 'praecipua');
		}
	}
	for (const [id, d] of Object.entries(DEMANDEES)) if (d ? demandee(id) : id.startsWith('prog:ceremonies')) poser(id, 'rang', 'praecipua');
	return [...out.values()];
}

/** Ce qui n'existe dans la journée que sur un « oui » : les prières qu'on ajoute soi-même, et ce que demande une confrérie. */
const SUR_DEMANDE: Record<string, string> = {
	...Object.fromEntries(CHOIX.filter((c) => c.ajoutee).flatMap((c) => c.entrees.map((id) => [id, cleDuChoix(c.id)]))),
	'prog:offrande-apostolat': 'apostolat-de-la-priere',
	'prog:douze-pater': 'tiers-ordre-saint-francois',
	'prog:heure-de-garde': 'garde-d-honneur'
};
/** Non demandée : « Régler le programme » ne la montre pas, puisqu'aucun réglage ne la ferait paraître. */
export const nonDemandee = (id: string, reponses?: Reponses): boolean => !!SUR_DEMANDE[id] && reponses?.[SUR_DEMANDE[id]] !== 'oui';

/** Les deux cases qui écartent une pratique du plan. */
export const estDuPlan = (cle: string) => cle === cleDuChoix('longues') || cle === cleDuChoix('neuvaines');
/** Les deux pratiques que « Mon jardin » calcule à la date de la personne (jardin.ts) : clés du plan, sans année. */
export const PREPARATION = 'plan:preparation-a-la-consecration-de-montfort';
export const CONSECRATION = 'plan:consecration-a-jesus-par-marie-renouvellement';
export const suitLeJardin = (id: string): boolean => id === PREPARATION || id === CONSECRATION;
/**
 * Cette pratique du plan de l'année est-elle écartée par une case ? Jamais une pratique ajoutée à la main, ni celles du
 * jardin : la personne en a choisi la date exprès, et c'est sa page qui les montre ou les retire.
 */
export function planEcarte(id: string, reponses?: Reponses): boolean {
	if (suitLeJardin(id)) return false;
	const cle = /^plan:(?:\d{4}:)?(.+)$/.exec(id)?.[1];
	return !!cle && reponses?.[cleDuChoix(LONGUES.includes(cle) ? 'longues' : 'neuvaines')] === 'non';
}

// ------------------------------------------------------------------ l'état d'une case

export interface EtatDesChoix {
	programme: Pick<Programme, 'entrees'>;
	reglages: ReglageProgramme[];
	reponses?: Reponses;
	seuil: Rang;
}

/**
 * Ce que la journée peut montrer d'une case : rien, une partie, ou tout ce que l'utilisateur n'a pas éteint à la main.
 * Les lignes suivent leur rang ; les insertions, les lectures et le plan, non.
 */
function part(c: Choix, e: EtatDesChoix): 'rien' | 'partie' | 'tout' {
	if (c.ajoutee && reponseDe(c, e.reponses) !== 'oui') return 'rien';
	const ecarte = reponseDe(c, e.reponses) === 'non';
	const livrees = e.programme.entrees.filter((x) => c.entrees.includes(x.id));
	const actives = appliquerReglages(
		livrees,
		appliquerChoix(e.reglages, e.reponses).filter((r) => c.entrees.includes(r.id))
		// celle qu'une autre réponse demande ne coche pas la case
	).filter((x) => !ecarte || !DEMANDEES[x.id]);
	const lignes = actives.filter((x) => x.page);
	const vues = lignes.filter((x) => garde(x.rang ?? 'pia', e.seuil));
	const auPlan = !!c.plan && !ecarte;
	if (!livrees.some((x) => x.page)) return actives.length || auPlan ? 'tout' : 'rien';
	if (!vues.length) return auPlan ? 'partie' : 'rien';
	return vues.length === lignes.length ? 'tout' : 'partie';
}
export const estPris = (c: Choix, e: EtatDesChoix): boolean => part(c, e) !== 'rien';
export const pris = (e: EtatDesChoix): Set<string> => new Set(CHOIX.filter((c) => estPris(c, e)).map((c) => c.id));

/**
 * Ce qu'il faut écrire pour cocher ou décocher : la réponse la plus légère (aucune, si le temps choisi suffit), et les
 * réglages faits à la main qui diraient le contraire. Le dernier geste l'emporte. `suites` : une case qui la suivait garde son
 * état ; elle a désormais sa réponse.
 */
export function basculer(
	c: Choix,
	oui: boolean,
	e: EtatDesChoix,
	depart: Reponses = {}
): { reponse: string | null; aOublier: ReglageProgramme[]; suites: Reponses } {
	const cle = cleDuChoix(c.id);
	const { [cle]: _, ...sans } = e.reponses ?? {};
	const base = { ...(depart[cle] && { [cle]: depart[cle] }), ...sans };
	const contraire = (r: ReglageProgramme) => c.entrees.includes(r.id) && (oui ? r.actif === false || !!r.rang : r.actif === true);
	const avec = (reponse: string | null, reglages: ReglageProgramme[]) =>
		part(c, { ...e, reglages, reponses: reponse ? { ...base, [cle]: reponse } : base }) === (oui ? 'tout' : 'rien');
	const dit = oui ? 'oui' : 'non';
	const rendre = (reponse: string | null, aOublier: ReglageProgramme[]) => {
		const apres = { ...e, reponses: reponse ? { ...base, [cle]: reponse } : base };
		const derriere = CHOIX.filter((x) => x.suit === c.id && !e.reponses?.[cleDuChoix(x.id)] && estPris(x, apres) !== estPris(x, e));
		return { reponse, aOublier, suites: Object.fromEntries(derriere.map((x) => [cleDuChoix(x.id), estPris(x, e) ? 'oui' : 'non'])) };
	};
	// d'abord sans toucher à un réglage fait à la main
	if (oui) for (const reponse of [null, dit]) if (avec(reponse, e.reglages)) return rendre(reponse, []);
	const aOublier = e.reglages.filter(contraire);
	const reste = e.reglages.map((r) => (contraire(r) ? { ...r, actif: undefined, rang: undefined } : r));
	return rendre(avec(null, reste) ? null : dit, aOublier);
}
