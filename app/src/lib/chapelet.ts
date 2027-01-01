/**
 * Le chapelet grain à grain (audit du 24 décembre 2026) : une autre façon de dire les cinq dizaines que la page porte déjà.
 * Aucun texte ici : titres, offrandes et prières de fin de dizaine viennent des sections de la page. Fonctions pures, et la
 * place gardée sur l'appareil, selon la même règle que la reprise d'une lecture (reprise.ts).
 */
import { valable } from './reprise.ts';

/** La forme d'un chapelet : des groupes d'un gros grain et de petits grains, puis, pour certains, quelques gros grains. */
export interface Forme {
	/** Clé de la place gardée sur l'appareil. */
	cle: string;
	groupes: number;
	/** Je vous salue de chaque groupe. */
	petits: number;
	/** Un pas de plus à la fin de chaque groupe, sans grain : le Gloire soit au Père et ce que la page met après la dizaine. */
	gloria: boolean;
	/** Gros grains dits après les groupes (un Notre Père chacun). */
	queue: number;
	/** Les Je vous salue sont dessinés en étoiles. */
	etoiles?: true;
}
/** Une dizaine : le Notre Père, dix Je vous salue, puis le Gloire soit au Père et ce que la page met à la fin. */
export const ROSAIRE: Forme = { cle: 'chapelet-grains', groupes: 5, petits: 10, gloria: true, queue: 0 };
/**
 * Le chapelet des saints Anges : « neuf dizaines composées d'un gros grain et de trois petits ; il se termine par quatre
 * autres grains » (Beringer 1925, t. I, n° 913).
 */
export const ANGELIQUE: Forme = { cle: 'chapelet-grains:angelique', groupes: 9, petits: 3, gloria: false, queue: 4 };

/**
 * La petite couronne : trois fois un Notre Père, quatre Je vous salue et un Gloire au Père. Elle a son fondement dans la femme
 * « couronnée de douze étoiles » (Montfort, Traité, Gaume, 1843, p. 204) : ses douze Je vous salue sont douze étoiles.
 */
export const PETITE_COURONNE: Forme = {
	cle: 'chapelet-grains:petite-couronne',
	groupes: 3,
	petits: 4,
	gloria: true,
	queue: 0,
	etoiles: true
};

const parGroupe = (f: Forme) => 1 + f.petits + (f.gloria ? 1 : 0);
export const pasDeLaForme = (f: Forme) => f.groupes * parGroupe(f) + f.queue;
export const PAS = pasDeLaForme(ROSAIRE);

export type Pas = {
	/** Rang du groupe ; pour les gros grains de la fin, le nombre de groupes. */
	dizaine: number;
	genre: 'pater' | 'ave' | 'gloria';
	/** Rang du Je vous salue dans le groupe, ou du Notre Père parmi ceux de la fin ; à partir de 1. */
	rang: number;
	/** Un des gros grains de la fin. */
	queue?: true;
};

