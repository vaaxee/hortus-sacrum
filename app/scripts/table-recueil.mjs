/**
 * La table légère d'un recueil, sans les textes : pour le titre de la méditation du jour sans tout charger
 * (écrite par seed.mjs dans recueils/index/).
 * @template {{ entrees: { cle: string | null, titre: string, tome?: number, page?: number }[] }} R
 * @param {R} recueil
 */
export const tableDe = (recueil) => ({
	...recueil,
	entrees: recueil.entrees.map(({ cle, titre, tome, page }) => ({ cle, titre, tome, page, corps: '' }))
});
