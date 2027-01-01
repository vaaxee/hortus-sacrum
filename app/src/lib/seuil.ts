/**
 * Rangs affichés : le choix du jour (`seuil:<date>`, « jour chargé » sur Aujourd'hui) et, à défaut, le choix habituel
 * (`seuil-habituel`, « Combien de temps chaque jour » dans « Vos réponses »). Sans l'un ni l'autre : tout, sauf pour qui a
 * découvert l'app depuis le 30 déc. 2026 sans répondre à cette question, qui commence par l'essentiel (`seuil-depart`). Le même
 * seuil pour Aujourd'hui, le rappel du soir et les rappels à heure fixe.
 */
import { ORDRE_RANG } from './rangs.ts';
import { treveDu } from './treve.ts';
import type { Rang } from './types.ts';

const SEUIL_HABITUEL = 'seuil-habituel';
const SEUIL_DEPART = 'seuil-depart';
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

/**
 * Une installation nouvelle, qui n'a pas (encore) dit son temps, commence par l'essentiel. Écrit par la seule première
 * ouverture, à part du choix habituel : ce n'est pas une réponse, et toute réponse l'emporte. Un appareil ou un compte qui
 * servait déjà ne l'a pas, et ne doit pas le recevoir (sync.ts, `importer`) : sa liste ne change pas.
 */
export function commenceParLEssentiel(): boolean {
	try {
		return localStorage.getItem(SEUIL_DEPART) === 'praecipua';
	} catch {
		return false;
	}
}
export function poserDepart(oui: boolean): void {
	try {
		if (oui) localStorage.setItem(SEUIL_DEPART, 'praecipua');
		else localStorage.removeItem(SEUIL_DEPART);
	} catch {
		/* stockage indisponible */
	}
}

/** Le rang le plus bas affiché ce jour-là. Malade ou en voyage (treve.ts) : l'essentiel, sauf choix fait pour ce jour. */
export function seuilDu(date: string): Rang {
	let duJour: Rang | null = null;
	try {
		duJour = rang(localStorage.getItem(`seuil:${date}`));
	} catch {
		/* stockage indisponible */
	}
	return duJour ?? (treveDu(date) ? 'praecipua' : null) ?? seuilHabituel() ?? (commenceParLEssentiel() ? 'praecipua' : 'supererogatoria');
}
