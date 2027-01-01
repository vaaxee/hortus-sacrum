/**
 * « Le lecteur », « Tous » : qui parle, dans la prière en famille de saint Jean Eudes. Le livre le dit en une fois, dans sa
 * rubrique (« lui seul lit tout haut ce qui est imprimé en lettres italiques, et […] les autres disent tout haut avec lui les
 * actes et prières ») ; ces repères le redisent là où la voix change. Au rendu seulement : aucun mot du livre ne bouge.
 */
import { genreDe } from './regard.ts';

export type Voix = 'Le lecteur' | 'Tous';

export const PRIERE_EN_FAMILLE = 'eudes1906:priere-en-famille';
const DEBUT = '## Exercice de piété pour le soir';
/** Avant l'exercice, les rubriques disent qui parle ; tout y est latin, donc en italique : la règle du livre n'y vaut pas. */
const INVOCATION: [string, Voix][] = [
	['*Veni sancte Spiritus', 'Le lecteur'],
	['*Reple tuorum corda', 'Tous'],
	['*Emitte spiritum', 'Le lecteur'],
	['*Et renovabis', 'Tous'],
	['Oremus. Deus, qui corda', 'Le lecteur']
];

/** Les paragraphes devant lesquels dire qui parle (indice → voix), et seulement quand la voix change. */
export function reperes(id: string, paragraphes: string[]): Map<number, Voix> {
	const out = new Map<number, Voix>();
	if (id !== PRIERE_EN_FAMILLE) return out;
	let exercice = false;
	let oraisons = false;
	let avant: Voix | undefined;
	paragraphes.forEach((p, k) => {
		if (p.startsWith('## ')) {
			exercice ||= p === DEBUT;
			oraisons = p === '## Oremus';
			avant = undefined;
			return;
		}
		if (genreDe(p) === 'rubrique') {
			// après une rubrique, le livre rend la parole au semainier : ses oraisons sont finies
			if (oraisons) oraisons = false;
			avant = undefined;
			return;
		}
		let voix: Voix | undefined;
		if (!exercice) voix = INVOCATION.find(([d]) => p.startsWith(d))?.[1];
		else if (p.startsWith('℟.')) voix = 'Tous';
		else if (p.startsWith('℣.') || oraisons || p.startsWith('*')) voix = 'Le lecteur';
		else voix = 'Tous';
		if (voix && voix !== avant) out.set(k, voix);
		avant = voix;
	});
	return out;
}
