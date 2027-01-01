/**
 * Dessin de l'arche du parcours : le tracé (arc plein cintre en latine, portique droit en grecque, arc
 * brisé en française, la nuit) partagé en
 * autant de rameaux que de prières. Géométrie pure et sans hasard : mêmes nombres, même dessin.
 */
export const LARGEUR = 100;
export const HAUTEUR = 118;
const MARGE = 3;

export interface Point {
	x: number;
	y: number;
	/** Direction du tracé en ce point, en degrés. */
	angle: number;
}
export interface Segment {
	/** Tracé du segment. */
	d: string;
	/** Où il prend naissance : l'origine de sa pousse. */
	depart: Point;
	/** Points d'attache de ses feuilles (latine) ou de ses tesselles (grecque). */
	attaches: Point[];
}

type Trace = { longueur: number; a: (s: number) => Point };

/** Pied gauche, arc plein cintre, pied droit. */
function cintre(): Trace {
	const r = LARGEUR / 2 - MARGE;
	const pied = HAUTEUR - LARGEUR / 2;
	const arc = Math.PI * r;
	return {
		longueur: 2 * pied + arc,
		a(s) {
			if (s <= pied) return { x: MARGE, y: HAUTEUR - s, angle: -90 };
			if (s >= pied + arc) return { x: LARGEUR - MARGE, y: LARGEUR / 2 + (s - pied - arc), angle: 90 };
			const t = (s - pied) / r;
			return { x: LARGEUR / 2 - r * Math.cos(t), y: LARGEUR / 2 - r * Math.sin(t), angle: (t * 180) / Math.PI - 90 };
		}
	};
}

/** Pied gauche, linteau, pied droit : la grecque n'a pas de courbe de structure. */
function portique(): Trace {
	const pied = HAUTEUR - MARGE;
	const linteau = LARGEUR - 2 * MARGE;
	return {
		longueur: 2 * pied + linteau,
		a(s) {
			if (s <= pied) return { x: MARGE, y: HAUTEUR - s, angle: -90 };
			if (s >= pied + linteau) return { x: LARGEUR - MARGE, y: MARGE + (s - pied - linteau), angle: 90 };
			return { x: MARGE + (s - pied), y: MARGE, angle: 0 };
		}
	};
}

/** Pied gauche, deux arcs de même rayon qui se joignent à la clef, pied droit : les centres sont sur la ligne des naissances. */
const OGIVE = { r: 75.2, y: 72.7 };
function ogive(): Trace {
	const { r, y } = OGIVE;
	const pied = HAUTEUR - y;
	const montee = Math.acos((r + MARGE - LARGEUR / 2) / r);
	const arc = r * montee;
	return {
		longueur: 2 * (pied + arc),
		a(s) {
			if (s <= pied) return { x: MARGE, y: HAUTEUR - s, angle: -90 };
			if (s >= pied + 2 * arc) return { x: LARGEUR - MARGE, y: y + (s - pied - 2 * arc), angle: 90 };
			const gauche = s < pied + arc;
			const t = gauche ? (s - pied) / r : (pied + 2 * arc - s) / r;
			const x = MARGE + r - r * Math.cos(t);
			const tangente = 90 - (t * 180) / Math.PI;
			return { x: gauche ? x : LARGEUR - x, y: y - r * Math.sin(t), angle: gauche ? -tangente : tangente };
		}
	};
}

export type Forme = 'cintre' | 'portique' | 'ogive';
const TRACES: Record<Forme, () => Trace> = { cintre, portique, ogive };

const n = (v: number) => String(Math.round(v * 100) / 100);

/** Le même tracé, parcouru depuis le pied droit. */
const rebours = (t: Trace): Trace => ({
	longueur: t.longueur,
	a: (s) => {
		const p = t.a(t.longueur - s);
		return { ...p, angle: p.angle + 180 };
	}
});

/**
 * Les rameaux, dans l'ordre où ils poussent : un au pied gauche, un au pied droit, et ainsi jusqu'à la clef. `pas` : écart
 * entre deux attaches ; `depuis` : place de la première dans le rameau (fraction de sa longueur). Un nombre impair donne un
 * rameau de plus : les deux côtés se répondent toujours (le dernier vient avec la croix).
 */
