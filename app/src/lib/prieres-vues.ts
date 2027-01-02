/**
 * Les prières ouvertes dernièrement, et l'aide-mémoire des favoris : « Vos prières » se dessine sans relire toute la
 * bibliothèque. Propre à l'appareil (LOCAL_APPAREIL, sync-reglages.ts) ; le favori lui-même est dans la base, qui fait foi.
 */
const VUES = 'prieres-ouvertes';
const FAVORIS = 'prieres-favorites';
const GARDEES = 6;

function lire(cle: string): string[] {
	try {
		const v: unknown = JSON.parse(localStorage.getItem(cle) ?? '[]');
		return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
	} catch {
		return [];
	}
}

/** Les dernières ouvertes, la plus récente d'abord. */
export const dernieresOuvertes = () => lire(VUES);
export const favorisConnus = () => lire(FAVORIS);

export function noterOuverte(id: string): void {
	try {
		localStorage.setItem(VUES, JSON.stringify([id, ...lire(VUES).filter((x) => x !== id)].slice(0, GARDEES)));
	} catch {
		/* stockage indisponible */
	}
}
export function retenirFavoris(ids: string[]): void {
	try {
		if (ids.length) localStorage.setItem(FAVORIS, JSON.stringify(ids));
		else localStorage.removeItem(FAVORIS);
	} catch {
		/* stockage indisponible */
	}
}
