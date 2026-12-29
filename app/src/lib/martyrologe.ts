/**
 * Les éloges du Martyrologe tels qu'on les montre. Le texte livré (data/calendar, d'après Divinum Officium) n'est pas
 * touché : seules des marques propres à la source sont lues ici, au lieu d'être montrées brutes.
 * - « /: … :/ » (25 décembre) entoure ce que dit la rubrique (« Ici on élève la voix… ») ;
 * - « _ » est une ligne de séparation entre deux éloges (6-8 décembre, 2 novembre), non un éloge ;
 * - « @:… » est un renvoi que la source n'a pas résolu en français (1er janvier) : le latin, s'il existe, reste.
 */
import { rendre } from './markup.ts';

export interface Eloge {
	cle: string;
	texte: string;
	texte_la?: string | null;
}

const VIDE = /^\s*(?:_\s*)?$/;
const RENVOI = /^\s*@:/;
const lisible = (t: string | null | undefined) => (t && !VIDE.test(t) && !RENVOI.test(t) ? t : '');

/** Les éloges du jour, sans les lignes de séparation ; un renvoi non résolu laisse la place au texte de l'autre langue. */
export const eloges = (liste: Eloge[]): Eloge[] =>
	liste.map((m) => ({ ...m, texte: lisible(m.texte), texte_la: lisible(m.texte_la) || null })).filter((m) => m.texte || m.texte_la);

/** « /: … :/ » en rubrique. En français, la marque qui ouvre est deux fois retournée (« :/ … :/ ») ; une latine est doublée. */
const RUBRIQUE = /\s*[/:]{2}\s*([^/]*?)\s*:{1,2}\/\s*/g;
export const avecRubriques = (texte: string): string =>
	texte
		.replace(RUBRIQUE, (_, dit: string) => ` [r]${dit}[/r] `)
		.replace(/ {2,}/g, ' ')
		.replace(/(?<=\[\/r\]) (?=[,.;])/g, '')
		.trim();

export const rendreEloge = (texte: string): string => rendre(avecRubriques(texte));
