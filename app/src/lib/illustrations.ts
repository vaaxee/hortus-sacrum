/**
 * Illustrations anciennes (docs/conception/ILLUSTRATIONS_2026-12-24.md) : quelle œuvre montrer un jour donné, sur une page
 * donnée. Données : data/programme/illustrations.json ; conditions : le vocabulaire `Quand` du programme. Fonctions pures :
 * même date et même jour liturgique → même image. Les images ne changent rien à la liste du jour.
 */
import type { Direction } from './apparence.ts';
import { lireRef, type Ref } from './ecriture.ts';
import type { Quand } from './programme/types.ts';
import { HEURES_CANONIALES } from './programme/heures.ts';
import { vaut } from './programme/quand.ts';

export interface Oeuvre {
	id: string;
	/** En couleur seulement : ni gravure, ni grisaille. */
	genre: 'tableau' | 'enluminure' | 'émail';
	sujets: string[];
	titre: string;
	auteur: string;
	date: string;
	musee: string;
	inventaire: string;
	licence: string;
	/** Notice du musée. */
	page: string;
	/** Dimensions du fichier livré, en pixels. */
	l: number;
	h: number;
	/** Largeur et hauteur du grand fichier (celles du petit quand le musée n'en donne pas de plus grand). */
	grand: [number, number];
	/** Teinte moyenne : le fond de la niche pendant le chargement. */
	fond: string;
	/** Fond de la photographie rendu transparent autour d'un panneau rond, cintré ou à pignon (réglages de construire.py). */
	detourage?: { depuis: string[]; seuil: number; bord?: boolean; lisere?: number };
	/** Point à garder au milieu quand l'image est recadrée, en % de la largeur et de la hauteur (sinon CENTRE). */
	centre?: [number, number];
	/** Trop haute, trop large ou ronde : l'arche lui couperait une croix ou une tête ; elle garde sa niche. */
	niche?: true;
	/** Écart des teintes du fichier livré, mesuré par construire.py : 0 pour une image en un ton. */
	couleur: number;
	/** Fond d'or : passe d'abord en direction grecque. */
	or?: true;
	/** Faite en France : passe d'abord en direction française. */
	fr?: true;
}
interface Regle {
	sujets: string[];
	quand: Quand;
}
export interface DonneesIllustrations {
	/** La première règle qui vaut donne les sujets de la fête ou du saint. */
	fetes: Regle[];
	temps: Regle[];
	/** Dévotion du jour de la semaine, comme dans cycles.json. */
	semaine: Regle[];
	mois: Record<string, string[]>;
	/** Pratique → sujets, ou sujets selon le sous-titre du jour (mystères du chapelet). */
	pages: Record<string, string[] | Record<string, string[]>>;
	/** Une page dont la prière change avec la fête : titre de la ligne ce jour-là (`titres` du programme) → sujets. */
	titres_de_fete?: Record<string, string[]>;
	/** Office → heure → sujets, à la manière des livres d'heures ; le Bréviaire romain n'y est pas : il suit le jour. */
	heures: Record<'parvum' | 'sacre-coeur', Record<string, string[]>>;
	/** Dans les bréviaires, une œuvre par partie de l'heure (office/enluminures.ts). */
	enluminures: {
		/** Psaume (Vulgate) → l'image que les psautiers lui donnent. */
		psaumes: { propres: Record<string, string[]>; defaut: string[] };
		cantiques: Record<string, string[]>;
		/** Après la scène du passage et l'auteur sacré : livres (« Pr, Qo ») → figure. */
		lecons: { livres: Record<string, string[]>; defaut: string[] };
		hymne: Record<Breviaire, string[]>;
		oraison: Record<Breviaire, string[]>;
	};
	lectures: {
		/** Livre de la Bible → l'auteur sacré ou la figure du livre, par ordre de préférence. */
		livres: Record<string, string[]>;
		/** Passage (« Mt 2, 1-12 », numérotation de Crampon) → scène ; dans un chapitre, la principale est la première. */
		episodes: Record<string, string[]>;
		somme: { defaut: string[]; questions: Record<string, string[]> };
		recueils: {
			sujets: Record<string, string[]>;
			/** Clé d'une entrée (expression régulière) → sujets ; `propres` : pour un seul recueil, regardées d'abord. */
			cles: RegleDeCle[];
			propres: Record<string, RegleDeCle[]>;
			/** Fêtes à date fixe : MM-JJ → sujets. */
			jours: Record<string, string[]>;
		};
		pages: Record<string, string[]>;
	};
	/** Page d'une prière : voir sujetsDeLaPriere. Titres, adresse et noms : expressions régulières sur un titre sans accents ni majuscules. */
	prieres: {
		propres: Record<string, string[]>;
		titres: { titre: string; sujets: string[] }[];
		/** Ce qui, dans un titre, annonce le saint à qui la prière s'adresse (« à saint … », « litanies de saint … »). */
		adresse: string;
		/** Ce qui peut suivre le nom du saint : autre chose annonce un homonyme (« saint Jean Bosco »). */
		apres: string;
		saints: { nom: string; sujets: string[] }[];
		/** Après les saints. */
		suite: { titre: string; sujets: string[] }[];
		objets: { objets: string[]; sujets: string[] }[];
		/** Début de l'identifiant (l'ouvrage) → sujets. */
		livres: Record<string, string[]>;
	};
	oeuvres: Oeuvre[];
	/** Fonds d'or montrés seulement en direction grecque (selonDirection) : la direction latine les ignore. */
	grecques: Oeuvre[];
	/** Œuvres faites en France, montrées seulement en direction française, de même. */
	francaises: Oeuvre[];
	/** Posé par selonDirection : la marque des œuvres qui passent d'abord, pour chaque sujet. */
	dAbord?: 'or' | 'fr';
}
interface RegleDeCle {
	cle: string;
	sujets: string[];
}
/** Ce qu'il faut savoir du jour. */
export interface JourIllustre {
	date: string;
	temps?: string;
	office?: string;
	tempora?: string | null;
}

