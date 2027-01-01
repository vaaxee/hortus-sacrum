/**
 * Ce que « Vos réponses » (Profil) et le parcours de première ouverture écrivent, par les mêmes chemins : une réponse
 * (reponses.ts). Le temps et les prières à cocher : choisir.ts.
 * Après chaque changement, le compte le reçoit et les rappels déjà préparés sont refaits.
 */
import { db } from './db.ts';
import { lireReglages, planifier } from './rappels.ts';
import { lireReponses, repondre } from './reponses.ts';
import { releverLocaux } from './sync.ts';
import type { Rang } from './types.ts';

export async function suiteDesReponses(): Promise<void> {
	await releverLocaux().catch((e) => console.error(e));
	if ((await lireReglages()).actif) planifier().catch((e) => console.error('rappels', e));
}

/** Enregistre une réponse aussitôt ; une valeur vide l'efface. */
export async function choisirReponse(cle: string, v: string): Promise<void> {
	await repondre(cle, v || null);
	// la sous-question ne vaut que pour un scapulaire imposé
	if (cle === 'scapulaire-carmel' && v !== 'impose' && (await lireReponses())?.reponses?.['carmel-office']?.v)
		await repondre('carmel-office', null);
	await suiteDesReponses();
}

/**
 * Le rang d'une ligne dans la surcouche (`ReglageProgramme.rang`) : écrit par « Régler le programme ». Sans rang, la ligne revient à son
 * rang livré, et un réglage devenu vide disparaît.
 */
export async function reglerRang(id: string, rang?: Rang): Promise<void> {
	const r = await db.programme.get(id);
	const { rang: _rang, ...reste } = r ?? { id };
	const modifieLe = new Date().toISOString();
	if (rang) await db.programme.put({ ...reste, id, rang, modifieLe });
	else if (Object.keys(reste).some((k) => k !== 'id' && k !== 'modifieLe')) await db.programme.put({ ...reste, id, modifieLe });
	else if (r) await db.programme.delete(id);
}
