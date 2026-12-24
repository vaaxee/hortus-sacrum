/**
 * Illustrations anciennes (docs/conception/ILLUSTRATIONS_2026-12-24.md) : quelle œuvre montrer un jour donné, sur une page
 * donnée. Données : data/programme/illustrations.json ; conditions : le vocabulaire `Quand` du programme. Fonctions pures :
 * même date et même jour liturgique → même image. Les images ne changent rien à la liste du jour.
 */
import type { Quand } from './programme/types.ts';
import { vaut } from './programme/quand.ts';

export interface Oeuvre {
	id: string;
	/** En couleur seulement : ni gravure, ni grisaille. */
	genre: 'tableau' | 'enluminure';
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
	/** Écart des teintes du fichier livré, mesuré par construire.py : 0 pour une image en un ton. */
	couleur: number;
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
	oeuvres: Oeuvre[];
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

export const fichier = (o: Oeuvre) => `/illustrations/${o.id}.webp`;
export const credit = (o: Oeuvre) => `${o.auteur}, ${o.date}`;

const premiere = (regles: Regle[], j: JourIllustre) => regles.find((r) => vaut(r.quand, j))?.sujets;

/** Sujets de la fête ou du saint du jour ; null les jours qui n'ont pas d'image à eux. */
export const sujetsDeLaFete = (d: DonneesIllustrations, j: JourIllustre): string[] | null => premiere(d.fetes, j) ?? null;

/** Sujets du jour : la fête, sinon le temps liturgique, sinon la dévotion du jour de la semaine. */
export const sujetsDuJour = (d: DonneesIllustrations, j: JourIllustre): string[] =>
	sujetsDeLaFete(d, j) ?? premiere(d.temps, j) ?? premiere(d.semaine, j) ?? [];

/**
 * Une œuvre parmi celles de ces sujets : une autre chaque jour, à tour de rôle.
 * `decalage` : pour que deux pages du même jour ne montrent pas la même, quand le sujet en a plusieurs.
 */
export function choisir(d: DonneesIllustrations, sujets: string[], date: string, decalage = 0): Oeuvre | null {
	const o = sujets.flatMap((s) => d.oeuvres.filter((x) => x.sujets.includes(s)));
	const uniques = [...new Set(o)];
	if (!uniques.length) return null;
	const rang = Math.round(Date.parse(date + 'T12:00:00Z') / 864e5) + decalage;
	return uniques[((rang % uniques.length) + uniques.length) % uniques.length];
}

export const illustrationDuJour = (d: DonneesIllustrations, j: JourIllustre, decalage = 0) =>
	choisir(d, sujetsDuJour(d, j), j.date, decalage);

/** Le saint ou la fête du jour, seulement s'il existe une image de lui. */
export function illustrationDuSaint(d: DonneesIllustrations, j: JourIllustre, decalage = 0): Oeuvre | null {
	const s = sujetsDeLaFete(d, j);
	return s && choisir(d, s, j.date, decalage);
}

/** Une pratique du programme : ses sujets propres, sinon ceux du jour. */
export function illustrationDePage(d: DonneesIllustrations, id: string, sousTitre: string | undefined, j: JourIllustre): Oeuvre | null {
	const p = d.pages[id];
	const propres = Array.isArray(p) ? p : p?.[sousTitre ?? ''];
	return choisir(d, propres ?? sujetsDuJour(d, j), j.date, 1);
}

/** Le mois : la même image du premier au dernier jour, une autre l'année suivante. */
export function illustrationDuMois(d: DonneesIllustrations, an: number, mois: number): Oeuvre | null {
	const o = (d.mois[mois] ?? []).flatMap((s) => d.oeuvres.filter((x) => x.sujets.includes(s)));
	return o.length ? o[an % o.length] : null;
}
