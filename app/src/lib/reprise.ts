/**
 * Reprendre une lecture où on l'a laissée. La place se garde par section et paragraphe, non en pixels : la page est
 * recomposée chaque jour, et le mode église change la taille du texte. Elle reste sur l'appareil (`localStorage`), vaut pour le
 * jour prié (règle de jour.ts : jusqu'à deux heures d'absence après minuit), et s'efface quand la pratique est faite.
 */
import { iso } from './calendrier.ts';
import { ABSENCE } from './jour.ts';

export interface Place {
	/** Jour de la page. */
	date: string;
	/** Section de la page (attribut `data-section`), et rang du paragraphe dans la section (−1 : la section entière). */
	section: string;
	bloc: number;
	/** Part du paragraphe déjà lue, de 0 à 1 ; un peu plus quand on s'est arrêté dans le blanc qui le suit. */
	part: number;
	/** Titre sous lequel on s'est arrêté, tel que la page l'affiche. */
	nom: string;
	/** Variante affichée (`?voir=`), sinon null. */
	voir: string | null;
	/** Dernière lecture (ms). */
	vuLe: number;
}

type Places = Record<string, Place>;

/** La place sert encore : lue le même jour, ou après minuit sans avoir quitté la prière plus de deux heures. */
export function valable(p: Pick<Place, 'vuLe'>, maintenant: Date): boolean {
	return iso(new Date(p.vuLe)) === iso(maintenant) || maintenant.getTime() - p.vuLe < ABSENCE;
}

const CLE = 'reprise-lecture';

function lire(): Places {
	try {
		return (JSON.parse(localStorage.getItem(CLE) ?? '{}') as Places | null) ?? {};
	} catch {
		return {};
	}
}
function ecrire(p: Places) {
	try {
		localStorage.setItem(CLE, JSON.stringify(p));
	} catch {
		/* stockage indisponible : pas de reprise */
	}
}

export function placeDe(id: string, date: string, maintenant = new Date()): Place | null {
	const p = lire()[id];
	return p && p.date === date && valable(p, maintenant) ? p : null;
}

/** Garde la place d'une pratique ; celles des jours passés s'effacent au passage. */
export function garderPlace(id: string, p: Place, maintenant = new Date()): void {
	const restent = Object.entries(lire()).filter(([, x]) => valable(x, maintenant));
	ecrire({ ...Object.fromEntries(restent), [id]: p });
}

export function oublierPlace(id: string): void {
	const { [id]: retiree, ...reste } = lire();
	if (retiree) ecrire(reste);
}

/**
 * La page affichée est-elle encore celle que l'app a rechargée (mise à jour, rechargement du navigateur) ? Faux dès la
 * première navigation (la mise en page appelle `aNavigue`).
 */
let recharge = typeof performance !== 'undefined' && performance.getEntriesByType?.('navigation')[0]?.toJSON().type === 'reload';
export const rechargee = () => recharge;
export const aNavigue = () => void (recharge = false);

/** Un choix d'affichage (heure de l'office, bréviaire), rendu après un rechargement et non à une ouverture nouvelle. */
export function choixGarde(cle: string): string | undefined {
	if (!recharge) return undefined;
	try {
		return sessionStorage.getItem(`choix:${cle}`) ?? undefined;
	} catch {
		return undefined;
	}
}
export function garderChoix(cle: string, valeur: string): void {
	try {
		sessionStorage.setItem(`choix:${cle}`, valeur);
	} catch {
		/* stockage indisponible */
	}
}
