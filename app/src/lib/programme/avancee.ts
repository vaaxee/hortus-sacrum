/**
 * Où en est la journée, hors de l'écran Aujourd'hui : le même compte (compte.ts) pour le rappel du soir et pour les perles
 * du médaillon de la barre du bas.
 */
import { jourDu, type Jour } from '../calendrier.ts';
import { db } from '../db.ts';
import { combatDuJour, type CombatExamen } from '../examen/carnet.ts';
import { lirePratiques } from '../jardin.ts';
import { lireReponses, reponsesDuJour, type ProfilReponses } from '../reponses.ts';
import { seuilDu } from '../seuil.ts';
import type { Coche, Fait, FetePerso, Pratique, Texte } from '../types.ts';
import { chargerProgramme } from './charger.ts';
import { compterLesCoches, decompte, lignesAuRang, recitationsFaites } from './compte.ts';
import { journee } from './journee.ts';
import { etatDesLectures } from './lectures.ts';
import { datesDuProfil } from './quand.ts';
import type { Ligne, Programme, ReglageProgramme } from './types.ts';

export interface Avancee {
	faits: number;
	total: number;
}

export interface BaseDuJour {
	programme: Programme | null;
	jour?: Jour;
	pratiques: Pratique[];
	reglages: ReglageProgramme[];
	fetes: FetePerso[];
	textes: Texte[];
	examens: CombatExamen[];
	reponses?: ProfilReponses;
}

const cochesEtFaits = (date: string): Promise<[Coche[], Fait[]]> =>
	Promise.all([db.coches.where('date').equals(date).toArray(), db.faits.where('date').equals(date).toArray()]);

/** Compté comme sur Aujourd'hui (rang choisi compris) ; rien si l'app ne sait pas. */
export async function compterLaJournee(date: string, b: BaseDuJour): Promise<Avancee | undefined> {
	if (!b.programme || !b.textes.length) return undefined;
	const [coches, faits] = await cochesEtFaits(date);
	const parId = new Map(b.textes.filter((t) => !t.supprimeLe).map((t) => [t.id, t.corps]));
	const corps = (id: string) => parId.get(id);
	const jr = journee(b.programme, {
		jour: b.jour ?? { date },
		pratiques: b.pratiques,
		corps,
		reglages: b.reglages,
		profil: datesDuProfil(b.fetes),
		examenActif: !!combatDuJour(b.examens, date),
		reponses: reponsesDuJour(b.reponses, date)
	});
	const n = compterLesCoches(coches);
	const plan = new Set(b.pratiques.map((p) => p.id));
	const dits = new Set(faits.map((f) => f.pratiqueId));
	return decompte(
		lignesAuRang(jr, b.pratiques, seuilDu(date)),
		(l: Ligne) => recitationsFaites(l, plan, dits, n),
		etatDesLectures(jr, n, corps)
	);
}

/** Le même compte, la base lue ici : tous les textes sont chargés, à ne demander que si Aujourd'hui ne l'a pas déjà donné. */
export async function avanceeDuJour(date: string): Promise<Avancee | undefined> {
	const [programme, jour, pratiques, reglages, fetes, textes, examens, reponses] = await Promise.all([
		chargerProgramme(),
		jourDu(date),
		lirePratiques(),
		db.programme.toArray(),
		db.fetes.toArray(),
		db.textes.toArray(),
		db.examens.toArray() as Promise<CombatExamen[]>,
		lireReponses()
	]);
	return compterLaJournee(date, { programme, jour, pratiques, reglages, fetes, textes, examens, reponses });
}

/** Ce qui est coché ce jour-là, en une chaîne : dit si un compte déjà fait vaut encore. */
export const empreinte = (coches: Pick<Coche, 'elementId'>[], faits: Pick<Fait, 'pratiqueId'>[]): string =>
	[...coches.map((c) => `c:${c.elementId}`), ...faits.map((f) => `f:${f.pratiqueId}`)].sort().join('|');

export const empreinteDuJour = async (date: string): Promise<string> => empreinte(...(await cochesEtFaits(date)));

export const PERLES = 12;
/** Perles dorées du médaillon : la première dès la première prière, la dernière seulement quand tout est dit. */
export function perles({ faits, total }: Avancee): number {
	if (total <= 0 || faits <= 0) return 0;
	if (faits >= total) return PERLES;
	return Math.min(PERLES - 1, Math.max(1, Math.round((PERLES * faits) / total)));
}