let donnees: Promise<DonneesIllustrations | null> | undefined;
export function chargerIllustrations(fetchFn: typeof fetch = fetch): Promise<DonneesIllustrations | null> {
	donnees ??= fetchFn('/data/programme/illustrations.json')
		.then((r) => (r.ok ? (r.json() as Promise<DonneesIllustrations>) : null))
		.catch(() => null)
		.then((d) => {
			if (!d) donnees = undefined; // hors ligne au premier lancement : on réessaiera
			return d;
		});
	return donnees;
}

/**
 * Les données telles que la direction artistique les montre. Latine : telles quelles. Grecque : les fonds d'or réservés
 * s'ajoutent, et pour chaque sujet les fonds d'or passent d'abord. Française : de même avec les œuvres faites en France.
 * Un sujet qui n'en a pas garde l'œuvre commune.
 */
const RESERVEES = { grecque: ['or', 'grecques'], francaise: ['fr', 'francaises'] } as const;
const vues = {
	grecque: new WeakMap<DonneesIllustrations, DonneesIllustrations>(),
	francaise: new WeakMap<DonneesIllustrations, DonneesIllustrations>()
};
export function selonDirection(d: DonneesIllustrations, direction: Direction): DonneesIllustrations {
	if (direction === 'latine') return d;
	let v = vues[direction].get(d);
	if (!v) {
		const [marque, liste] = RESERVEES[direction];
		v = { ...d, oeuvres: [...d.oeuvres, ...d[liste].map((o) => ({ ...o, [marque]: true as const }))], dAbord: marque };
		vues[direction].set(d, v);
	}
	return v;
}

export const fichier = (o: Oeuvre) => `/illustrations/${o.id}.webp`;
/** Le même, en grand : chargé seulement là où l'image est montrée en grand (hors du téléchargement d'avance). */
export const fichierGrand = (o: Oeuvre) => `/oeuvres/${o.id}.webp`;
/** Derrière l'image : sa teinte pendant le chargement ; rien pour une œuvre détourée, dont les coins prennent la couleur du cadre. */
export const derriere = (o: Oeuvre) => (o.detourage ? 'transparent' : o.fond);
export const srcset = (o: Oeuvre) => (o.grand[0] > o.l ? `${fichier(o)} ${o.l}w, ${fichierGrand(o)} ${o.grand[0]}w` : undefined);
const CENTRE = [50, 30];
/** Cadrage d'une image qui remplit son cadre, en `object-position`. */
export const cadrage = (o: Oeuvre) => (o.centre ?? CENTRE).map((x) => `${x}%`).join(' ');
export const credit = (o: Oeuvre) => `${o.auteur}, ${o.date}`;

