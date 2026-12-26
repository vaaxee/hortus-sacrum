/**
 * Le chapelet grain à grain (audit du 24 décembre 2026) : une autre façon de dire les cinq dizaines que la page porte déjà.
 * Aucun texte ici : titres, offrandes et prières de fin de dizaine viennent des sections de la page. Fonctions pures, et la
 * place gardée sur l'appareil, selon la même règle que la reprise d'une lecture (reprise.ts).
 */
import { valable } from './reprise.ts';

/** Une dizaine : le Notre Père, dix Je vous salue, puis le Gloire soit au Père et ce que la page met à la fin. */
const PAR_DIZAINE = 12;
export const PAS = 5 * PAR_DIZAINE;

export type Pas = { dizaine: number; genre: 'pater' | 'ave' | 'gloria'; /** Rang du Je vous salue, de 1 à 10. */ rang: number };

/** Ce qui se dit au pas `n` (0 : le premier Notre Père) ; null quand les cinq dizaines sont dites. */
export function pasDe(n: number): Pas | null {
	if (n < 0 || n >= PAS) return null;
	const r = n % PAR_DIZAINE;
	return { dizaine: Math.floor(n / PAR_DIZAINE), genre: r === 0 ? 'pater' : r <= 10 ? 'ave' : 'gloria', rang: r <= 10 ? r : 0 };
}

export interface Mystere {
	/** Titre tel que le livre l'imprime. */
	titre: string;
	offrande: string;
	/** Ce qui suit la dizaine, dans la même section. */
	fin: string;
}
/** Un mystère dans le texte d'une section : titre, offrande, puis la consigne « Notre Père. Dix fois… », puis la fin. */
export function mystereDe(corps: string): Mystere | null {
	const m = /^### (\d+° [^\n]+)\n+([\s\S]*?)\n+\*Notre Père[^\n]*\*\s*([\s\S]*)$/m.exec(corps);
	return m && { titre: m[1].trim(), offrande: m[2].trim(), fin: m[3].trim() };
}

/**
 * Le fruit du mystère, première ligne du Rosaire-Vivant (« *Fruit du Mystère :* l'Humilité. »), et la petite prière qui le suit.
 * La page montre le fruit sous le titre du mystère et garde la prière après la dizaine (décision du 26 déc.).
 */
export function fruitDe(corps: string): { fruit: string; priere: string } | null {
	const m = /^(\*Fruit d[ue] myst[^\n]*)\n\s*\n([\s\S]+)$/i.exec(corps.trim());
	return m && { fruit: m[1], priere: m[2] };
}

// ---- le dessin : cinquante-cinq grains sur une boucle, à partir du bas, dans le sens des aiguilles d'une montre

export interface Grain {
	x: number;
	y: number;
	gros: boolean;
	/** Le pas où ce grain se dit. */
	pas: number;
}
export const CADRE = { l: 340, h: 400 };
export const CHEMIN = 'M170 384C80 384 16 300 16 196S86 16 170 16S324 92 324 196S260 384 170 384';
type P = [number, number];
const COURBES: [P, P, P, P][] = [
	[
		[170, 384],
		[80, 384],
		[16, 300],
		[16, 196]
	],
	[
		[16, 196],
		[16, 92],
		[86, 16],
		[170, 16]
	],
	[
		[170, 16],
		[254, 16],
		[324, 92],
		[324, 196]
	],
	[
		[324, 196],
		[324, 300],
		[260, 384],
		[170, 384]
	]
];

function boucle(): { grains: Grain[]; part: number[] } {
	const points: P[] = COURBES.flatMap(([a, b, c, d]) =>
		Array.from({ length: 200 }, (_, i): P => {
			const t = i / 200;
			const u = 1 - t;
			const f = (k: 0 | 1) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
			return [f(0), f(1)];
		})
	);
	points.push([170, 384]);
	const cumul = [0];
	for (let i = 1; i < points.length; i++)
		cumul.push(cumul[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
	const longueur = cumul[cumul.length - 1];
	// un gros grain tient la place de deux ; un vide au bas, sous la croix
	const poids = Array.from({ length: 55 }, (_, i) => (i % 11 ? 1 : 2));
	const total = poids.reduce((a, b) => a + b, 0) + 2;
	const grains: Grain[] = [];
	const part: number[] = [];
	let place = 1;
	poids.forEach((p, i) => {
		const s = ((place + p / 2) / total) * longueur;
		const k = Math.max(
			1,
			cumul.findIndex((c) => c >= s)
		);
		const [[x0, y0], [x1, y1]] = [points[k - 1], points[k]];
		const t = (s - cumul[k - 1]) / (cumul[k] - cumul[k - 1]);
		const arrondi = (v: number) => Math.round(v * 10) / 10;
		const pas = Math.floor(i / 11) * PAR_DIZAINE + (i % 11);
		grains.push({ x: arrondi(x0 + t * (x1 - x0)), y: arrondi(y0 + t * (y1 - y0)), gros: i % 11 === 0, pas });
		part[pas] = s / longueur;
		// au Gloire soit au Père, on est entre la dizaine dite et le gros grain suivant
		if (i % 11 === 10) part[pas + 1] = (place + p + 0.4) / total;
		place += p;
	});
	part[PAS] = 1;
	return { grains, part };
}
/** `PARTS[n]` : part de la boucle parcourue au pas `n`, de 0 à 1. */
export const { grains: GRAINS, part: PARTS } = boucle();

// ---- la place gardée

interface Garde {
	date: string;
	/** Sous-titre de la page (« Mystères joyeux ») : les autres mystères du même jour ont leur propre compte. */
	mysteres: string;
	n: number;
	vuLe: number;
}
const CLE = 'chapelet-grains';

export function grainDit(date: string, mysteres: string, maintenant = new Date()): number {
	try {
		const g = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Garde | null;
		return g && g.date === date && g.mysteres === mysteres && valable(g, maintenant) ? Math.min(PAS, Math.max(0, g.n)) : 0;
	} catch {
		return 0;
	}
}
export function garderGrain(date: string, mysteres: string, n: number, maintenant = new Date()): void {
	try {
		if (n > 0) localStorage.setItem(CLE, JSON.stringify({ date, mysteres, n, vuLe: maintenant.getTime() } satisfies Garde));
		else localStorage.removeItem(CLE);
	} catch {
		/* stockage indisponible : le compte ne se garde pas */
	}
}
