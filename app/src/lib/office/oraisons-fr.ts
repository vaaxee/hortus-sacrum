/**
 * Oraisons des fêtes de saints en français : P. É. Hugueny, O. P., *Le Bréviaire romain, textes latins et français*, Paris,
 * Labergerie, 1934 (data/office/breviaire-fr/oraisons-hugueny.json), mot pour mot. Retrouvées par leur latin, non par la
 * date : une autre année calculée les reçoit d'elle-même, et le français affiché traduit toujours l'oraison du jour.
 * Un « volume » d'un autre livre porte son propre titre et son édition (feuillet de Bruges, 22 et 26 avril).
 */

export interface OraisonFr {
	/** L'oraison latine sans sa conclusion : la clé. */
	latin: string;
	/** Le français, conclusion comprise, sans « Ainsi soit-il ». */
	corps: string;
	/** Volume (clé de `source.volumes`) et page imprimée. */
	source: string;
	page: string;
	/** Office du Commun : le nom mis à la place de « N. ». */
	nom?: string;
	/** Ce qui a été accordé au texte imprimé, dit sous la prière. */
	accord?: string;
	/** Jours de 2026-2027 (MM-JJ) et office, pour mémoire. */
	jours: string[];
	office: string;
}

/** Un volume d'Hugueny, ou un autre livre s'il nomme son ouvrage et son édition. */
export interface VolumeFr {
	titre: string;
	url: string;
	ouvrage?: string;
	edition?: string;
}

export interface OraisonsFr {
	source: { ouvrage: string; edition: string; volumes: Record<string, VolumeFr> };
	note: string;
	oraisons: OraisonFr[];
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

/** Le français de cette oraison latine, ou null si aucun livre ne la donne. */
export function oraisonEnFrancais(d: OraisonsFr, latin: string): OraisonFr | null {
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
