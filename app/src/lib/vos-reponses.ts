/**
 * Ce que « Vos réponses » (Profil) et le parcours de première ouverture écrivent, par les mêmes chemins : une réponse
 * (reponses.ts), le temps de chaque jour (seuil.ts) et les dévotions gardées avec l'essentiel (`ReglageProgramme.rang`).
 * Après chaque changement, le compte le reçoit et les rappels déjà préparés sont refaits.
 */
import { db } from './db.ts';
import { lireReglages, planifier } from './rappels.ts';
import { lireReponses, repondre } from './reponses.ts';
import { poserSeuilHabituel } from './seuil.ts';
import { releverLocaux } from './sync.ts';
import type { Rang } from './types.ts';

/** Dévotions qu'on peut garder avec l'essentiel. */
export const CHOISIES = ['prog:petite-couronne', 'prog:triple-couronne', 'prog:couronne-angelique', 'prog:brigitte'];
export type Temps = '' | 'essentiel' | 'tout' | 'choisi';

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
 * Le rang d'une ligne dans la surcouche (`ReglageProgramme.rang`) : le seul champ, écrit par « Vos réponses », par la
 * première ouverture et par « Régler le programme » ; la dernière écriture l'emporte. Sans rang, la ligne revient à son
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

/** Garde une dévotion avec l'essentiel (rang « praecipua » dans la surcouche), ou la rend à son rang livré. */
export const garderAvecLEssentiel = (id: string, oui: boolean): Promise<void> => reglerRang(id, oui ? 'praecipua' : undefined);

/** Le temps de chaque jour : rang affiché d'habitude. Hors « ce que je choisis », rien n'est gardé à part. */
export const seuilDuTemps = (v: Temps): Rang | null => (v === 'tout' ? 'supererogatoria' : v ? 'praecipua' : null);
export async function choisirTemps(v: Temps): Promise<void> {
	poserSeuilHabituel(seuilDuTemps(v));
	if (v !== 'choisi')
		for (const r of await db.programme.bulkGet(CHOISIES)) if (r?.rang === 'praecipua') await garderAvecLEssentiel(r.id, false);
	await suiteDesReponses();
}
