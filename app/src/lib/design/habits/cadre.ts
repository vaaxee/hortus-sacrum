/**
 * Habits des grandes fêtes — le cadre de l'arche : un retable. L'arche garde sa courbe et sa couleur liturgique ; autour
 * d'elle, une bande historiée qui monte des deux pieds à la clef, deux écoinçons, un médaillon à la clef, un autre au pied.
 * Géométrie pure : une largeur, une hauteur, un dessin ; le même tracé pour les mêmes mesures. Le côté droit est le miroir du
 * gauche, sauf les écoinçons que la fête veut différents.
 */
import { poser, type Motif } from './motifs.ts';

const n = (x: number) => String(Math.round(x * 100) / 100);

/** Le chemin de la bande, côté gauche, du pied (s = 0) à la clef (s = L). */
export interface Voie {
	/** Largeur de la bande. */
	b: number;
	/** Longueur du montant, puis longueur totale, jusqu'au bord du médaillon de la clef. */
	montant: number;
	L: number;
	/** Le point à la distance s, écarté de d vers le dehors ; `rot` : la direction qui monte vers la clef. */
	en(s: number, d?: number): { x: number; y: number; rot: number };
}
/** Ce que porte la bande : un dessin qui suit la voie. */
export type Bande = (v: Voie) => string;

export interface DessinDuCadre {
	bande: Bande;
	/** Écoinçon de gauche (et de droite, en miroir, si `ecoinconDroit` manque) : motif de rayon 10. */
	ecoincon: Motif;
	ecoinconDroit?: Motif;
	/** Petit motif qui file dans les pointes des écoinçons. */
	semis: Motif;
	clef: Motif;
	pied: Motif;
	/** Pièce des deux angles du bas. */
	angle: Motif;
}

