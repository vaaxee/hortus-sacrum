/**
 * Illustrations anciennes (docs/conception/ILLUSTRATIONS_2026-12-24.md) : quelle œuvre montrer un jour donné, sur une page
 * donnée. Données : data/programme/illustrations.json ; conditions : le vocabulaire `Quand` du programme. Fonctions pures :
 * même date et même jour liturgique → même image. Les images ne changent rien à la liste du jour.
 */
import type { Direction } from './apparence.ts';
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
	/** Point à garder au milieu quand l'image est recadrée, en % de la largeur et de la hauteur (sinon CENTRE). */
	centre?: [number, number];
	/** Trop haute, trop large ou ronde : l'arche lui couperait une croix ou une tête ; elle garde sa niche. */
	niche?: true;
	/** Écart des teintes du fichier livré, mesuré par construire.py : 0 pour une image en un ton. */
	couleur: number;
	/** Fond d'or : passe d'abord en direction grecque. */
	or?: true;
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
	/** Office → heure → sujets, à la manière des livres d'heures ; le Bréviaire romain n'y est pas : il suit le jour. */
	heures: Record<'parvum' | 'sacre-coeur', Record<string, string[]>>;
	oeuvres: Oeuvre[];
	/** Fonds d'or montrés seulement en direction grecque (selonDirection) : la direction latine les ignore. */
	grecques: Oeuvre[];
	/** Posé par selonDirection : pour chaque sujet, ses fonds d'or d'abord. */
	orDAbord?: true;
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
 * s'ajoutent, et pour chaque sujet les fonds d'or passent d'abord ; un sujet qui n'en a pas garde l'œuvre commune.
 */
const grecques = new WeakMap<DonneesIllustrations, DonneesIllustrations>();
export function selonDirection(d: DonneesIllustrations, direction: Direction): DonneesIllustrations {
	if (direction !== 'grecque') return d;
	let g = grecques.get(d);
	if (!g) {
		g = { ...d, oeuvres: [...d.oeuvres, ...d.grecques.map((o) => ({ ...o, or: true as const }))], orDAbord: true };
		grecques.set(d, g);
	}
	return g;
}

export const fichier = (o: Oeuvre) => `/illustrations/${o.id}.webp`;
/** Le même, en grand : chargé seulement là où l'image est montrée en grand (hors du téléchargement d'avance). */
export const fichierGrand = (o: Oeuvre) => `/oeuvres/${o.id}.webp`;
export const srcset = (o: Oeuvre) => (o.grand[0] > o.l ? `${fichier(o)} ${o.l}w, ${fichierGrand(o)} ${o.grand[0]}w` : undefined);
const CENTRE = [50, 30];
/** Cadrage d'une image qui remplit son cadre, en `object-position`. */
export const cadrage = (o: Oeuvre) => (o.centre ?? CENTRE).map((x) => `${x}%`).join(' ');
export const credit = (o: Oeuvre) => `${o.auteur}, ${o.date}`;

const premiere = (regles: Regle[], j: JourIllustre) => regles.find((r) => vaut(r.quand, j))?.sujets;

/** Sujets de la fête ou du saint du jour ; null les jours qui n'ont pas d'image à eux. */
export const sujetsDeLaFete = (d: DonneesIllustrations, j: JourIllustre): string[] | null => premiere(d.fetes, j) ?? null;

/** Sujets du jour : la fête, sinon le temps liturgique, sinon la dévotion du jour de la semaine. */
export const sujetsDuJour = (d: DonneesIllustrations, j: JourIllustre): string[] =>
	sujetsDeLaFete(d, j) ?? premiere(d.temps, j) ?? premiere(d.semaine, j) ?? [];

const avecSujets = (d: DonneesIllustrations, sujets: string[]) => [
	...new Set(sujets.flatMap((s) => d.oeuvres.filter((x) => x.sujets.includes(s))))
];
/** Celles parmi lesquelles on choisit une seule image : en direction grecque, les fonds d'or s'il y en a. */
const preferees = (d: DonneesIllustrations, o: Oeuvre[]) => {
	const or = d.orDAbord ? o.filter((x) => x.or) : [];
	return or.length ? or : o;
};

/** Les œuvres de ces sujets, dans l'ordre où elles passent à partir de cette date : une autre en tête chaque jour. */
function aTourDeRole(d: DonneesIllustrations, sujets: string[], date: string): Oeuvre[] {
	const tourner = (o: Oeuvre[]) => {
		const rang = o.length && Math.round(Date.parse(date + 'T12:00:00Z') / 864e5) % o.length;
		return [...o.slice(rang), ...o.slice(0, rang)];
	};
	const o = avecSujets(d, sujets);
	const tete = preferees(d, o);
	return tete === o ? tourner(o) : [...tourner(tete), ...tourner(o.filter((x) => !x.or))];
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

/** Une pratique du programme : ses sujets propres, sinon ceux du jour. */
export function illustrationDePage(d: DonneesIllustrations, id: string, sousTitre: string | undefined, j: JourIllustre): Oeuvre | null {
	const p = d.pages[id];
	const propres = Array.isArray(p) ? p : p?.[sousTitre ?? ''];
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
	const duJour = oeuvresDuJour(d, j);
	const convient = (o: Oeuvre) => o !== duJour[0] && o.l <= o.h * 1.15;
	const ecrans = new Set(duJour.slice(0, RANGS.office));
	if (breviaire !== 'romain') {
		const possibles = aTourDeRole({ ...d, oeuvres: d.oeuvres.filter(convient) }, d.heures[breviaire][heure] ?? [], j.date);
		return possibles.find((o) => !ecrans.has(o)) ?? possibles[0] ?? null;
	}
	const fete = aTourDeRole(d, sujetsDeLaFete(d, j) ?? [], j.date);
	const mois = aTourDeRole(d, d.mois[Number(j.date.slice(5, 7))] ?? [], j.date);
	const autres = [...duJour, ...mois];
	const suite = [...new Set([...fete, ...autres.filter((o) => !ecrans.has(o)), ...autres])].filter(convient);
	const rang = Math.max(
		0,
		HEURES_CANONIALES.findIndex((h) => h.cle === heure)
	);
	return suite.length ? suite[rang % suite.length] : null;
}
