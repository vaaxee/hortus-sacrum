/**
 * Le jour courant, sans interface : ce que devient « aujourd'hui » quand l'app reste ouverte (jour.svelte.ts l'applique).
 *
 * - `jour` : la date locale vraie. La liste du jour, les calendriers et les dévotions la suivent, à minuit comme au retour.
 * - `reprise` : le jour où la présence en cours a commencé. Une page de prière garde le jour où elle a été ouverte tant
 *   que la personne est là : qui dit la prière du soir à minuit garde sa page, et sa coche va au jour commencé. Elle
 *   passe au jour nouveau après une absence d'au moins ABSENCE (nuit, app cachée, appareil en veille ou laissé sans geste).
 */
import { iso } from './calendrier.ts';

/** Au-delà, on n'est plus dans la même prière : on est parti et revenu. */
export const ABSENCE = 2 * 3600_000;

export interface EtatJour {
	jour: string;
	reprise: string;
	/** Augmente à chaque reprise qui change de jour : les pages de prière quittent alors le jour qu'elles gardaient. */
	version: number;
	/** Dernier signe de présence (geste, retour sur l'app, ou instant où on l'a quittée). */
	vuLe: number;
}

export const etatInitial = (maintenant: Date): EtatJour => ({
	jour: iso(maintenant),
	reprise: iso(maintenant),
	version: 0,
	vuLe: maintenant.getTime()
});

/** L'état à l'instant donné ; `present` : c'est un signe de présence, et non le seul passage de l'heure. */
export function avancer(e: EtatJour, maintenant: Date, present: boolean): EtatJour {
	const t = maintenant.getTime();
	const jour = iso(maintenant);
	const reprend = jour !== e.reprise && t - e.vuLe >= ABSENCE;
	return {
		jour,
		reprise: reprend ? jour : e.reprise,
		version: e.version + (reprend ? 1 : 0),
		vuLe: present ? t : e.vuLe
	};
}

/** Délai avant la prochaine vérification : minuit (heure locale), et au plus une minute (un appareil en veille suspend les minuteries). */
export function delai(maintenant: Date): number {
	const minuit = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + 1).getTime();
	return Math.min(60_000, Math.max(50, minuit - maintenant.getTime()));
}
