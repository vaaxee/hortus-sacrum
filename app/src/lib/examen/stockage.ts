/**
 * Écritures de l'examen particulier dans la table `examens` (synchronisée : collection `examens`). La logique est dans
 * carnet.ts ; ici, seulement la lecture et l'écriture des combats, en une transaction quand plusieurs changent.
 */
import { db, nouvelId } from '../db.ts';
import { ajouter, commencer, noter, prolonger, terminer, type CombatExamen, type Moment, type Resolution } from './carnet.ts';

const maintenant = () => new Date().toISOString();

/** Commence un combat ; le combat en cours (s'il y en a) est archivé, jamais effacé. */
export async function commencerCombat(
	choix: { examenId: string; questions: number[]; resolution: Resolution; semaines?: number },
	aujourdhui: string
): Promise<CombatExamen> {
	return db.transaction('rw', db.examens, async () => {
		const tous = await db.examens.toArray();
		const { nouveau, archives } = commencer(tous, { ...choix, id: nouvelId() }, aujourdhui, maintenant());
		await db.examens.bulkPut([...archives, nouveau]);
		return nouveau;
	});
}

/** + ou − sur un compte du jour. */
export async function compter(id: string, date: string, moment: Moment, pas: 1 | -1): Promise<void> {
	await db.transaction('rw', db.examens, async () => {
		const c = await db.examens.get(id);
		if (c) await db.examens.put(ajouter(c, date, moment, pas, maintenant()));
	});
}

/** Saisie directe d'un compte (null l'efface). */
export async function fixerCompte(id: string, date: string, moment: Moment, valeur: number | null): Promise<void> {
	await db.transaction('rw', db.examens, async () => {
		const c = await db.examens.get(id);
		if (c) await db.examens.put(noter(c, date, moment, valeur, maintenant()));
	});
}

export async function terminerCombat(id: string, aujourdhui: string): Promise<void> {
	await db.transaction('rw', db.examens, async () => {
		const c = await db.examens.get(id);
		if (c) await db.examens.put(terminer(c, aujourdhui, maintenant()));
	});
}

/** Change la résolution ou les questions du combat en cours, sans toucher aux comptes. */
export async function prolongerCombat(id: string, aujourdhui: string): Promise<void> {
	await db.transaction('rw', db.examens, async () => {
		const c = await db.examens.get(id);
		if (c) await db.examens.put(prolonger(c, aujourdhui, maintenant()));
	});
}

export async function reglerCombat(
	id: string,
	reglage: { questions?: number[]; resolution?: Resolution; semaines?: number }
): Promise<void> {
	await db.transaction('rw', db.examens, async () => {
		const c = await db.examens.get(id);
		if (!c) return;
		const questions = reglage.questions ? [...new Set(reglage.questions)].sort((a, b) => a - b) : c.questions;
		await db.examens.put({
			...c,
			questions,
			resolution: reglage.resolution ?? c.resolution,
			...(reglage.semaines && { semaines: Math.max(1, Math.round(reglage.semaines)) }),
			modifieLe: maintenant()
		});
	});
}
