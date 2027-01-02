/**
 * Propre de France dans les heures du Bréviaire romain (docs/conception/PROPRE_DE_FRANCE.md). Les heures livrées suivent le
 * calendrier universel. Ici s'ajoute, à sa place, la mémoire qu'un propre imprimé donne pour ce jour même : vêpres de la veille,
 * IXe leçon, Laudes, vêpres ; une mémoire sans livre qui règle le cas n'est pas posée. Un office entier (sainte Jeanne d'Arc)
 * a ses propres fichiers, pour sa veille et pour son jour : engine/office/breviaire_france.py.
 */
import type { Jour } from '../calendrier.ts';
import { memoiresDeFrance, officeAVenir } from '../propre-de-france.ts';
import type { HeureFr } from './hugueny-fr.ts';

interface Livre {
	ouvrage: string;
	edition: string;
	page: string;
	url: string;
	note?: string;
}
/** Français d'un livre ancien, ligne latine → ligne française ; le Commun est déjà dans Hugueny (hugueny-fr.ts). */
interface Francais {
	source: Livre;
	lignes: Record<string, string>;
	strophes?: HeureFr['strophes'];
	/** Ce que le livre dit autrement à cette heure (« tierce »). */
	heures?: Record<string, Record<string, string>>;
}

/** Un office entier : son latin est dans les fichiers du jour et de la veille. */
export interface OfficeDeFrance {
	/** `fete_propre` du calendrier. */
	fete: string;
	nom: string;
	source: Livre;
	francais?: Francais;
}

export interface MemoireDeFrance {
	fete: string;
	nom: string;
	/** L'office du jour pour lequel le livre donne cette règle. */
	avec: string;
	source: Livre;
	francais?: Francais;
	veille?: string;
	lecon9?: string;
	laudes?: string;
	vepres?: string;
}
/** Le français d'une heure, avec celui de ce que la France y met. */
export function avecLeFrancais(
	h: HeureFr | null | undefined,
	deFrance: { francais?: Francais }[] = [],
	heure = ''
): HeureFr | null | undefined {
	const livres = deFrance.flatMap((m) => m.francais ?? []);
	if (!livres.length) return h;
	return {
		apres: h?.apres ?? {},
		strophes: [...livres.flatMap((f) => f.strophes ?? []), ...(h?.strophes ?? [])],
		lignes: Object.assign({}, h?.lignes, ...livres.flatMap((f) => [f.lignes, f.heures?.[heure]]))
	};
}

type JourLu = Pick<Jour, 'date' | 'office' | 'rang' | 'commemoraisons' | 'universel' | 'fete_propre'>;

const gardes = new Map<string, Promise<unknown>>();
/** Un fichier de data/office/breviaire-france ; sans réseau ni copie, rien, et la demande suivante réessaie. */
function charger<T>(nom: string, fetchFn: typeof fetch): Promise<T | null> {
	if (!gardes.has(nom)) {
		const p = fetchFn(`/data/office/breviaire-france/${nom}.json`)
			.then((r) => (r.ok ? r.json() : Promise.reject(new Error('absent'))))
			.catch(() => (gardes.delete(nom), null));
		gardes.set(nom, p);
	}
	return gardes.get(nom) as Promise<T | null>;
}
/** Les mémoires sourcées. */
export const chargerMemoires = async (fetchFn: typeof fetch = fetch) =>
	(await charger<{ memoires: MemoireDeFrance[] }>('memoires', fetchFn))?.memoires ?? [];

/**
 * L'office entier que la France fait ce jour-là, ou dont les vêpres commencent ce soir, s'il est transcrit ; `fichier` : ses heures
 * pour cette date, dans la même forme que celles de l'universel.
 */
export async function officeDeFrance<F>(
	annee: number,
	date: string,
	jour: JourLu | undefined,
	demain: JourLu | undefined,
	fetchFn: typeof fetch = fetch
): Promise<{ office: OfficeDeFrance; fichier: F } | null> {
	const fete = [jour, demain].find(officeAVenir)?.fete_propre;
	if (!fete) return null;
	const office = (await charger<{ offices: OfficeDeFrance[] }>('offices', fetchFn))?.offices.find((o) => o.fete === fete);
	const fichier = office && (await charger<F>(`${annee}-${annee + 1}/${date.slice(5)}`, fetchFn));
	return office && fichier ? { office, fichier } : null;
}

/** La mémoire que la France ajoute ce jour, si le livre la règle avec cet office. */
const celleDu = (j: JourLu | undefined, livrees: MemoireDeFrance[]) =>
	j && livrees.find((m) => j.date.endsWith(m.fete) && j.office === m.avec && memoiresDeFrance(j).includes(m.nom));

/** Après l'oraison du jour, avant les autres mémoires. */
function apresLOraison(heure: string[], memoire?: string): string[] {
	const i = heure.findIndex((p) => p.startsWith('### Oratio'));
	return memoire && i >= 0 ? heure.toSpliced(i + 1, 0, memoire) : heure;
}
/** La IXe leçon de la mémoire remplace celle de l'octave ou de la férie. */
function neuviemeLecon(matines: string[], lecon?: string): string[] {
	const i = matines.findIndex((p) => p.startsWith('### Lectio 9'));
	return lecon && matines[i + 1]?.startsWith('[r]Commemoratio:') ? matines.with(i + 1, lecon) : matines;
}

export interface Posees {
	heures: string[][];
	/** Les mémoires posées ce jour et aux vêpres de la veille, pour dire leur livre. */
	memoires: MemoireDeFrance[];
}
/** Pose les mémoires du jour et celle du lendemain sur les huit heures (Matines, Laudes, …, vêpres, Complies). */
export function poserMemoires(
	heures: string[][],
	jour: JourLu | undefined,
	demain: JourLu | undefined,
	livrees: MemoireDeFrance[]
): Posees {
	const [ici, apres] = [celleDu(jour, livrees), celleDu(demain, livrees)];
	const posees = heures.map((h, i) => {
		if (i === 0) return neuviemeLecon(h, ici?.lecon9);
		if (i === 1) return apresLOraison(h, ici?.laudes);
		if (i === 6) return apresLOraison(h, ici?.vepres ?? apres?.veille);
		return h;
	});
	return { heures: posees, memoires: [ici, apres].filter((m) => !!m) };
}