/** Ce qui se dit au pas `n` (0 : le premier Notre Père) ; null quand tout est dit. */
export function pasDe(n: number, f: Forme = ROSAIRE): Pas | null {
	if (n < 0 || n >= pasDeLaForme(f)) return null;
	const g = parGroupe(f);
	if (n >= f.groupes * g) return { dizaine: f.groupes, genre: 'pater', rang: n - f.groupes * g + 1, queue: true };
	const r = n % g;
	return { dizaine: Math.floor(n / g), genre: r === 0 ? 'pater' : r <= f.petits ? 'ave' : 'gloria', rang: r <= f.petits ? r : 0 };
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

/** Réponse (reponses.ts) qui allume les méditations selon le temps et le jour ; sans elle, la page reste celle de tous. */
export const SELON_LE_TEMPS = 'chapelet-selon-le-temps';

/** Au-delà, une seule phrase suffit à l'ouverture d'une méditation. */
const ASSEZ = 110;
const TROP = 300;
const APPEL = 15;
/** Fins de phrase où l'on peut couper : suivies d'une majuscule, hors abréviation, italique et guillemets refermés. */
function finsDePhrase(t: string): number[] {
	return [...t.matchAll(/[.!?…]+[*»)]*(?=\s+[*«(—]*\s*\p{Lu}|\s*$)/gu)]
		.map((m) => [m.index, m.index + m[0].length])
		.filter(([i, fin]) => {
			const avant = t.slice(0, fin);
			if (/(?:^|[\s.(-])\p{Lu}[\p{Ll}]?$/u.test(t.slice(0, i))) return false;
			return (avant.split('*').length - 1) % 2 === 0 && avant.split('«').length === avant.split('»').length;
		})
		.map(([, fin]) => fin);
}
/** La première phrase d'un texte, ou les deux premières si elles sont courtes : toujours le début exact du texte. */
export function debutDe(texte: string): string {
	// « O Jésus ! » n'est qu'un appel : on ne coupe pas après lui
	const [une, deux] = finsDePhrase(texte).filter((fin, i, l) => fin === texte.length || fin - (l[i - 1] ?? 0) > APPEL);
	if (une === undefined) return texte;
	return texte.slice(0, une < ASSEZ && deux !== undefined && deux <= TROP ? deux : une);
}

/** Une méditation prête à montrer : rien n'est réécrit, tout est un morceau exact du texte du livre. */
export interface MeditationLue {
	/** L'offrande propre du livre, qui tient la place de celle de la méthode. */
	offrande?: string;
	/** La ligne du fruit, quand le livre le nomme ; elle est aussi dans `tout`, à sa place. */
	fruit?: string;
	/** Une ou deux phrases, visibles d'emblée. */
	debut: string;
	/** Le texte entier, sans l'offrande ; absent quand `debut` dit déjà tout. */
	tout?: string;
}
/** Le texte d'une méditation, tel que la page le montre. Le fruit, quand le livre le nomme, ouvre avec sa prière. */
export function meditationDe(corps: string, avecOffrande = false): MeditationLue {
	let tout = corps.trim();
	let offrande: string | undefined;
	if (avecOffrande) {
		const i = tout.search(/\n\s*\n/);
		if (i > 0) [offrande, tout] = [tout.slice(0, i), tout.slice(i).trim()];
	}
	const m = /^(\*Fruit d[ue] myst[^\n]*)\n\s*\n([\s\S]+)$/im.exec(tout);
	const debut = debutDe(m ? m[2] : tout);
	return { ...(offrande && { offrande }), ...(m && { fruit: m[1] }), debut, ...((m || debut !== tout) && { tout }) };
}

/** Une salutation de la couronne angélique : la ligne qui dit quoi réciter, puis la salutation, telles qu'imprimées. */
export interface Salutation {
	titre: string;
	texte: string;
}
/** Les salutations d'un texte : chaque partie « ### 1. … » avec ce qui la suit, jusqu'à la suivante. */
export function salutationsDe(corps: string): Salutation[] {
	return corps.split(/^(?=### \d+\. )/m).flatMap((b) => {
		const m = /^### (\d+\. [^\n]+)\n+([\s\S]+)$/.exec(b.trim());
		return m ? [{ titre: m[1].trim(), texte: m[2].trim() }] : [];
	});
}

/**
 * Une des trois couronnes de la petite couronne (Quérard, 1898) : sous « ## I — Notre Père », quatre « ### 1. Je vous salue,
 * Marie », chacun avec sa louange, puis la dernière ligne, « *Gloire au Père…* ».
 */
export function couronneDe(corps: string): { louanges: string[]; fin: string } | null {
	const [tete, ...parties] = corps.trim().split(/^### \d+\. Je vous salue, Marie\n+/m);
	const i = parties.at(-1)?.lastIndexOf('\n\n') ?? -1;
	if (!/^## I{1,3} — Notre Père\s*$/.test(tete) || parties.length !== PETITE_COURONNE.petits || i < 0) return null;
	const derniere = parties[parties.length - 1];
	return { louanges: [...parties.slice(0, -1), derniere.slice(0, i)].map((x) => x.trim()), fin: derniere.slice(i).trim() };
}

// ---- le dessin : les grains sur une boucle, à partir du bas, dans le sens des aiguilles d'une montre

export interface Grain {
	x: number;
	y: number;
	gros: boolean;
	/** Le pas où ce grain se dit. */
	pas: number;
}
export const CADRE = { l: 340, h: 400 };
/** Une étoile à cinq branches, au centre du grain. */
export const ETOILE = `M${Array.from({ length: 10 }, (_, i) => {
	const [r, a] = [i % 2 ? 4.4 : 10, (Math.PI * i) / 5];
	return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
}).join('L')}Z`;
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

function boucle(f: Forme): { grains: Grain[]; part: number[] } {
	const g = parGroupe(f);
	const enGroupes = f.groupes * (1 + f.petits);
	const nPas = pasDeLaForme(f);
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
	const gros = (i: number) => i >= enGroupes || i % (1 + f.petits) === 0;
	const poids = Array.from({ length: enGroupes + f.queue }, (_, i) => (gros(i) ? 2 : 1));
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
		const pas = i >= enGroupes ? f.groupes * g + (i - enGroupes) : Math.floor(i / (1 + f.petits)) * g + (i % (1 + f.petits));
		grains.push({ x: arrondi(x0 + t * (x1 - x0)), y: arrondi(y0 + t * (y1 - y0)), gros: gros(i), pas });
		part[pas] = s / longueur;
		// au Gloire soit au Père, on est entre la dizaine dite et le gros grain suivant
		if (f.gloria && i < enGroupes && i % (1 + f.petits) === f.petits) part[pas + 1] = (place + p + 0.4) / total;
		place += p;
	});
	part[nPas] = 1;
	return { grains, part };
}
const DESSINS = new Map<Forme, ReturnType<typeof boucle>>();
/** Les grains d'une forme et, pour chaque pas `n`, la part de la boucle parcourue, de 0 à 1. */
export function dessinDe(f: Forme): { grains: Grain[]; part: number[] } {
	let d = DESSINS.get(f);
	if (!d) DESSINS.set(f, (d = boucle(f)));
	return d;
}
/** `PARTS[n]` : part de la boucle parcourue au pas `n`, de 0 à 1. */
export const { grains: GRAINS, part: PARTS } = dessinDe(ROSAIRE);

// ---- la place gardée

interface Garde {
	date: string;
	/** Sous-titre de la page (« Mystères joyeux ») : les autres mystères du même jour ont leur propre compte. */
	mysteres: string;
	n: number;
	vuLe: number;
}

export function grainDit(date: string, mysteres: string, maintenant = new Date(), f: Forme = ROSAIRE): number {
	try {
		const g = JSON.parse(localStorage.getItem(f.cle) ?? 'null') as Garde | null;
		return g && g.date === date && g.mysteres === mysteres && valable(g, maintenant) ? Math.min(pasDeLaForme(f), Math.max(0, g.n)) : 0;
	} catch {
		return 0;
	}
}
export function garderGrain(date: string, mysteres: string, n: number, maintenant = new Date(), f: Forme = ROSAIRE): void {
	try {
		if (n > 0) localStorage.setItem(f.cle, JSON.stringify({ date, mysteres, n, vuLe: maintenant.getTime() } satisfies Garde));
		else localStorage.removeItem(f.cle);
	} catch {
		/* stockage indisponible : le compte ne se garde pas */
	}
}
