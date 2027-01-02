/**
 * Siège apostolique vacant : décision de l'utilisateur, 1er janvier 2027 (« considère le siège vacant oui »), valeur de départ
 * pour tous ; un réglage (Profil › L'application › Calendrier) rend le verset. Aucun texte livré n'est changé : la règle omet.
 *
 * Source : Hugueny, « Le Bréviaire romain », Paris, Labergerie, corps, p. XCIV (Vêpres) : « En cas de vacance du Siège
 * Apostolique ou du siège épiscopal, on omet le verset et le répons correspondants. » De même p. XLI (Laudes).
 * Le verset de l'évêque (« Orémus et pro Antístite nostro ») n'est pas concerné par cette décision.
 */
import { writable } from 'svelte/store';

const CLE_REGLAGE = 'siege-vacant';
function lire(): boolean {
	try {
		return localStorage.getItem(CLE_REGLAGE) !== 'non';
	} catch {
		return true;
	}
}
/** Réglage « Siège apostolique vacant » : allumé d'office. */
export const siegeVacant = writable(lire());
export function reglerSiegeVacant(vacant: boolean) {
	siegeVacant.set(vacant);
	try {
		localStorage.setItem(CLE_REGLAGE, vacant ? 'oui' : 'non');
	} catch {
		/* rien à garder */
	}
}

/** Prières fériales de Laudes et de Vêpres : le verset pour le pape et le répons qui le suit. */
const VERSET_DU_PAPE = /^℣\. Orémus pro beatíssimo Papa nostro N\.\n℟\. Dóminus consérvet eum,.*\n/gmu;
/** L'office sans le verset pour le pape ni son répons ; son français, mis en regard du latin, part avec lui. */
export const sansVersetDuPape = (corps: string) => corps.replace(VERSET_DU_PAPE, '');
