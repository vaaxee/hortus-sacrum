/**
 * Oraisons des fêtes de saints en français : P. É. Hugueny, O. P., *Le Bréviaire romain, textes latins et français*, Paris,
 * Labergerie, 1934 (data/office/breviaire-fr/oraisons-hugueny.json), mot pour mot. Retrouvées par leur latin, non par la
 * date : une autre année calculée les reçoit d'elle-même, et le français affiché traduit toujours l'oraison du jour.
 */

export interface OraisonHugueny {
	/** L'oraison latine sans sa conclusion : la clé. */
	latin: string;
	/** Le français, conclusion comprise, sans « Ainsi soit-il ». */
	corps: string;
	/** Volume (clé de `source.volumes`) et page imprimée. */
	source: string;
	page: string;
	/** Office du Commun : le nom mis à la place de « N. ». */
	nom?: string;
	/** Jours de 2026-2027 (MM-JJ) et office, pour mémoire. */
	jours: string[];
	office: string;
}

export interface OraisonsFr {
	source: { ouvrage: string; edition: string; volumes: Record<string, { titre: string; url: string }> };
	note: string;
	oraisons: OraisonHugueny[];
	manquent: { jour: string; office: string; latin: string }[];
}

/** Les lettres de l'oraison latine, sans accents, ligatures, ponctuation ni conclusion (lignes suivantes). */
export const cleLatine = (latin: string): string =>
	latin
		.trim()
		.split('\n')[0]
		.normalize('NFD')
		.toLowerCase()
		.replace(/æ/g, 'ae')
		.replace(/œ/g, 'oe')
		.replace(/j/g, 'i')
		.replace(/[^a-z]/g, '');

/** Le français de cette oraison latine, ou null si Hugueny ne la donne pas. */
export function oraisonEnFrancais(d: OraisonsFr, latin: string): OraisonHugueny | null {
	const cle = cleLatine(latin);
	return d.oraisons.find((o) => cleLatine(o.latin) === cle) ?? null;
}

let chargement: Promise<OraisonsFr | null> | undefined;

export function chargerOraisonsFr(fetchFn: typeof fetch = fetch): Promise<OraisonsFr | null> {
	chargement ??= fetchFn('/data/office/breviaire-fr/oraisons-hugueny.json')
		.then((r) => (r.ok ? (r.json() as Promise<OraisonsFr>) : null))
		.catch(() => null);
	// un échec passager (hors ligne) n'est pas gardé : la prochaine demande réessaie
	void chargement.then((d) => {
		if (!d) chargement = undefined;
	});
	return chargement;
}
