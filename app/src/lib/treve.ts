/**
 * « Malade ou en voyage » (facultatif) : pendant ces jours, Aujourd'hui et les rappels ne gardent que l'essentiel, et un jour
 * sans coche n'y est pas dit manqué. Rien n'est effacé : la trêve finie, tout revient. Les trêves passées restent notées, pour
 * que ces jours-là ne deviennent pas des oublis. Une série interrompue n'est pas pour autant dite achevée (couronnes.ts).
 */
import { iso } from './calendrier.ts';

export type GenreDeTreve = 'malade' | 'voyage';
export interface Treve {
	genre: GenreDeTreve;
	/** Premier et dernier jours compris ; sans dernier jour, elle dure jusqu'à ce qu'on en sorte. */
	de: string;
	a?: string;
}
export const NOM_DE_LA_TREVE: Record<GenreDeTreve, string> = { malade: 'Malade', voyage: 'En voyage' };

const CLE = 'treves';
const JOUR = /^\d{4}-\d\d-\d\d$/;
const estTreve = (t: Partial<Treve> | null): t is Treve =>
	!!t && (t.genre === 'malade' || t.genre === 'voyage') && JOUR.test(t.de ?? '') && (t.a === undefined || (JOUR.test(t.a) && t.a >= t.de!));

export function lireTreves(): Treve[] {
	try {
		const v: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]');
		return Array.isArray(v) ? v.filter(estTreve) : [];
	} catch {
		return [];
	}
}
function garderTreves(l: Treve[]): void {
	try {
		if (l.length) localStorage.setItem(CLE, JSON.stringify(l));
		else localStorage.removeItem(CLE);
	} catch {
		/* stockage indisponible */
	}
}

const couvre = (t: Treve, date: string) => t.de <= date && (!t.a || date <= t.a);
export const treveDu = (date: string, treves = lireTreves()): Treve | undefined => treves.find((t) => couvre(t, date));
/** La trêve en cours, ou la prochaine déjà notée : celle que l'on règle. */
export const treveAVenir = (aujourdhui: string, treves = lireTreves()): Treve | undefined =>
	treves.filter((t) => !t.a || t.a >= aujourdhui).sort((x, y) => x.de.localeCompare(y.de))[0];

const veille = (date: string) => {
	const d = new Date(date + 'T12:00:00');
	d.setDate(d.getDate() - 1);
	return iso(d);
};

/** Note une trêve ; elle remplace celle qui est en cours ou à venir. Une fin d'avant le début n'est pas gardée. */
export function commencerTreve(t: Treve, aujourdhui: string): void {
	const { genre, de } = t;
	const a = t.a && t.a >= de ? t.a : undefined;
	garderTreves([...lireTreves().filter((x) => x.a && x.a < aujourdhui), { genre, de, ...(a ? { a } : {}) }]);
}
/** Sortir : hier est le dernier jour ; une trêve commencée aujourd'hui, ou pas encore, disparaît. */
export function finirTreve(aujourdhui: string): void {
	garderTreves(
		lireTreves().flatMap((t) => {
			if (t.a && t.a < aujourdhui) return [t];
			return t.de < aujourdhui ? [{ ...t, a: veille(aujourdhui) }] : [];
		})
	);
}