const premiere = (regles: Regle[], j: JourIllustre) => regles.find((r) => vaut(r.quand, j))?.sujets;

/** Sujets de la fête ou du saint du jour ; null les jours qui n'ont pas d'image à eux. */
export const sujetsDeLaFete = (d: DonneesIllustrations, j: JourIllustre): string[] | null => premiere(d.fetes, j) ?? null;

/** Sujets du temps liturgique ; aucun après la Pentecôte. */
export const sujetsDuTemps = (d: DonneesIllustrations, j: JourIllustre): string[] => premiere(d.temps, j) ?? [];

/** Sujets du jour : la fête, sinon le temps liturgique, sinon la dévotion du jour de la semaine. */
export const sujetsDuJour = (d: DonneesIllustrations, j: JourIllustre): string[] =>
	sujetsDeLaFete(d, j) ?? premiere(d.temps, j) ?? premiere(d.semaine, j) ?? [];

const avecSujets = (d: DonneesIllustrations, sujets: string[]) => [
	...new Set(sujets.flatMap((s) => d.oeuvres.filter((x) => x.sujets.includes(s))))
];
/** Celles parmi lesquelles on choisit une seule image : les fonds d'or (grecque) ou les œuvres françaises (française) s'il y en a. */
const preferees = (d: DonneesIllustrations, o: Oeuvre[]) => {
	const m = d.dAbord;
	const tete = m ? o.filter((x) => x[m]) : [];
	return tete.length ? tete : o;
};

/** Les œuvres de ces sujets, dans l'ordre où elles passent à partir de cette date : une autre en tête chaque jour (`pas` : la n-ième suivante). */
export function aTourDeRole(d: DonneesIllustrations, sujets: string[], date: string, pas = 1): Oeuvre[] {
	const tourner = (o: Oeuvre[]) => {
		const rang = o.length && (Math.round(Date.parse(date + 'T12:00:00Z') / 864e5) * pas) % o.length;
		return [...o.slice(rang), ...o.slice(0, rang)];
	};
	const o = avecSujets(d, sujets);
	const tete = preferees(d, o);
	return tete === o ? tourner(o) : [...tourner(tete), ...tourner(o.filter((x) => !tete.includes(x)))];
}

/** L'œuvre du jour parmi celles de ces sujets ; `decalage` : celle d'un autre rang, pour une autre page du même jour. */
export const choisir = (d: DonneesIllustrations, sujets: string[], date: string, decalage = 0): Oeuvre | null => {
	const o = preferees(d, aTourDeRole(d, sujets, date));
	return o.length ? o[((decalage % o.length) + o.length) % o.length] : null;
};

export const illustrationDuJour = (d: DonneesIllustrations, j: JourIllustre) => choisir(d, sujetsDuJour(d, j), j.date);

/** Les écrans d'un même jour, chacun à son rang : aucun ne montre l'œuvre d'un autre. */
const RANGS = { jour: 0, matin: 1, soir: 2, communion: 3, accueil: 4, meditation: 5, spirituelle: 6, office: 7 } as const;
export type Ecran = keyof typeof RANGS;
const PRATIQUES: Record<string, Ecran> = { 'prog:priere-du-matin': 'matin', 'prog:priere-du-soir': 'soir' };

/**
 * Les œuvres du jour dans l'ordre où les écrans se les partagent : celles de la fête, puis, quand elle n'en a pas assez
 * pour tous, celles du temps et de la dévotion du jour de la semaine. La première est celle d'Aujourd'hui.
 */
export function oeuvresDuJour(d: DonneesIllustrations, j: JourIllustre): Oeuvre[] {
	const suite = [sujetsDuJour(d, j), premiere(d.temps, j) ?? [], premiere(d.semaine, j) ?? []].flatMap((sujets) =>
		aTourDeRole(d, sujets, j.date)
	);
	return [...new Set(suite)];
}

