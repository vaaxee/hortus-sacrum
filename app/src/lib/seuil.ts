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
 * Une installation nouvelle, qui n'a pas (encore) dit son temps, commence par l'essentiel. Depuis janvier 2027, c'est par les
 * quatre prières seules (« quatre », choix.ts) ; qui avait commencé avant (« praecipua ») garde sa liste. Écrit par la seule première
 * ouverture, à part du choix habituel : ce n'est pas une réponse, et toute réponse l'emporte. Un appareil ou un compte qui
 * servait déjà ne l'a pas, et ne doit pas le recevoir (sync.ts, `importer`) : sa liste ne change pas.
 */
export function commenceParLEssentiel(): boolean {
	try {
		return ['praecipua', 'quatre'].includes(localStorage.getItem(SEUIL_DEPART) ?? '');
	} catch {
		return false;
	}
}
/** Les quatre prières seules, sans les petites prières insérées, ni le plan de l'année, ni les lectures. */
export function departDesQuatre(): boolean {
	try {
		return localStorage.getItem(SEUIL_DEPART) === 'quatre';
	} catch {
		return false;
	}
}
/** Le départ tel qu'il est gardé, pour la sauvegarde. */
export const departGarde = (): boolean | 'quatre' => (departDesQuatre() ? 'quatre' : commenceParLEssentiel());
export function poserDepart(oui: boolean, valeur: 'quatre' | 'praecipua' = 'quatre'): void {
	try {
		if (oui) localStorage.setItem(SEUIL_DEPART, valeur);
		else localStorage.removeItem(SEUIL_DEPART);
	} catch {
		/* stockage indisponible */
	}
}

/** Le rang le plus bas affiché d'habitude, sans regarder le choix d'un jour. */
export const seuilSansChoixDuJour = (): Rang => seuilHabituel() ?? (commenceParLEssentiel() ? 'praecipua' : 'supererogatoria');

/** Le choix fait pour ce seul jour, sur Aujourd'hui (« jour chargé »). */
export function seuilDuJourSeul(date: string): Rang | null {
	try {
		return rang(localStorage.getItem(`seuil:${date}`));
	} catch {
		return null;
	}
}
/** Un temps choisi après coup l'emporte sur le choix du jour : le dernier geste compte. */
export function accorderLeJour(date: string, r: Rang): void {
	try {
		if (seuilDuJourSeul(date)) localStorage.setItem(`seuil:${date}`, r);
	} catch {
		/* stockage indisponible */
	}
}

/** Le rang le plus bas affiché ce jour-là. Malade ou en voyage (treve.ts) : l'essentiel, sauf choix fait pour ce seul jour. */
export const seuilDu = (date: string): Rang => seuilDuJourSeul(date) ?? (treveDu(date) ? 'praecipua' : seuilSansChoixDuJour());
