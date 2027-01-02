/**
 * Siège apostolique vacant : décision de l'utilisateur, 1er janvier 2027 (« considère le siège vacant oui »), étendue le
 * 2 janvier (litanies, communion, évêque, neuvaines de 1886) ; valeur de départ pour tous ; un réglage (Profil ›
 * L'application › Calendrier) rend tout. Aucun texte livré n'est changé : la règle omet à l'affichage.
 *
 * Sources :
 * - prières fériales : Hugueny, « Le Bréviaire romain », Paris, Labergerie, corps, p. XCIV (Vêpres) : « En cas de vacance du
 *   Siège Apostolique ou du siège épiscopal, on omet le verset et le répons correspondants. » De même p. XLI (Laudes) ;
 * - litanies des saints : Rituale Romanum, Ratisbonne, éd. de Pie XI, tit. V, ch. 3, p. 107 : « Vacante Apostolica Sede, loco
 *   invocationis Ut Domnum Apostólicum et omnes ecclesiásticos órdines, etc., dicatur : Ut omnes ecclesiásticos órdines,
 *   etc., Versus autem Orémus pro Pontífice nostro N. cum suo Responsorio, et Oratio pro eodem Pontifice omittuntur. »
 * Les neuvaines de 1886 n'ont pas de règle imprimée : elles renvoient à l'oraison pour le pape, et l'utilisateur les omet.
 */
import { get, writable } from 'svelte/store';

const CLE_REGLAGE = 'siege-vacant';
function lire(): boolean {
	try {
		return localStorage.getItem(CLE_REGLAGE) !== 'non';
	} catch {
		return true;
	}
}
/** Réglage « Siège apostolique vacant » : allumé d'office. */
export const siegeVacant = writable(lire());
export function reglerSiegeVacant(vacant: boolean) {
	siegeVacant.set(vacant);
	try {
		localStorage.setItem(CLE_REGLAGE, vacant ? 'oui' : 'non');
	} catch {
		/* rien à garder */
	}
}

/** Un verset et le répons qui le suit, aux prières fériales de Laudes et de Vêpres et à la fin des litanies des saints. */
const VERSETS = [
	/^℣\. Orémus pro beatíssimo Papa nostro N\.\n℟\. Dóminus consérvet eum,.*\n/gmu,
	/^℣\. Orémus et pro Antístite nostro N\.\n℟\. Stet et pascat in fortitúdine tua,.*\n/gmu,
	/^℣\. Orémus pro Pontífice nostro N\.\n℟\. Dóminus consérvet eum,.*\n/gmu
];
const ORAISON_DES_LITANIES = /^Omnípotens sempitérne Deus, miserére fámulo tuo Pontífici nostro N\.,.*\n/gmu;
/** Le bréviaire romain, le siège vacant ; le français, mis en regard du latin, suit. */
export const officeDuSiegeVacant = (corps: string): string =>
	[...VERSETS, ORAISON_DES_LITANIES]
		.reduce((c, r) => c.replace(r, ''), corps)
		.replaceAll('Ut domnum Apostólicum et omnes ecclesiásticos órdines', 'Ut omnes ecclesiásticos órdines');

/** Ce qu'un texte de la bibliothèque ne dit pas, le siège vacant : mots ou lignes entières, à la lettre. */
const OMISSIONS: Record<string, string> = {
	'paroissien:litanies-des-saints': 'le Souverain Pontife et ',
	'neuvaines-1886:nativite': '\n\n*Pour le Pape et nos différents besoins (prières du recueil, p. 24).*',
	'neuvaines-1886:assomption': '\n\n*O Dieu ! qui êtes le pasteur, etc. (oraison pour le Pape, comme dans la neuvaine de la Nativité.)*',
	'neuvaines-1886:annonciation': '\n\nO Dieu ! qui êtes le pasteur, etc. *(oraison pour le Pape)*',
	'neuvaines-1886:purification': '\n\nO Dieu, qui êtes le pasteur, etc. *(oraison pour le Pape)*'
};
export const TEXTES_DU_SIEGE = Object.keys(OMISSIONS);
/** Un texte (ou son extrait) tel qu'on le dit : sans ce qui regarde le pape si le siège est vacant. */
export const selonLeSiege = (id: string, corps: string, vacant = get(siegeVacant)): string =>
	vacant && OMISSIONS[id] ? corps.replace(OMISSIONS[id], '') : corps;

/** Les textes qui disent ce que sont « les intentions du Souverain Pontife » : ils portent la note du siège vacant. */
export const TEXTES_DES_INTENTIONS = [
	'thesaurisons:prieres-intentions-souverain-pontife',
	'desgenettes:cinq-prieres-intentions-souverain-pontife'
];
