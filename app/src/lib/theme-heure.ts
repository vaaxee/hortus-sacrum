/**
 * Clair ou sombre selon l'heure (décision du 28 déc. 2026), sans interface : apparence.ts l'applique.
 *
 * Allumée d'office : sombre à 17 h, clair à 7 h, heures réglables, option que l'on peut éteindre. Un thème choisi à la
 * main vaut jusqu'à la bascule suivante ; un choix plus ancien que la dernière bascule (dont celui d'avant la mise à
 * jour) attend, intact, que l'on éteigne l'option.
 */
export type Theme = 'auto' | 'jour' | 'nuit';

export const SOIR = '17:00';
export const MATIN = '07:00';

export interface BasculeHoraire {
	actif: boolean;
	/** « HH:MM », heure locale : le sombre commence. */
	soir: string;
	/** « HH:MM », heure locale : le clair revient. */
	matin: string;
}

/** Minutes depuis minuit d'une heure « HH:MM » ; `defaut` si elle est illisible (champ vidé, valeur abîmée). */
export function minutes(heure: string | null | undefined, defaut: string): number {
	const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(heure ?? '') ?? /^(\d\d):(\d\d)$/.exec(defaut)!;
	return +m[1] * 60 + +m[2];
}

/** Le thème que veut l'heure : sombre du soir au matin (le soir compris, le matin exclu), même par-dessus minuit. */
export function themeSelonHeure(maintenant: Date, soir: string, matin: string): 'jour' | 'nuit' {
	const m = maintenant.getHours() * 60 + maintenant.getMinutes();
	const s = minutes(soir, SOIR);
	const a = minutes(matin, MATIN);
	if (s === a) return 'jour';
	return (s < a ? m >= s && m < a : m >= s || m < a) ? 'nuit' : 'jour';
}

/** Les bascules d'hier, d'aujourd'hui et de demain, en heure locale (le changement d'heure est celui du calendrier). */
function seuils(maintenant: Date, soir: string, matin: string): number[] {
	const heures = [...new Set([minutes(soir, SOIR), minutes(matin, MATIN)])];
	return [-1, 0, 1]
		.flatMap((j) => heures.map((h) => new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + j, 0, h).getTime()))
		.sort((x, y) => x - y);
}

/** Instant de la dernière bascule passée (elle compte dès sa minute). */
export function derniereBascule(maintenant: Date, soir: string, matin: string): number {
	const t = maintenant.getTime();
	return seuils(maintenant, soir, matin).findLast((x) => x <= t)!;
}

/** Instant de la prochaine bascule. */
export function prochaineBascule(maintenant: Date, soir: string, matin: string): number {
	const t = maintenant.getTime();
	return seuils(maintenant, soir, matin).find((x) => x > t)!;
}

/** Le choix fait à la main tient-il encore ? Oui s'il date d'après la dernière bascule. */
export function choixTient(choisiLe: string | null, maintenant: Date, b: BasculeHoraire): boolean {
	const t = choisiLe ? Date.parse(choisiLe) : NaN;
	return !Number.isNaN(t) && t >= derniereBascule(maintenant, b.soir, b.matin);
}

/**
 * Le thème à montrer. Option éteinte : le choix gardé, tel quel (« auto » suit l'appareil). Option allumée : l'heure
 * décide, sauf un « jour » ou un « nuit » choisi à la main depuis la dernière bascule.
 */
export function themeEnVigueur(choix: Theme, choisiLe: string | null, maintenant: Date, b: BasculeHoraire): Theme {
	if (!b.actif) return choix;
	if (choix !== 'auto' && choixTient(choisiLe, maintenant, b)) return choix;
	return themeSelonHeure(maintenant, b.soir, b.matin);
}

/** Délai avant de revoir l'heure : la prochaine bascule, et au plus une minute (un appareil en veille suspend les minuteries). */
export function delai(maintenant: Date, b: BasculeHoraire): number {
	return Math.min(60_000, Math.max(50, prochaineBascule(maintenant, b.soir, b.matin) - maintenant.getTime()));
}