export function rameaux(forme: Forme, total: number, pas: number, depuis = 0.5): Segment[] {
	const gauche = TRACES[forme]();
	const cotes = [gauche, rebours(gauche)];
	const parCote = Math.ceil(total / 2);
	const part = gauche.longueur / 2 / parCote;
	return Array.from({ length: 2 * parCote }, (_, i) => {
		const trace = cotes[i % 2];
		const debut = Math.floor(i / 2) * part;
		const points: Point[] = [];
		for (let s = 0; s < part; s += 1.5) points.push(trace.a(debut + s));
		points.push(trace.a(debut + part));
		const attaches: Point[] = [];
		for (let s = part * depuis; s < part - 0.01; s += pas) attaches.push(trace.a(debut + s));
		return { d: 'M' + points.map((p) => `${n(p.x)} ${n(p.y)}`).join('L'), depart: trace.a(debut), attaches };
	});
}

/** L'embrasure, où se tient l'œuvre : le même tracé, en retrait ; points de 0 à 1 dans sa boîte, d'un pied à l'autre. */
export function embrasure(forme: Forme): [x: number, y: number][] {
	const t = TRACES[forme]();
	const N = 64;
	const haut = forme === 'ogive' ? t.a(t.longueur / 2).y : MARGE;
	const points = Array.from({ length: N + 1 }, (_, i) => t.a((t.longueur * i) / N));
	// les angles droits du portique ne tombent pas sur un point régulier
	if (forme === 'portique')
		points.splice(0, points.length, t.a(0), t.a(HAUTEUR - MARGE), t.a(HAUTEUR - MARGE + LARGEUR - 2 * MARGE), t.a(t.longueur));
	return points.map((p) => [(p.x - MARGE) / (LARGEUR - 2 * MARGE), (p.y - haut) / (HAUTEUR - haut)]);
}
const cent = (v: number) => `${n(v * 100)}%`;
export const decoupe = (forme: Forme): string =>
	`polygon(${embrasure(forme)
		.map(([x, y]) => `${cent(x)} ${cent(y)}`)
		.join(',')})`;

/**
 * Un plein écran percé d'une embrasure : `boite` est la sienne, agrandie `echelle` fois autour de son milieu. Toujours le même
 * nombre de points : d'une échelle à l'autre, le navigateur ouvre le trou sans à-coup.
 */
export function perce(
	forme: Forme,
	boite: { x: number; y: number; l: number; h: number },
	ecran: { l: number; h: number },
	echelle: number
): string {
	const px = (x: number, y: number) => `${n(x)}px ${n(y)}px`;
	const trou = embrasure(forme).map(([x, y]) =>
		px(boite.x + boite.l * (0.5 + (x - 0.5) * echelle), boite.y + boite.h * (0.5 + (y - 0.5) * echelle))
	);
	const bord = [px(0, 0), px(ecran.l, 0), px(ecran.l, ecran.h), px(0, ecran.h), px(0, 0)];
	return `polygon(evenodd,${[...bord, ...trou, trou[0], px(0, 0)].join(',')})`;
}

/** Le tracé entier, d'un trait : l'arche nue. */
export const contour = (forme: Forme): string => {
	const haut = {
		cintre: `V${LARGEUR / 2}A${LARGEUR / 2 - MARGE} ${LARGEUR / 2 - MARGE} 0 0 1 ${LARGEUR - MARGE} ${LARGEUR / 2}`,
		portique: `V${MARGE}H${LARGEUR - MARGE}`,
		ogive: `V${OGIVE.y}A${OGIVE.r} ${OGIVE.r} 0 0 1 ${LARGEUR / 2} ${n(ogive().a(ogive().longueur / 2).y)}A${OGIVE.r} ${OGIVE.r} 0 0 1 ${LARGEUR - MARGE} ${OGIVE.y}`
	}[forme];
	return `M${MARGE} ${HAUTEUR}${haut}V${HAUTEUR}`;
};
