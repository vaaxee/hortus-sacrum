/**
 * L'examen particulier en base (table Dexie `examens`, collection synchronisée) et l'entrée du programme qu'il allume
 * (`prog:examen-particulier`, `inactive_par_defaut` : réglage `actif` dans la table `programme`). Toute la logique est
 * dans carnet.ts (pur, testé) ; ici, seulement les écritures.
 */
import { db, nouvelId } from '../db.ts';
import { actif, ajouter, commencer, noter, terminer, type CombatExamen, type Moment, type Resolution } from './carnet.ts';

export const ENTREE = 'prog:examen-particulier';

const maintenant = () => new Date().toISOString();

/** Allume ou éteint l'examen dans la journée (surcouche du programme). */
async function allumer(oui: boolean, quand: string): Promise<void> {
	const r = (await db.programme.get(ENTREE)) ?? { id: ENTREE, modifieLe: quand };
	await db.programme.put({ ...r, actif: oui, modifieLe: quand });
}

export async function combats(): Promise<CombatExamen[]> {
	return db.examens.toArray();
}

/** Commence un examen : le combat en cours est archivé (jamais effacé), l'examen vient dans la journée. */
export async function commencerExamen(
	choix: { examenId: string; questions: number[]; resolution: Resolution },
	aujourdhui: string
): Promise<CombatExamen> {
	const quand = maintenant();
	return db.transaction('rw', db.examens, db.programme, async () => {
		const { nouveau, archives } = commencer(await db.examens.toArray(), { id: nouvelId(), ...choix }, aujourdhui, quand);
		await db.examens.bulkPut([...archives, nouveau]);
		await allumer(true, quand);
		return nouveau;
	});
}

/** Change les questions ou la résolution de l'examen en cours, sans toucher aux comptes. */
export async function modifierExamen(id: string, m: { questions?: number[]; resolution?: Resolution }): Promise<void> {
	const c = await db.examens.get(id);
	if (!c) return;
	const questions = m.questions ? [...new Set(m.questions)].sort((a, b) => a - b) : c.questions;
	let resolution = m.resolution ?? c.resolution;
	if ('perso' in resolution) {
		const t = resolution.perso.trim();
		resolution = t ? { perso: t } : { livre: true };
	}
	await db.examens.put({ ...c, questions, resolution, modifieLe: maintenant() });
}

/** Termine l'examen en cours : il passe aux archives et l'examen quitte la journée. */
export async function terminerExamen(id: string, aujourdhui: string): Promise<void> {
	const quand = maintenant();
	await db.transaction('rw', db.examens, db.programme, async () => {
		const c = await db.examens.get(id);
		if (c) await db.examens.put(terminer(c, aujourdhui, quand));
		if (!actif((await db.examens.toArray()).filter((x) => x.id !== id))) await allumer(false, quand);
	});
}

/** + ou − sur un compte du jour. */
export async function compter(id: string, date: string, moment: Moment, pas: 1 | -1): Promise<void> {
	const c = await db.examens.get(id);
	if (c) await db.examens.put(ajouter(c, date, moment, pas, maintenant()));
}

/** Efface un compte du jour (rien noté). */
export async function effacerCompte(id: string, date: string, moment: Moment): Promise<void> {
	const c = await db.examens.get(id);
	if (c) await db.examens.put(noter(c, date, moment, null, maintenant()));
}