export function illustrationDeLEcran(d: DonneesIllustrations, ecran: Ecran, j: JourIllustre): Oeuvre | null {
	const o = oeuvresDuJour(d, j);
	return o.length ? o[RANGS[ecran] % o.length] : null;
}

/** L'œuvre d'une carte de communion ; null les jours du Saint-Sacrement, où la carte garde son propre retable. */
export const oeuvreDeLaCarte = (d: DonneesIllustrations, genre: 'communion' | 'spirituelle', j: JourIllustre): Oeuvre | null =>
	sujetsDuJour(d, j).includes('eucharistie') ? null : illustrationDeLEcran(d, genre, j);
export const RETABLES = {
	communion: { base: 'rubens', image: '/communion/rubens-ostensoir.jpg' },
	spirituelle: { base: 'lombardo', image: '/communion/lombardo-inscription.jpg' }
};

/** Le saint ou la fête du jour, seulement s'il existe une image de lui. */
export function illustrationDuSaint(d: DonneesIllustrations, j: JourIllustre): Oeuvre | null {
	const s = sujetsDeLaFete(d, j);
	return s && choisir(d, s, j.date, -1);
}

/** Une œuvre de ces sujets, autre que celles des écrans du jour s'il en reste. */
export function choisirAPart(d: DonneesIllustrations, sujets: string[], j: JourIllustre): Oeuvre | null {
	const prises = new Set(oeuvresDuJour(d, j).slice(0, Object.keys(RANGS).length));
	return choisir({ ...d, oeuvres: d.oeuvres.filter((o) => !prises.has(o)) }, sujets, j.date) ?? choisir(d, sujets, j.date);
}

/** Une pratique du programme : les sujets que la fête lui donne, sinon ses sujets propres, sinon ceux du jour. */
export function illustrationDePage(
	d: DonneesIllustrations,
	id: string,
	sousTitre: string | undefined,
	j: JourIllustre,
	titre = ''
): Oeuvre | null {
	const p = d.pages[id];
	const propres = d.titres_de_fete?.[titre] ?? (Array.isArray(p) ? p : p?.[sousTitre ?? '']);
	if (propres) return choisirAPart(d, propres, j);
	return PRATIQUES[id] ? illustrationDeLEcran(d, PRATIQUES[id], j) : choisirAPart(d, sujetsDuJour(d, j), j);
}

/** Le mois : la même image du premier au dernier jour, une autre l'année suivante. */
export function illustrationDuMois(d: DonneesIllustrations, an: number, mois: number): Oeuvre | null {
	const o = preferees(
		d,
		(d.mois[mois] ?? []).flatMap((s) => d.oeuvres.filter((x) => x.sujets.includes(s)))
	);
	return o.length ? o[an % o.length] : null;
}

export type Breviaire = 'sacre-coeur' | 'romain' | 'parvum';
/**
 * L'œuvre d'une heure de l'office : la scène que les livres d'heures donnent à cette heure (Heures de la Vierge pour
 * l'Officium parvum, Heures de la Passion pour le Petit bréviaire du Sacré-Cœur) ; au Bréviaire romain, les autres œuvres
 * de la fête ou du saint, puis celles du temps, du jour de la semaine et du mois, une par heure. Jamais celle d'Aujourd'hui, et de
 * préférence aucune de celles des autres écrans. Toutes en hauteur : la page ne bouge pas quand on change d'heure.
 */
export function oeuvreDeLHeure(d: DonneesIllustrations, breviaire: Breviaire, heure: string, j: JourIllustre): Oeuvre | null {
	if (breviaire !== 'romain') return aPart(d, d.heures[breviaire][heure] ?? [], j);
	const suite = autresDuJour(d, j);
	const rang = Math.max(
		0,
		HEURES_CANONIALES.findIndex((h) => h.cle === heure)
	);
	return suite.length ? suite[rang % suite.length] : null;
}

/** En hauteur, et autre que celle d'Aujourd'hui. */
const convient = (duJour: Oeuvre[]) => (o: Oeuvre) => o !== duJour[0] && o.l <= o.h * 1.15;

