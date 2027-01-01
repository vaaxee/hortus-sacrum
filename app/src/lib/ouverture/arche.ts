/**
 * Dessin de l'arche du parcours : le tracé (arc plein cintre, ou portique droit en grecque) partagé en autant de
 * segments que de questions. Géométrie pure et sans hasard : mêmes nombres, même dessin.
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

export type Forme = 'cintre' | 'portique';
const TRACES: Record<Forme, () => Trace> = { cintre, portique };

const n = (v: number) => String(Math.round(v * 100) / 100);

/**
 * `total` segments bout à bout le long du tracé. `pas` : écart entre deux attaches ; `depuis` : place de la première dans
 * le segment (fraction de sa longueur).
 */
export function segments(forme: Forme, total: number, pas: number, depuis = 0.5): Segment[] {
	const trace = TRACES[forme]();
	const part = trace.longueur / total;
	return Array.from({ length: total }, (_, i) => {
		const debut = i * part;
		const points: Point[] = [];
		for (let s = 0; s < part; s += 1.5) points.push(trace.a(debut + s));
		points.push(trace.a(debut + part));
		const attaches: Point[] = [];
		for (let s = part * depuis; s < part - 0.01; s += pas) attaches.push(trace.a(debut + s));
		return { d: 'M' + points.map((p) => `${n(p.x)} ${n(p.y)}`).join('L'), depart: trace.a(debut), attaches };
	});
}

/** Le tracé entier, d'un trait : l'arche nue. */
export const contour = (forme: Forme): string => {
	const haut = {
		cintre: `V${LARGEUR / 2}A${LARGEUR / 2 - MARGE} ${LARGEUR / 2 - MARGE} 0 0 1 ${LARGEUR - MARGE} ${LARGEUR / 2}`,
		portique: `V${MARGE}H${LARGEUR - MARGE}`
	}[forme];
	return `M${MARGE} ${HAUTEUR}${haut}V${HAUTEUR}`;
};
