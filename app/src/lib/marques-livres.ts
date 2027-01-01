/** Marque-pages de la grande bibliothèque (livres.ts) : leur forme et leur réunion, sans la base, pour db.ts et sync.ts. */
export interface MarqueLivre {
	cle: string;
	/** Instant de la dernière ouverture (ISO). */
	le: string;
}
export type MarquesLivres = Record<string, MarqueLivre>;

export const META_MARQUES = 'marque-livres';

/** Deux appareils ont chacun leur lecture : pour chaque livre, la page ouverte en dernier l'emporte. */
export function fusionnerMarques(a: MarquesLivres, b: MarquesLivres): MarquesLivres {
	const r = { ...a };
	for (const [k, v] of Object.entries(b)) if (!r[k] || r[k].le < v.le) r[k] = v;
	return r;
}