/** L'œuvre du jour parmi celles de ces sujets : jamais celle d'Aujourd'hui, de préférence aucune de celles des autres écrans. */
function aPart(d: DonneesIllustrations, sujets: string[], j: JourIllustre): Oeuvre | null {
	const duJour = oeuvresDuJour(d, j);
	const ecrans = new Set(duJour.slice(0, RANGS.office));
	const possibles = aTourDeRole({ ...d, oeuvres: d.oeuvres.filter(convient(duJour)) }, sujets, j.date);
	return possibles.find((o) => !ecrans.has(o)) ?? possibles[0] ?? null;
}

/** Les œuvres du jour que les écrans laissent : la fête ou le saint, puis le temps, le jour de la semaine et le mois. */
function autresDuJour(d: DonneesIllustrations, j: JourIllustre): Oeuvre[] {
	const duJour = oeuvresDuJour(d, j);
	const ecrans = new Set(duJour.slice(0, RANGS.office));
	const fete = aTourDeRole(d, sujetsDeLaFete(d, j) ?? [], j.date);
	const autres = [...duJour, ...aTourDeRole(d, d.mois[Number(j.date.slice(5, 7))] ?? [], j.date)];
	return [...new Set([...fete, ...autres.filter((o) => !ecrans.has(o)), ...autres])].filter(convient(duJour));
}

/** Les pages de Lecture sans sujet à elles, à la suite des heures du Bréviaire romain. */
const PAGES_DU_JOUR = ['lecture', 'spirituel', 'recueil'];
/**
 * L'œuvre d'une page de Lecture. `sujets` : des listes par ordre de préférence, la première qui a une œuvre l'emporte ;
 * aucune : une autre œuvre du jour. Jamais celle d'Aujourd'hui. `rang` : la place de la page dans son livre (question de
 * la Somme, jour d'un mois), pour que deux pages voisines n'aient pas la même image.
 */
export function oeuvreDeLecture(
	d: DonneesIllustrations,
	sujets: string[][],
	j: JourIllustre,
	page = 'lecture',
	rang?: number
): Oeuvre | null {
	for (const s of sujets) {
		if (rang === undefined) {
			const o = aPart(d, s, j);
			if (o) return o;
			continue;
		}
		const possibles = d.oeuvres.filter((o) => o.sujets.some((x) => s.includes(x))).filter(convient(oeuvresDuJour(d, j)));
		if (possibles.length) return possibles[rang % possibles.length];
	}
	const suite = autresDuJour(d, j);
	return suite.length ? suite[(HEURES_CANONIALES.length + Math.max(0, PAGES_DU_JOUR.indexOf(page))) % suite.length] : null;
}

/** Un passage de l'Écriture : la scène qu'il raconte quand elle est sûre, puis l'auteur sacré ou la figure du livre. */
export function sujetsDuPassage(d: DonneesIllustrations, r: Ref): string[][] {
	const scenes = Object.entries(d.lectures.episodes).filter(([ref]) => {
		const e = lireRef(ref)!;
		return e.livre === r.livre && e.chapitre === r.chapitre && (!r.de || (e.de! <= (r.a ?? r.de) && e.a! >= r.de));
	});
	return [...scenes.map(([, s]) => s), ...(d.lectures.livres[r.livre] ?? []).map((s) => [s])];
}

/** Une question de la Somme : son sujet s'il est clair, sinon saint Thomas. */
export const sujetsDeLaSomme = (d: DonneesIllustrations, question: number): string[][] => [
	d.lectures.somme.questions[question] ?? d.lectures.somme.defaut,
	d.lectures.somme.defaut
];

/** Une entrée d'un recueil (« T:Quad6-5 », « D:12-26 », « O:Sancti/07-25 »…) : son jour ou son mystère, puis le livre. */
export function sujetsDuRecueil(d: DonneesIllustrations, recueil: string, cle?: string | null): string[][] {
	const r = d.lectures.recueils;
	const c = cle ?? '';
	const regle = [...(r.propres[recueil] ?? []), ...r.cles].find((x) => new RegExp(x.cle).test(c))?.sujets;
	const jour = /^(?:D:|O:Sancti\/)(\d\d-\d\d)$/.exec(c)?.[1];
	// après la Pentecôte, la dévotion du jour de la semaine, comme sur Aujourd'hui (le 4 janvier 1970 est un dimanche)
	const n = /^T:Pent\d+-(\d)$/.exec(c)?.[1];
	const semaine = n && premiere(d.semaine, { date: `1970-01-${String(4 + Number(n)).padStart(2, '0')}` });
	return [regle ?? (jour && r.jours[jour]), semaine, r.sujets[recueil]].filter((x): x is string[] => !!x);
}

