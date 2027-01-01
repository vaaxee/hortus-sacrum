/** Fêtes du profil spirituel (sacrements, consécrations, saints) : mêmes lignes que « Fêtes et anniversaires » (`db.fetes`). */
import { db } from '../db.ts';
import { vivant } from '../live.ts';
import type { FetePerso } from '../types.ts';

export const fetesVivantes = () => vivant(async () => (await db.fetes.toArray()).filter((f) => !f.supprimeLe), [] as FetePerso[]);
export const duProfil = (fetes: FetePerso[], cle: string) =>
	fetes.filter((f) => f.profil === cle).sort((a, b) => a.mois - b.mois || a.jour - b.jour);

/** « il y a 12 ans », compté au jour donné ; vide sans année. */
export function depuis(f: FetePerso, aujourdhui: string): string {
	if (!f.annee) return '';
	const [a, m, j] = aujourdhui.split('-').map(Number);
	const n = a - f.annee - (m < f.mois || (m === f.mois && j < f.jour) ? 1 : 0);
	return n > 0 ? `il y a ${n} an${n > 1 ? 's' : ''}` : 'cette année';
}
export const dateFr = (f: FetePerso) =>
	new Date(f.annee ?? 2000, f.mois - 1, f.jour).toLocaleDateString(
		'fr-FR',
		f.annee ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }
	);
