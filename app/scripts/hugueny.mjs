/**
 * Le français d'Hugueny (data/office/breviaire-fr/hugueny/*.json), préparé pour l'app : un fichier par heure, chargé quand on
 * ouvre cette heure en français. Pour chaque heure, le latin est la clé ; une pièce qui vaut pour moins d'heures l'emporte sur
 * une plus générale, et celle qui suit une ligne donnée (`apres`) sur celle qui ne le dit pas. Même règle que
 * engine/office/test_hugueny.py. Les mots à changer à l'écran (`a_l_ecran` : le nom du saint pour « N. ») le sont ici ; la
 * donnée garde la forme imprimée.
 */
export const HEURES = ['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vêpres', 'complies'];

/** @typedef {{ la: string, fr: string, heure: string, apres?: string, a_l_ecran?: [string, string][] }} Piece */

/** @param {Piece} p */
export const heuresDe = (p) => p.heure.split(/, | et /);

/** @param {Piece} p */
export function aLEcran(p) {
	return (p.a_l_ecran ?? []).reduce((fr, [imprime, montre]) => fr.replace(imprime, () => montre), p.fr);
}

/** @typedef {{ lignes: Record<string, string>, apres: Record<string, Record<string, string>>, strophes: [string, string][] }} HeureFr */

/**
 * @param {Piece[]} pieces
 * @returns {Record<string, HeureFr>}
 */
export function parHeure(pieces) {
	return Object.fromEntries(
		HEURES.map((h) => {
			/** @type {HeureFr['lignes']} */
			const lignes = {};
			/** @type {HeureFr['apres']} */
			const apres = {};
			/** @type {Map<string, string>} */
			const strophes = new Map();
			const places = new Map();
			for (const p of pieces) {
				if (!heuresDe(p).includes(h)) continue;
				const cle = JSON.stringify([p.la, p.apres ?? '']);
				const autre = places.get(cle);
				if (autre !== undefined && autre <= heuresDe(p).length) continue;
				places.set(cle, heuresDe(p).length);
				const fr = aLEcran(p);
				if (p.la.includes('\n')) strophes.set(p.la, fr);
				else if (p.apres) (apres[p.la] ??= {})[p.apres] = fr;
				else lignes[p.la] = fr;
			}
			/** La plus longue d'abord : deux strophes ensemble avant chacune d'elles.
			 * @type {(a: [string, string], b: [string, string]) => number} */
			const parLongueur = (a, b) => b[0].split('\n').length - a[0].split('\n').length;
			return [h, { lignes, apres, strophes: [...strophes].sort(parLongueur) }];
		})
	);
}
