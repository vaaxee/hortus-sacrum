/**
 * Où en est la journée : ses lignes au rang choisi, celles qui sont faites, « Lectures du jour » comptée pour une. Le même
 * compte pour Aujourd'hui et pour le rappel du soir. Fonctions pures.
 */
import { garde, rangPratique } from '../rangs.ts';
import type { Pratique, Rang } from '../types.ts';
import { recitations } from './bilan.ts';
import type { Journee, Ligne } from './types.ts';

/** Rang d'une ligne : celui de la pratique du plan, sinon celui du programme. */
export function rangDeLaLigne(l: Ligne, pratiques: Pratique[]): Rang {
	const p = pratiques.find((x) => x.id === l.id);
	return p ? rangPratique(p) : (l.rang ?? 'pia');
}

export const lignesAuRang = (jr: Journee | null, pratiques: Pratique[], seuil: Rang): Ligne[] =>
	(jr?.lignes ?? []).filter((l) => garde(rangDeLaLigne(l, pratiques), seuil));

/** Récitations faites d'une ligne (une pratique du plan se suit dans `faits`, les autres par leurs coches). */
export const recitationsFaites = (l: Ligne, pratiques: Set<string>, faits: Set<string>, coches: Record<string, number>): number =>
	pratiques.has(l.id) ? (faits.has(l.id) ? 1 : 0) : (coches[l.id] ?? 0);

export const compterLesCoches = (coches: { elementId: string }[]): Record<string, number> => {
	const n: Record<string, number> = {};
	for (const c of coches) n[c.elementId] = (n[c.elementId] ?? 0) + 1;
	return n;
};

export function decompte(
	lignes: Ligne[],
	faites: (l: Ligne) => number,
	lectures: { lues: number; total: number } | null
): { total: number; faits: number } {
	const avecLectures = !!lectures?.total;
	return {
		total: lignes.length + (avecLectures ? 1 : 0),
		faits: lignes.filter((l) => faites(l) >= recitations(l)).length + (avecLectures && lectures.lues === lectures.total ? 1 : 0)
	};
}
