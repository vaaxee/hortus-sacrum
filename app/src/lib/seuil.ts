/**
 * Rangs affichés : le choix du jour (`seuil:<date>`, « jour chargé » sur Aujourd'hui) et, à défaut, le choix habituel
 * (`seuil-habituel`, « Combien de temps chaque jour » dans « Vos réponses »). Sans l'un ni l'autre : tout. Le même
 * seuil pour Aujourd'hui, le rappel du soir et les rappels à heure fixe.
 */
import { ORDRE_RANG } from './rangs.ts';
import type { Rang } from './types.ts';

const SEUIL_HABITUEL = 'seuil-habituel';
const rang = (v: string | null): Rang | null => (v && v in ORDRE_RANG ? (v as Rang) : null);

/** Le rang affiché d'habitude, ou rien si l'utilisateur ne l'a pas dit. */
export function seuilHabituel(): Rang | null {
	try {
		return rang(localStorage.getItem(SEUIL_HABITUEL));
	} catch {
		return null;
	}
}

/** `null` : non renseigné. */
export function poserSeuilHabituel(r: Rang | null): void {
	try {
		if (r) localStorage.setItem(SEUIL_HABITUEL, r);
		else localStorage.removeItem(SEUIL_HABITUEL);
	} catch {
		/* stockage indisponible */
	}
}

/** Le rang le plus bas affiché ce jour-là. */
export function seuilDu(date: string): Rang {
	let duJour: Rang | null = null;
	try {
		duJour = rang(localStorage.getItem(`seuil:${date}`));
	} catch {
		/* stockage indisponible */
	}
	return duJour ?? seuilHabituel() ?? 'supererogatoria';
}
