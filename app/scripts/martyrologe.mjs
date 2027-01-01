// Le martyrologe fait 85 % du calendrier livré, et se répète d'une année à l'autre : ses éloges sont mis à part, un fichier
// par mois pour toutes les années, chacun écrit une fois. L'app les remet au jour demandé (src/lib/calendrier.ts, jourDu).

/**
 * @typedef {{ cle: string, texte: string, texte_la?: string | null }} Eloge
 * @typedef {{ date: string, martyrologe?: Eloge[] }} Jour
 * @typedef {{ eloges: Eloge[], jours: Record<string, number[]> }} Mois `jours` : date → rangs dans `eloges`
 */

/**
 * @template {Jour} J
 * @param {Record<string, J[]>} annees nom du fichier → jours
 */
export function separer(annees) {
	/** @type {Record<string, Mois>} */
	const mois = {};
	/** @type {Record<string, Map<string, number>>} */
	const vus = {};
	/** @type {Record<string, Omit<J, 'martyrologe'>[]>} */
	const legeres = {};
	for (const [nom, jours] of Object.entries(annees))
		legeres[nom] = jours.map(({ martyrologe, ...jour }) => {
			const m = jour.date.slice(5, 7);
			mois[m] ??= { eloges: [], jours: {} };
			vus[m] ??= new Map();
			mois[m].jours[jour.date] = (martyrologe ?? []).map((e) => {
				const cle = JSON.stringify(e);
				let rang = vus[m].get(cle);
				if (rang === undefined) {
					rang = mois[m].eloges.push(e) - 1;
					vus[m].set(cle, rang);
				}
				return rang;
			});
			return jour;
		});
	return { annees: legeres, mois };
}