const sansAccents = (t: string) =>
	t
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/’/g, "'")
		.replace(/-/g, ' ')
		.replace(/œ/g, 'oe')
		.replace(/æ/g, 'ae')
		.replace(/\bs\. /g, 'saint ')
		.replace(/\bste /g, 'sainte ')
		.replace(/\bn\. d\. /g, 'notre dame ');

/** Ce qui a donné son œuvre à une prière, du plus sûr au plus général. */
export type AccordDePriere = 'propre' | 'titre' | 'saint' | 'objet' | 'livre' | 'jour';
/**
 * Les sujets d'une prière : sa table propre ; le mystère que dit son titre ; le saint à qui elle s'adresse (sans image de
 * lui, la Toussaint, jamais un autre saint) ; sa dimension « objet », seulement relue (`objets` : sans les valeurs
 * devinées) ; l'ouvrage. Rien : l'œuvre du jour.
 */
export function sujetsDeLaPriere(
	d: DonneesIllustrations,
	priere: { id: string; titre: string },
	objets: string[]
): { par: AccordDePriere; sujets: string[] } {
	const r = d.prieres;
	if (r.propres[priere.id]) return { par: 'propre', sujets: r.propres[priere.id] };
	const titre = sansAccents(priere.titre);
	const selon = (regles: { titre: string; sujets: string[] }[], dans: string) => regles.find((x) => new RegExp(x.titre).test(dans))?.sujets;
	const mystere = selon(r.titres, titre);
	if (mystere) return { par: 'titre', sujets: mystere };
	// les parenthèses disent l'auteur ou l'ouvrage, pas le destinataire
	const nu = titre.replace(/ ?\(.*?\)/g, '');
	const nom = new RegExp(r.adresse).exec(nu);
	if (nom) {
		const reste = nu.slice(nom[0].length);
		return { par: 'saint', sujets: r.saints.find((x) => new RegExp(`^(?:${x.nom})(?=${r.apres})`).test(reste))?.sujets ?? ['toussaint'] };
	}
	const suite = selon(r.suite, nu);
	if (suite) return { par: 'titre', sujets: suite };
	const objet = r.objets.find((x) => x.objets.every((o) => objets.includes(o)));
	if (objet) return { par: 'objet', sujets: objet.sujets };
	const livre = Object.keys(r.livres).find((x) => priere.id.startsWith(x));
	return livre ? { par: 'livre', sujets: r.livres[livre] } : { par: 'jour', sujets: [] };
}

/**
 * L'œuvre d'une prière ouverte (`cle` : son identifiant) : parmi celles de ses sujets, une autre chaque jour, et le plus
 * souvent une autre que sa voisine ; en direction grecque ou française, d'abord les siennes. En hauteur, jamais celle d'Aujourd'hui.
 * Aucune œuvre de ces sujets : une autre œuvre du jour.
 */
export function oeuvreDePriere(d: DonneesIllustrations, sujets: string[], cle: string, j: JourIllustre): Oeuvre | null {
	const possibles = preferees(d, avecSujets(d, sujets).filter(convient(oeuvresDuJour(d, j))));
	const suite = possibles.length ? possibles : autresDuJour(d, j);
	let rang = 0;
	for (const c of cle) rang = (rang * 31 + c.charCodeAt(0)) % 1_000_003;
	return suite.length ? suite[(rang + Math.round(Date.parse(j.date + 'T12:00:00Z') / 864e5)) % suite.length] : null;
}

/** Une dévotion : les sujets de sa page au programme, sinon ce que dit son titre, sinon ceux de sa première prière. */
export function sujetsDeLaDevotion(
	d: DonneesIllustrations,
	p: { id: string; titre: string },
	priere?: { id: string; titre: string }
): string[] {
	const page = d.pages[p.id];
	if (Array.isArray(page)) return page;
	const { par, sujets } = sujetsDeLaPriere(d, p, []);
	return par === 'jour' && priere ? sujetsDeLaPriere(d, priere, []).sujets : sujets;
}
