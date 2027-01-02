/**
 * Données réelles pour les tests du programme (Node seulement) : programme, textes (sources et livret), calendrier
 * 2026-2027 et plan de l'année tel que l'app l'importe.
 */
import { readFileSync } from 'node:fs';
import { avecFetes, type Jour } from '../calendrier.ts';
import { avecFrance } from '../propre-de-france.ts';
import { pratiquesDuPlan } from '../plan.ts';
import { pieceVersTexte } from '../livret.ts';
import type { Pratique, Texte } from '../types.ts';
import { dimensionsEffectives } from '../dimensions.ts';
import type { ClassementTexte, Cycles, Programme, Vocabulaire } from './types.ts';

const lire = <T>(chemin: string): T => JSON.parse(readFileSync(new URL(`../../../../data/${chemin}`, import.meta.url), 'utf-8')) as T;

export const PROGRAMME = lire<Programme>('programme/programme.json');

const sources = lire<{ pieces: Texte[] }>('prieres/sources.json').pieces;
const livret = lire<{ pieces: Parameters<typeof pieceVersTexte>[0][] }>('prieres/jardin.json').pieces.map(pieceVersTexte);
export const TEXTES = new Map<string, Texte>([...livret, ...sources].map((t) => [t.id, t]));
export const corps = (id: string) => TEXTES.get(id)?.corps;

/** Une année liturgique (« 2028-2029 »), lue comme dans l'app (calendrier.ts). */
export const calendrierDe = (annee: string): Jour[] => avecFetes(lire<Jour[]>(`calendar/${annee}.json`));
export const CALENDRIER = calendrierDe('2026-2027');
/** La même année avec le propre de France, jointe comme le fait scripts/seed.mjs. */
export const calendrierDeFrance = (annee: string): Jour[] => {
	const { jours } = lire<{ jours: Record<string, Partial<Jour>> }>(`calendar-france/${annee}.json`);
	return avecFetes(
		avecFrance(
			lire<Jour[]>(`calendar/${annee}.json`).map((j) => ({ ...j, france: jours[j.date] })),
			true
		)
	);
};

/** Plan importé comme le fait l'app (importerPlan). */
export const planDe = (annee: Jour[]): Pratique[] =>
	pratiquesDuPlan(annee, [...TEXTES.values()]).map((b) => ({ ...b, creeLe: '', modifieLe: '' }));
/** Plan de l'année liturgique 2026-2027. */
export const PLAN = planDe(CALENDRIER);

// lot « Dimensions » : vocabulaire, cycles, classement des textes (comme dans l'app : dimensions.ts)
export const VOCABULAIRE = lire<Vocabulaire>('programme/dimensions.json');
export const CYCLES = lire<Cycles>('programme/cycles.json');
export const CLASSEMENTS = lire<{ textes: Record<string, ClassementTexte> }>('prieres/dimensions-textes.json').textes;
export const dimensions = (id: string) => {
	const t = TEXTES.get(id);
	return t ? dimensionsEffectives(t, CLASSEMENTS[id]).valeurs : undefined;
};