/** Échelle d'un motif de rayon 10 qui remplit la part `f` de la largeur de la bande. */
const ech = (v: Voie, f = 0.84) => (v.b * f) / 20;
/** `combien` places égales entre de et a. */
const places = (de: number, a: number, pas: number) => {
	const k = Math.max(1, Math.round((a - de) / pas));
	return Array.from({ length: k }, (_, i) => de + ((i + 0.5) * (a - de)) / k);
};
/** Tracé continu le long de la voie : écart d(s), et glissement g(s) le long du chemin. */
function fil(v: Voie, d: (s: number) => number, ton: string, ep: number, de = 0, a = v.L, g: (s: number) => number = () => 0): string {
	const pts: string[] = [];
	const k = Math.ceil((a - de) / 2.2);
	for (let i = 0; i <= k; i++) {
		const s = de + ((a - de) * i) / k;
		const p = v.en(Math.max(0, s + g(s)), d(s));
		pts.push(`${n(p.x)} ${n(p.y)}`);
	}
	return `<path d="M${pts.join('L')}" fill="none" stroke="${ton}" stroke-width="${n(ep)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const place = (v: Voie, m: Motif, s: number, d = 0, e = ech(v), tourne = 0) => {
	const p = v.en(s, d);
	return poser(m, p.x, p.y, e, p.rot + tourne);
};

/** Des motifs l'un après l'autre. `f` : part de la largeur que chacun remplit ; `pas` : en largeurs de bande. */
export const suite =
	(motifs: [Motif, number][], pas: number): Bande =>
	(v) =>
		places(0, v.L, pas * v.b)
			.map((s, i) => place(v, motifs[i % motifs.length][0], s, 0, ech(v, motifs[i % motifs.length][1])))
			.join('');
/** Une tige qui ondule, une feuille ou une fleur dans chaque creux. */
export const rinceau =
	(motifs: [Motif, number][], pas: number, { tige = '%a', feuille = '', epines = false } = {}): Bande =>
	(v) => {
		const lieux = places(0, v.L, pas * v.b);
		const demi = lieux.length > 1 ? lieux[1] - lieux[0] : v.L;
		const A = 0.25 * v.b;
		const d = (s: number) => A * Math.sin((Math.PI * s) / demi);
		return (
			fil(v, d, tige, v.b * 0.075) +
			lieux
				.map((s, i) => {
					const cote = i % 2 ? 1 : -1;
					const [m, f] = motifs[i % motifs.length];
					return (
						(feuille ? place(v, feuille, s - demi * 0.36, cote * A * -0.45, ech(v, 0.72), cote * -28) : '') +
						(epines
							? place(v, '<path d="M-1.300 0L0-7L1.300 0Z" fill="%a"/>', s + demi * 0.28, d(s + demi * 0.28), ech(v, 0.8), cote * 62)
							: '') +
						place(v, m, s, cote * A * 0.62, ech(v, f), 0)
					);
				})
				.join('')
		);
	};
/** La couronne d'épines : deux tiges qui s'entrelacent, une épine à chaque détour, une goutte dans chaque maille. */
export const epines =
	(goutte: Motif): Bande =>
	(v) => {
		const lieux = places(0, v.L, 0.98 * v.b);
		const demi = lieux.length > 1 ? lieux[1] - lieux[0] : v.L;
		const tige = (cote: number, ton: string) => fil(v, (s) => cote * 0.2 * v.b * Math.sin((Math.PI * s) / demi), ton, v.b * 0.085);
		const pointe = '<path d="M-1.300 0L0-6.600L1.300 0Z" fill="%a"/>';
		return (
			lieux
				.map(
					(s) => [1, -1].map((c) => place(v, pointe, s, c * 0.2 * v.b, ech(v, 1), c * -58)).join('') + place(v, goutte, s, 0, ech(v, 0.24))
				)
				.join('') +
			tige(-1, '%b') +
			tige(1, '%a')
		);
	};
/** Les chaînes : un maillon de face, un de chant. */
export const chaine: Bande = (v) => {
	const face = '<ellipse rx="4.600" ry="7.400" fill="none" stroke="%a" stroke-width="2.300"/>';
	const chant =
		'<path d="M0-6.200V6.200" fill="none" stroke="%f" stroke-width="4.200" stroke-linecap="round"/><path d="M0-6.200V6.200" fill="none" stroke="%b" stroke-width="2.300" stroke-linecap="round"/>';
	const lieux = places(0, v.L, 0.52 * v.b);
	return [0, 1].map((t) => lieux.map((s, i) => (i % 2 === t ? place(v, t ? chant : face, s, 0, ech(v, 0.88)) : '')).join('')).join('');
};
/** Des saints l'un au-dessus de l'autre, comme aux voussures d'un portail : chacun devant celui qui le suit. */
export const voussure =
	(figures: Motif[]): Bande =>
	(v) =>
		places(0.1 * v.b, v.L, 0.86 * v.b)
			.map((s, i) => place(v, figures[i % figures.length], s, 0, ech(v, 0.92)))
			.reverse()
			.join('');
/** Le chapelet : dix grains, puis un gros, sur leur chaînette. */
export const chapelet =
	(pater: Motif): Bande =>
	(v) => {
		const lieux = places(0, v.L, 0.56 * v.b);
		return (
			fil(v, () => 0, '%a', v.b * 0.05) +
			lieux
				.map((s, i) =>
					(lieux.length - 1 - i) % 11 === 10
						? place(v, pater, s, 0, ech(v, 0.98))
						: place(
								v,
								'<circle r="4.600" fill="%b"/><circle cx="-1.400" cy="-1.400" r="1.200" fill="%f" opacity=".35"/>',
								s,
								0,
								ech(v, 0.8)
							)
				)
				.join('')
		);
	};
/** Une nuée en ligne nébulée : trois rangs de festons, blanc, azur, blanc, du côté de l'œuvre ; des points d'or au-dehors. */
export const nuees: Bande = (v) => {
	const lieux = places(0, v.L, 0.66 * v.b);
	// les lobes, larges et étroits en alternance, se touchent : la nuée est une seule masse au bord découpé
	const rang = (recul: number, ton: string) =>
		lieux
			.map((s, i) =>
				place(v, `<circle r="${n((i % 2 ? 7.4 : 9.4) - recul)}" fill="${ton}"/>`, s, (i % 2 ? -0.2 : -0.13) * v.b, ech(v, 0.8))
			)
			.join('');
	return (
		rang(0, '%b') +
		rang(2.4, '%f') +
		rang(4, '%b') +
		fil(v, () => -0.3 * v.b, '%b', 0.32 * v.b) +
		lieux.map((s, i) => (i % 2 ? place(v, '<circle r="1.700" fill="%a"/>', s, 0.36 * v.b, ech(v, 0.86)) : '')).join('')
	);
};
/** Des rais, du dedans vers le dehors : longs, courts ; une étoile de loin en loin. */
export const rais =
	(astre: Motif, pas = 0.26, tous = 9): Bande =>
	(v) =>
		places(0, v.L, pas * v.b)
			.map((s, i) => {
				if (i % tous === Math.floor(tous / 2)) return place(v, astre, s, 0, ech(v, 0.8));
				if (Math.abs((i % tous) - Math.floor(tous / 2)) === 1) return '';
				const [p, q] = [v.en(s, -0.36 * v.b), v.en(s, (i % 2 ? 0.36 : 0.08) * v.b)];
				return `<path d="M${n(p.x)} ${n(p.y)}L${n(q.x)} ${n(q.y)}" stroke="%a" stroke-width="${n(v.b * 0.075)}" stroke-linecap="round"/>`;
			})
			.join('');
/** Montant d'une façon, cintre d'une autre ; un motif à la naissance de l'arc. */
export const montantEtCintre =
	(montant: Bande, cintre: Bande, naissance: Motif): Bande =>
	(v) => {
		const haut = v.montant - 0.75 * v.b;
		const de = v.montant + 0.55 * v.b;
		return (
			montant({ ...v, L: haut }) +
			cintre({ ...v, montant: 0, L: v.L - de, en: (s, d) => v.en(s + de, d) }) +
			place(v, naissance, v.montant - 0.1 * v.b, 0, ech(v, 1))
		);
	};
/** Colonne torse, comme aux grands chandeliers de Pâques : une bande large d'or, un filet de couleur. */
export const torsade: Bande = (v) => {
	const demi = 0.4 * v.b;
	const biais = 0.62 * v.b;
	const bande = (s: number, h: number, ton: string) => {
		const [p, q, r, t] = [
			v.en(s - h / 2 - biais / 2, demi),
			v.en(s + h / 2 - biais / 2, demi),
			v.en(s + h / 2 + biais / 2, -demi),
			v.en(s - h / 2 + biais / 2, -demi)
		];
		return `<path d="M${n(p.x)} ${n(p.y)}L${n(q.x)} ${n(q.y)}L${n(r.x)} ${n(r.y)}L${n(t.x)} ${n(t.y)}Z" fill="${ton}"/>`;
	};
	return places(0.4 * v.b, v.L - 0.4 * v.b, 0.86 * v.b)
		.map((s) => bande(s - 0.16 * v.b, 0.34 * v.b, '%c') + bande(s + 0.2 * v.b, 0.13 * v.b, '%a'))
		.join('');
};
/** Un grand cierge sur toute la hauteur du montant, ses anneaux d'or. */
export const grandCierge: Bande = (v) => {
	const [bas, haut] = [v.en(0), v.en(v.L)];
	const l = 0.42 * v.b;
	return (
		`<rect x="${n(bas.x - l / 2)}" y="${n(haut.y)}" width="${n(l)}" height="${n(bas.y - haut.y)}" fill="%b"/>` +
		places(0, v.L, 3.4 * v.b)
			.map((s) => {
				const p = v.en(s);
				return `<rect x="${n(p.x - l * 0.72)}" y="${n(p.y - v.b * 0.1)}" width="${n(l * 1.44)}" height="${n(v.b * 0.2)}" fill="%a"/>`;
			})
			.join('')
	);
};

/** Les mesures du cadre d'une arche large de `l` et haute de `h`, pour une bande large de `b`. */
export function mesures(l: number, h: number, b: number) {
	const L = l + 2 * b;
	const H = h + 2 * b;
	return { L, H, R: L / 2, rho: (L / 2) * 0.1716 };
}

/** Plein cintre, ou arc brisé (direction française, la nuit : la même courbe que francais/ogive.svg). */
export type Arc = 'cintre' | 'brise';
/**
 * L'arc du cadre : le centre de l'arc de gauche (cx, cy), le rayon du dedans et celui du dehors, l'angle parcouru jusqu'à la
 * clef, et le rayon de l'écoinçon. En plein cintre, le centre est au milieu ; en arc brisé, il passe l'axe, et le rayon vaut 0,8
 * de la largeur.
 */
function courbe(arc: Arc, l: number, h: number, b: number) {
	const { R, rho } = mesures(l, h, b);
	if (arc === 'cintre') return { cx: R, cy: R, dedans: R - b, dehors: R, angle: Math.PI / 2, rho, haut: b, sommet: 0 };
	const dedans = 0.8 * l;
	const dehors = dedans + b;
	const cx = b + dedans;
	const cy = b + Math.sqrt(dedans ** 2 - (cx - R) ** 2);
	// le cercle qui touche le haut, le côté et l'arc : dichotomie, la distance croît avec le rayon
	let [petit, grand] = [0, R / 2];
	for (let i = 0; i < 40; i++) {
		const m = (petit + grand) / 2;
		if (Math.hypot(cx - m, cy - m) > dehors + m) petit = m;
		else grand = m;
	}
	const sommet = cy - Math.sqrt(dehors ** 2 - (cx - R) ** 2);
	return { cx, cy, dedans, dehors, angle: Math.acos((cx - R) / (dedans + b / 2)), rho: petit, haut: b, sommet };
}

/** Le tracé du cadre, dans un SVG de `mesures(l, h, b)`. Les tons %a… restent à remplir (`remplir`). */
export function tracer(d: DessinDuCadre, l: number, h: number, b: number, arc: Arc = 'cintre'): string {
	const { L, H, R } = mesures(l, h, b);
	const c = courbe(arc, l, h, b);
	const { rho } = c;
	const Rm = (c.dedans + c.dehors) / 2;
	const montant = Math.max(0, H - c.cy - b);
	const rClef = 0.98 * b;
	const v: Voie = {
		b,
		montant,
		L: montant + Rm * c.angle - rClef * 1.12,
		en: (s, e = 0) => {
			if (s <= montant) return { x: b / 2 - e, y: H - b - s, rot: 0 };
			const a = (s - montant) / Rm;
			return { x: c.cx - (Rm + e) * Math.cos(a), y: c.cy - (Rm + e) * Math.sin(a), rot: (a * 180) / Math.PI };
		}
	};
	/** L'arc entier, de gauche à droite (ou l'inverse) : un seul demi-cercle, ou deux arcs qui se joignent à la clef. */
	const tour = (x: number, y: number, r: number, sommet: number, sens: 0 | 1) => {
		const bout = sens ? L - x : x;
		const a = `A${n(r)} ${n(r)} 0 0 ${sens} `;
		return arc === 'cintre' ? `${a}${n(bout)} ${n(y)}` : `${a}${n(R)} ${n(sommet)}${a}${n(bout)} ${n(y)}`;
	};
	// les pointes de l'écoinçon : le petit motif y diminue avec la place
	const pointes = [2.75, 3.75, 4.6]
		.map((t) => {
			const y = t * rho;
			// la place à gauche de l'arc, à cette hauteur ; et au-dessus de lui, à cette distance du bord
			const pointe = (g: number, x: number, yy: number) => {
				const e = (g * 0.62) / 20;
				return e * 20 < 2.4 ? '' : poser(d.semis, x, yy, e);
			};
			const g = c.cx - Math.sqrt(Math.max(0, c.dehors ** 2 - (c.cy - y) ** 2));
			const k = c.cy - Math.sqrt(Math.max(0, c.dehors ** 2 - (c.cx - y) ** 2));
			return pointe(g, g / 2, y) + pointe(k, y, k / 2);
		})
		.join('');
	const ecoin =
		arc === 'cintre'
			? `M0 0H${n(R)}A${n(R)} ${n(R)} 0 0 0 0 ${n(R)}Z`
			: `M0 0H${n(R)}V${n(c.sommet)}A${n(c.dehors)} ${n(c.dehors)} 0 0 0 0 ${n(c.cy)}Z`;
	const eE = (rho * 0.86) / 10;
	const or = 'fill="none" stroke="%a" stroke-width="1"';
	const moitie =
		`<path d="${ecoin}" fill="%e"/>${pointes.replaceAll('%f', '%e')}` +
		d.bande(v) +
		// l'angle du bas : un carreau, sa pièce
		`<rect x=".5" y="${n(H - b)}" width="${n(b - 0.5)}" height="${n(b - 0.5)}" fill="%e" stroke="%a" stroke-width="1"/>` +
		poser(d.angle, b / 2, H - b / 2, (b * 0.66) / 20).replaceAll('%f', '%e');
	const gauche = poser(d.ecoincon, rho, rho, eE).replaceAll('%f', '%e');
	const droite = poser(d.ecoinconDroit ?? d.ecoincon, L - rho, rho, eE, 0, !d.ecoinconDroit).replaceAll('%f', '%e');
	// le bas : la bande court entre les deux carreaux, le médaillon au milieu
	const basY = H - b / 2;
	const demiBas = R - b - 1.7 * b;
	const k = Math.max(1, Math.round(demiBas / (1.15 * b)));
	const bas = Array.from({ length: k }, (_, i) => b + ((i + 0.5) * demiBas) / k)
		.map((x, i) => poser(i % 2 ? '<circle r="2.600" fill="%a"/>' : d.semis, x, basY, (b * (i % 2 ? 0.6 : 0.56)) / 20))
		.join('');
	const medaillon = (y: number, r: number, m: Motif, f: number) =>
		`<circle cx="${n(R)}" cy="${n(y)}" r="${n(r)}" fill="%e" stroke="%a" stroke-width="1.200"/><circle cx="${n(R)}" cy="${n(y)}" r="${n(r - 2)}" fill="none" stroke="%a" stroke-width=".5"/>` +
		poser(m, R, y, (r * f) / 10).replaceAll('%f', '%e');
	return (
		// la bande pleine, évidée de l'arche
		`<path fill-rule="evenodd" fill="%f" d="M0 ${n(c.cy)}${tour(0, c.cy, c.dehors, c.sommet, 1)}V${n(H)}H0ZM${n(b)} ${n(c.cy)}V${n(H - b)}H${n(L - b)}V${n(c.cy)}${tour(b, c.cy, c.dedans, c.haut, 0)}Z"/>` +
		moitie +
		`<g transform="translate(${n(L)} 0) scale(-1 1)">${moitie}</g>` +
		gauche +
		droite +
		bas +
		`<g transform="translate(${n(L)} 0) scale(-1 1)">${bas}</g>` +
		// les filets d'or : le tour du retable, les deux bords de la bande
		`<rect x=".5" y=".5" width="${n(L - 1)}" height="${n(H - 1)}" ${or}/>` +
		`<path d="M.5 ${n(c.cy)}${tour(0.5, c.cy, c.dehors - 0.5, c.sommet + 0.5, 1)}" ${or}/>` +
		`<path d="M${n(b)} ${n(H - b)}V${n(c.cy)}${tour(b, c.cy, c.dedans, c.haut, 1)}V${n(H - b)}Z" ${or}/>` +
		medaillon(0.62 * b, rClef, d.clef, 0.68) +
		medaillon(H - 0.55 * b, rClef, d.pied, 0.66)
	);
}

export type Tons = Record<'a' | 'b' | 'c' | 'f' | 'e', string>;
/** Donne aux tons leurs couleurs. */
export const remplir = (dessin: string, tons: Tons): string => dessin.replace(/%([abcfe])/g, (_, k: keyof Tons) => tons[k]);
/** Les tons par les variables de l'habit (habits.css) : le dessin suit le jour et la nuit sans être refait. */
export const TONS_VIFS: Tons = {
	a: 'var(--hs-motif-a)',
	b: 'var(--hs-motif-b)',
	c: 'var(--hs-motif-c)',
	f: 'var(--hs-parement)',
	e: 'var(--hs-ecoincon)'
};
