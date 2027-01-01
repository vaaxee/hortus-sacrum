/**
 * L'exercice de saint Jean Eudes (Le Royaume de Jésus, III, § XX) mis en heures : le livre donne un jour à chaque année de
 * la vie, ici une heure (décision de l'utilisateur du 31 déc. 2026). Les heures de sommeil comptent, offertes ensemble avant de
 * dormir ; on s'arrête et on reprend quand on veut. Tout se calcule d'après l'instant donné : aucune horloge ici.
 * La date de naissance et cet exercice restent sur l'appareil (`META_APPAREIL`), jamais dans le compte.
 */
import { db } from './db.ts';

export const META_NAISSANCE = 'recollection-naissance';
export const META_HEURES = 'recollection-heures';
const HEURE = 3600000;
/** Années de la vie temporelle de Jésus, selon le livre ; au-delà, celles de sa vie glorieuse. */
export const ANNEES_DE_JESUS = 34;

export interface Exercice {
	/** Commencement (ISO). */
	debut: string;
	/** Années vécues, une par heure. */
	annees: number;
	/** La nuit, « 22:00 » à « 06:00 ». */
	coucher: string;
	lever: string;
	/** Arrêts : sans fin, l'exercice est en pause. */
	pauses: { de: string; a?: string }[];
}

export interface HeureDeLExercice {
	/** L'année de la vie, à partir de 1. */
	annee: number;
	debut: Date;
	nuit: boolean;
}

/** Années entières vécues à une date (« AAAA-MM-JJ »), ou rien si la date ne convient pas. */
export function anneesVecues(naissance: string | undefined, le: string): number | undefined {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(naissance ?? '') || naissance! > le) return undefined;
	const n = Number(le.slice(0, 4)) - Number(naissance!.slice(0, 4)) - (le.slice(5) < naissance!.slice(5) ? 1 : 0);
	return n >= 1 && n <= 120 ? n : undefined;
}

/** À quoi répond une année de la vie : à la même année de Jésus sur la terre, ou à une année de sa vie glorieuse. */
export const anneeDeJesus = (annee: number): { annee: number; glorieuse: boolean } =>
	annee > ANNEES_DE_JESUS ? { annee: annee - ANNEES_DE_JESUS, glorieuse: true } : { annee, glorieuse: false };

const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
/** L'heure commence-t-elle pendant la nuit (le lever exclu) ? Coucher et lever égaux : pas de nuit. */
function estDeNuit(d: Date, coucher: string, lever: string): boolean {
	const [m, c, l] = [d.getHours() * 60 + d.getMinutes(), minutes(coucher), minutes(lever)];
	return c <= l ? m >= c && m < l : m >= c || m < l;
}

/** Les heures de l'exercice ; un arrêt repousse toutes celles qui le suivent. Un arrêt en cours va jusqu'à `maintenant`. */
export function heures(e: Exercice, maintenant: Date): HeureDeLExercice[] {
	const pauses = e.pauses.map((p) => [Date.parse(p.de), p.a ? Date.parse(p.a) : Math.max(maintenant.getTime(), Date.parse(p.de))]);
	const out: HeureDeLExercice[] = [];
	let t = Date.parse(e.debut);
	for (let annee = 1; annee <= e.annees; annee++) {
		// un arrêt juste à la fin d'une heure repousse la suivante
		for (const [de, a] of pauses) if (de === t) t = a;
		const debut = new Date(t);
		out.push({ annee, debut, nuit: estDeNuit(debut, e.coucher, e.lever) });
		let fin = t + HEURE;
		for (const [de, a] of pauses) if (de > t && de < fin) fin += a - de;
		t = fin;
	}
	return out;
}

/** La fin de l'exercice. */
export function finDe(e: Exercice, maintenant: Date): Date {
	const sans = Date.parse(e.debut) + e.annees * HEURE;
	return new Date(
		sans + e.pauses.reduce((s, p) => s + (p.a ? Date.parse(p.a) : Math.max(maintenant.getTime(), Date.parse(p.de))) - Date.parse(p.de), 0)
	);
}

/** L'année de cette heure ; 0 avant le commencement, rien une fois l'exercice fini. */
export function anneeEnCours(e: Exercice, maintenant: Date): number | undefined {
	if (maintenant.getTime() < Date.parse(e.debut)) return 0;
	if (maintenant.getTime() >= finDe(e, maintenant).getTime() && !enPause(e)) return undefined;
	return heures(e, maintenant).findLast((h) => h.debut.getTime() <= maintenant.getTime())?.annee;
}
export const enPause = (e: Exercice): boolean => e.pauses.some((p) => !p.a);

/** S'arrêter, ou reprendre. */
export function basculerPause(e: Exercice, maintenant: Date): Exercice {
	const le = maintenant.toISOString();
	return {
		...e,
		pauses: enPause(e) ? e.pauses.map((p) => (p.a ? p : { ...p, a: le })) : [...e.pauses, { de: le }]
	};
}

/** Les nuits de l'exercice : premières et dernières années offertes ensemble avant de dormir. */
export function nuits(hs: HeureDeLExercice[]): { de: number; a: number; debut: Date }[] {
	const out: { de: number; a: number; debut: Date }[] = [];
	for (const h of hs) {
		if (!h.nuit) continue;
		const d = out.at(-1);
		if (d && d.a === h.annee - 1) d.a = h.annee;
		else out.push({ de: h.annee, a: h.annee, debut: h.debut });
	}
	return out;
}

// ------------------------------------------------------------------ sur l'appareil

export const lireNaissance = async () => (await db.meta.get(META_NAISSANCE))?.valeur as string | undefined;
export const lireExercice = async () => (await db.meta.get(META_HEURES))?.valeur as Exercice | undefined;
export const garderNaissance = (d: string) => (d ? db.meta.put({ cle: META_NAISSANCE, valeur: d }) : db.meta.delete(META_NAISSANCE));
export const garderExercice = (e: Exercice | null) => (e ? db.meta.put({ cle: META_HEURES, valeur: e }) : db.meta.delete(META_HEURES));
