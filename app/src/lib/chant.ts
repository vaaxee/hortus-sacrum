/**
 * Partitions de chant grégorien (data/chant/chant.json, engine/chant/construire.py) : l'Introït du jour et les quatre
 * antiennes finales à la Sainte Vierge. Les paroles de l'app ne sont pas touchées : quand le livre de chant diffère du
 * Missel, l'écart est dit sous la partition. Données et outil de dessin ne se chargent qu'à la demande.
 */
import type { Jour } from './calendrier.ts';

type Introit = NonNullable<Jour['introit']>;

export interface Piece {
	incipit: string;
	mode: string;
	/** Clé de `livres`. */
	livre: string;
	/** Vide pour un feuillet ajouté, sans numéro. */
	page: string;
	/** Feuillet ajouté au livre par l'éditeur pour une fête plus récente. */
	ajout?: string;
	/** `false` : notes seules, sans les signes de Solesmes (droits du livre incertains). */
	signes?: false;
	/** Notation GABC : l'antienne, l'alléluia du temps pascal (à part), le verset et le Gloria. */
	gabc: string;
	tp?: string;
	suite?: string;
}
export interface Chant {
	livres: Record<string, string>;
	pieces: Record<string, Piece>;
	/** « antienne|verset », tels que le calendrier les donne. */
	introits: Record<string, { piece: string; page?: string; ecart?: [missel: string, chant: string][] }>;
	antiennes: Record<Antienne, string>;
}
export interface Partition {
	piece: Piece;
	/** La source, en clair. */
	source: string;
	/** Notation à dessiner. */
	gabc: string;
	ecart: [missel: string, chant: string][];
}
export type Antienne = 'alma' | 'ave' | 'regina' | 'salve';

let lu: Promise<Chant> | undefined;
export const chargerChant = (): Promise<Chant> =>
	(lu ??= fetch('/data/chant/chant.json')
		.then((r) => {
			if (!r.ok) throw new Error(`chant.json : ${r.status}`);
			return r.json() as Promise<Chant>;
		})
		.catch((e) => {
			lu = undefined; // la prochaine ouverture essaiera de nouveau
			throw e;
		}));

/** Le texte latin d'un Introït, réduit à sa clé : l'antienne et le verset, sans références ni reprise. */
export function cleIntroit(la: string[]): string {
	const i = la.findIndex((l) => l.startsWith('v. '));
	const fin = la.findIndex((l, k) => k > i && /^(&|v\. )/.test(l));
	const verset = la.slice(i + 1, fin < 0 ? undefined : fin).filter((l) => !l.startsWith('!'));
	return `${la[i].slice(2).trim()}|${verset.join(' ')}`;
}

function composer(c: Chant, id: string, pascal: boolean, ecart: [string, string][] = [], ailleurs?: string): Partition {
	const piece = c.pieces[id];
	const n = ailleurs ?? piece.page;
	const page = n && `${n.includes('-') ? 'pages' : 'page'} ${n}`;
	return {
		piece,
		source: [c.livres[piece.livre], piece.ajout, page, piece.signes === false && 'notes seules, sans signes'].filter(Boolean).join(', '),
		gabc: `mode:${piece.mode};\n%%\n${[piece.gabc, pascal && piece.tp, piece.suite].filter(Boolean).join(' ')}`,
		ecart
	};
}

/** La partition de l'Introït, ou rien si le livre de chant ne l'a pas. */
export function partitionIntroit(c: Chant, introit: Introit, tempora?: string | null): Partition | undefined {
	const x = c.introits[cleIntroit(introit.la)];
	if (!x) return undefined;
	const p = composer(c, x.piece, !!tempora?.startsWith('Pasc'), x.ecart, x.page);
	// temps de la Passion : ni Gloria Patri, ni sa finale
	return introit.la.some((l) => l.startsWith('&Gloria')) ? p : { ...p, gabc: p.gabc.replace(/\(::\) Gló.*$/, '(::)') };
}
export const partitionAntienne = (c: Chant, a: Antienne): Partition => composer(c, c.antiennes[a], false);

/** Les prières de l'app qui sont une antienne finale à la Sainte Vierge. */
export const ANTIENNES: Readonly<Record<string, Antienne>> = {
	'weber:alma-redemptoris': 'alma',
	'weber:ave-regina-caelorum': 'ave',
	'beringer:regina-caeli': 'regina',
	'beringer:salve-regina': 'salve'
};
const DEBUTS: [Antienne, string][] = [
	['alma', 'alma redemptoris mater'],
	['ave', 'ave regina celorum'],
	['regina', 'regina celi letare'],
	['salve', 'salve regina']
];
/** L'antienne qui termine une heure de l'office (la dernière nommée dans son texte), s'il y en a une. */
export function antienneFinale(texte: string): Antienne | undefined {
	const t = texte
		.toLowerCase()
		.replace(/[æœǽ]/g, 'e')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-z]+/g, ' ');
	return DEBUTS.map(([a, d]) => [t.lastIndexOf(d), a] as const)
		.filter(([i]) => i >= 0)
		.sort((x, y) => y[0] - x[0])[0]?.[1];
}

/** Dessine une notation GABC en SVG, à la largeur donnée ; `corps` : la taille des paroles, en pixels. */
export async function dessiner(gabc: string, largeur: number, corps: number): Promise<string> {
	const { ChantContext, ChantScore, Gabc } = await import('exsurge-ts');
	const c = new ChantContext();
	c.textColor = c.neumeLineColor = c.staffLineColor = 'currentColor';
	c.setRubricColor('var(--hs-rubrique)');
	c.setFont("'EB Garamond', Garamond, serif", corps);
	c.setStaffHeight(corps * 1.8);
	const s = new ChantScore(c, Gabc.createMappingsFromSource(c, gabc), true);
	s.performLayout(c);
	s.layoutChantLines(c, largeur);
	return s.createSvg(c);
}
