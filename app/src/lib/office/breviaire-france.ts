/**
 * Mémoires du propre de France dans les heures du Bréviaire romain (docs/conception/PROPRE_DE_FRANCE.md). Les heures livrées
 * suivent le calendrier universel ; ici s'ajoute, à sa place, la mémoire qu'un propre imprimé donne pour ce jour même :
 * vêpres de la veille, IXe leçon, Laudes, vêpres. Une mémoire sans livre qui règle le cas n'est pas posée.
 */
import type { Jour } from '../calendrier.ts';
import { memoiresDeFrance } from '../propre-de-france.ts';
import type { HeureFr } from './hugueny-fr.ts';

export interface MemoireDeFrance {
	fete: string;
	nom: string;
	/** L'office du jour pour lequel le livre donne cette règle. */
	avec: string;
	source: { ouvrage: string; edition: string; page: string; url: string; note?: string };
	/** Français d'un livre ancien, ligne latine → ligne française ; le Commun est déjà dans Hugueny (hugueny-fr.ts). */
	francais?: { source: MemoireDeFrance['source']; lignes: Record<string, string> };
	veille?: string;
	lecon9?: string;
	laudes?: string;
	vepres?: string;
}
/** Le français d'une heure, avec celui des mémoires posées. */
export function avecLeFrancais(h: HeureFr | null | undefined, memoires: MemoireDeFrance[] = []): HeureFr | null | undefined {
	if (!memoires.some((m) => m.francais)) return h;
	return { apres: {}, strophes: [], ...h, lignes: Object.assign({}, h?.lignes, ...memoires.map((m) => m.francais?.lignes)) };
}

type JourLu = Pick<Jour, 'date' | 'office' | 'rang' | 'commemoraisons' | 'universel'>;

let memoires: Promise<MemoireDeFrance[]> | null = null;
/** Les mémoires sourcées ; sans réseau ni copie, aucune, et la demande suivante réessaie. */
export function chargerMemoires(fetchFn: typeof fetch = fetch): Promise<MemoireDeFrance[]> {
	memoires ??= fetchFn('/data/office/breviaire-france/memoires.json')
		.then((r) => (r.ok ? (r.json() as Promise<{ memoires: MemoireDeFrance[] }>) : Promise.reject(new Error('absent'))))
		.then((d) => d.memoires)
		.catch(() => ((memoires = null), []));
	return memoires;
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
