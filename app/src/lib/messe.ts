/**
 * La messe du dimanche (facultatif) : l'Introït du calendrier, l'épître et l'évangile lus dans la Bible livrée. Les références
 * viennent du missel d'avant 1955 (data/messe/lectures.json, engine/messe/lectures.py), une messe par fichier d'office : le
 * dimanche qui cède à une fête a donc les lectures de la fête.
 */
import { anneeLiturgique, anneesPossibles, iso, type Jour } from './calendrier.ts';
import { LIVRES, lireRef } from './ecriture.ts';

export interface Lectures {
	epitre: string[];
	evangile: string[];
}
export interface DonneesMesse {
	source: string;
	messes: Record<string, Lectures>;
}

let donnees: Promise<DonneesMesse | null> | undefined;
export function chargerLectures(fetchFn: typeof fetch = fetch): Promise<DonneesMesse | null> {
	donnees ??= fetchFn('/data/messe/lectures.json')
		.then((r) => (r.ok ? (r.json() as Promise<DonneesMesse>) : null))
		.catch(() => null)
		.then((d) => {
			if (!d) donnees = undefined;
			return d;
		});
	return donnees;
}

export const lecturesDe = (d: DonneesMesse, j: Pick<Jour, 'fichier_divinum_officium'>): Lectures | undefined =>
	d.messes[j.fichier_divinum_officium ?? ''];

/** Le dimanche de cette date, ou celui qui la suit. */
export function dimancheDe(date: string): string {
	const d = new Date(date + 'T12:00:00');
	d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
	return iso(d);
}
export const estSamedi = (date: string) => new Date(date + 'T12:00:00').getDay() === 6;

/** Huit semaines : ce que l'appareil prend d'abord de l'Écriture, pour que les messes qui viennent soient entières. */
const JOURS_A_VENIR = 56;
/** Les livres de la Bible des épîtres et des évangiles à venir, dans l'ordre des dates (fichiers de data/ecriture). */
export async function livresAVenir(date: string, fetchFn: typeof fetch = fetch): Promise<string[]> {
	const d = await chargerLectures(fetchFn);
	if (!d) return [];
	const limite = new Date(date + 'T12:00:00');
	limite.setDate(limite.getDate() + JOURS_A_VENIR);
	const fin = iso(limite);
	const livres = new Set<string>();
	for (const a of new Set([anneesPossibles(date)[0], anneesPossibles(fin)[0]])) {
		for (const j of (await anneeLiturgique(a, fetchFn)) ?? []) {
			const l = j.date >= date && j.date < fin ? lecturesDe(d, j) : undefined;
			for (const r of l ? [...l.epitre, ...l.evangile].map(lireRef) : []) if (r) livres.add(`/data/ecriture/${LIVRES[r.livre].id}.json`);
		}
	}
	return [...livres];
}

const CLE = 'messe-samedi';
/** Le samedi, une ligne d'Aujourd'hui mène à la messe du lendemain : seulement si on l'a demandé. */
export function rappelDuSamedi(): boolean {
	try {
		return localStorage.getItem(CLE) === 'oui';
	} catch {
		return false;
	}
}
export function reglerRappelDuSamedi(oui: boolean): void {
	try {
		if (oui) localStorage.setItem(CLE, 'oui');
		else localStorage.removeItem(CLE);
	} catch {
		/* stockage indisponible */
	}
}
