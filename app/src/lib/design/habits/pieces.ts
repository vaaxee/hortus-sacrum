/**
 * Habits des grandes fêtes — ce que l'app en porte : les jetons (`--f-…` le jour, `--n-…` la nuit ; habits.css choisit), les
 * petites images des fonds et des bandes, et les dessins en ligne (parement, fleuron, cadre). Module chargé à part, un jour
 * de fête seulement (lib/habits.ts) : les autres jours, il ne pèse rien.
 */
import type { Dessin } from '../../habits.ts';
import { TONS_VIFS, remplir, tracer, type Arc, type Tons } from './cadre.ts';
import { DESSINES } from './dessins.ts';
import { poser, type Motif } from './motifs.ts';

type Rvb = [number, number, number];
const rvb = (h: string): Rvb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rvb;
/** Mélange de deux couleurs : `part` de la seconde. */
export const melange = (a: string, b: string, part: number): string => {
	const [x, y] = [rvb(a), rvb(b)];
	return (
		'#' +
		x
			.map((v, i) =>
				Math.round(v + (y[i] - v) * part)
					.toString(16)
					.padStart(2, '0')
			)
			.join('')
	);
};

const OR_TEXTE = '#8a6a1f';
const OR_DE_NUIT = '#e3c477';
const ENCRE_DE_NUIT = '#f4eddf';

/** Les jetons `--hs-*` que l'habit redéfinit, le jour et la nuit (direction latine). */
export function jetons(id: Dessin) {
	const { jour: j, nuit: n } = DESSINES[id];
	return {
		jour: {
			fond: j.fond,
			surface: j.surface,
			'surface-douce': melange(j.fond, j.surface, 0.5),
			lapis: j.teinte,
			'sur-lapis': j.fond,
			rubrique: j.rubrique ?? '#8f2a37',
			filet: melange(j.surface, '#5d5647', 0.2)
		},
		nuit: {
			fond: n.fond,
			surface: n.surface,
			'surface-douce': melange(n.fond, n.surface, 0.5),
			encre: ENCRE_DE_NUIT,
			'encre-douce': melange(ENCRE_DE_NUIT, n.surface, 0.26),
			lapis: n.accent,
			'sur-lapis': n.fond,
			rubrique: n.rubrique ?? '#f6aab3',
			filet: melange(n.surface, ENCRE_DE_NUIT, 0.14),
			or: OR_DE_NUIT
		}
	};
}

const image = (l: number, h: number, corps: string): string =>
	`url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${l}' height='${h}' viewBox='0 0 ${l} ${h}'>${corps}</svg>`
		.replaceAll('"', "'")
		.replaceAll('%', '%25')
		.replaceAll('#', '%23')
		.replaceAll('<', '%3C')
		.replaceAll('>', '%3E')}")`;

/** Fleur à quatre pétales de la direction grecque : dans ses tapis, elle alterne avec le motif de la fête. */
const fleurGrecque = (petales: string, entre: string): string =>
	[45, 135, 225, 315]
		.map((r) => `<path transform="rotate(${r})" d="M0 0C4.600-4.200 4.600-9 0-12C-4.600-9-4.600-4.200 0 0Z" fill="${petales}"/>`)
		.join('') +
	[0, 90, 180, 270]
		.map((r) => `<path transform="rotate(${r})" d="M0 0C2.600-3.100 2.600-6.800 0-9C-2.600-6.800-2.600-3.100 0 0Z" fill="${entre}"/>`)
		.join('');

/** Bordure en tuile de cinq carreaux de côté (`border-image`, coupée à un carreau) : deux motifs en alternance, sur leur fond. */
const bordure = (carreau: number, un: string, deux: string, fond: string, filet: string): string => {
	const c = 5 * carreau;
	const cases = Array.from({ length: 25 }, (_, i) => [i % 5, Math.floor(i / 5)] as const)
		.filter(([x, y]) => x === 0 || y === 0 || x === 4 || y === 4)
		.map(([x, y]) => poser((x + y) % 2 ? deux : un, (x + 0.5) * carreau, (y + 0.5) * carreau))
		.join('');
	return image(
		c,
		c,
		`<path fill="${fond}" fill-rule="evenodd" d="M0 0H${c}V${c}H0ZM${carreau} ${carreau}V${4 * carreau}H${4 * carreau}V${carreau}Z"/>` +
			cases +
			`<path fill="none" stroke="${filet}" stroke-width="1.500" d="M.75 .75H${c - 0.75}V${c - 0.75}H.75ZM${carreau - 0.75} ${carreau - 0.75}H${4 * carreau + 0.75}V${4 * carreau + 0.75}H${carreau - 0.75}Z"/>`
	);
};

/**
 * Tapis de la direction grecque, à la mesure du sien (grec/tapis-clair.svg : trois carreaux de 32) : la fleur aux quatre angles,
 * et sur chaque côté le motif de la fête en médaillon, un losange de l'un à l'autre. Un seul carreau par côté : quel que soit le
 * nombre de médaillons, la bande reste la même vue dans un miroir.
 */
const tapis = (medaillon: string, fleur: string, filet: string, or: string): string => {
	const demi = [-16, 16].map((x) => `<path d="M${x}-3.500L${x < 0 ? x + 3 : x - 3} 0L${x} 3.500Z" fill="${or}"/>`).join('');
	const cote = medaillon + demi;
	return image(
		96,
		96,
		[16, 80].flatMap((x) => [16, 80].map((y) => poser(fleur, x, y))).join('') +
			[
				[48, 16, 0],
				[80, 48, 90],
				[48, 80, 0],
				[16, 48, 90]
			]
				// les losanges suivent le côté ; le médaillon reste droit
				.map(([x, y, r]) => (r ? poser(demi, x, y, 1, r) + poser(medaillon, x, y) : poser(cote, x, y)))
				.join('') +
			`<path fill="none" stroke="${filet}" stroke-width="1.500" d="M.75 .75H95.250V95.250H.75ZM31.250 31.250H64.750V64.750H31.250Z"/>`
	);
};

/** Tons d'un motif posé à même la page : la teinte de l'habit, l'or des petits textes, la rubrique. */
const tonsDePage = (a: string, or: string, rubrique: string, fond: string): Tons => ({ a, b: or, c: rubrique, f: fond, e: fond });

/** Toutes les variables d'un habit, à poser sur <html>. */
export function variables(id: Dessin): Record<string, string> {
	const d = DESSINES[id];
	const t = jetons(id);
	const v: Record<string, string> = {};
	for (const [mode, c, page, grec] of [
		['f', d.jour, tonsDePage(d.jour.teinte, OR_TEXTE, t.jour.rubrique, d.jour.fond), ['#1a1a8f', '#a67c24']],
		['n', d.nuit, tonsDePage(d.nuit.accent, OR_DE_NUIT, t.nuit.rubrique, d.nuit.fond), ['#9db6f5', '#d9b66d']]
	] as const) {
		const j = mode === 'f' ? t.jour : t.nuit;
		for (const [k, x] of Object.entries(j)) v[`--${mode}-${k}`] = x;
		const tons: Tons = { a: c.a, b: c.b, c: c.c, f: c.parement, e: c.ecoincon };
		const [f1, f2] = d.frise;
		const pose = (m: Motif, x: number, y: number, e: number, de: Tons = tons) => remplir(poser(m, x, y, e), de);
		Object.assign(v, {
			[`--${mode}-parement`]: c.parement,
			[`--${mode}-ecoincon`]: c.ecoincon,
			[`--${mode}-motif-a`]: c.a,
			[`--${mode}-motif-b`]: c.b,
			[`--${mode}-motif-c`]: c.c,
			[`--${mode}-lettre`]: c[d.lettre],
			[`--${mode}-image-frise`]: image(40, 20, pose(f1, 10, 10, 0.84) + pose(f2, 30, 10, 0.5)),
			[`--${mode}-image-cadre`]: bordure(20, pose(f1, 0, 0, 0.72), pose(f2, 0, 0, 0.44), c.parement, c.a),
			[`--${mode}-image-coin`]: image(20, 20, pose(f1, 10, 10, 0.9)),
			[`--${mode}-image-lettre`]: image(24, 24, `<g opacity=".13">${pose(d.fond[0], 12, 12, 1.05)}</g>`),
			[`--${mode}-image-motif`]: image(24, 24, pose(d.filet[0], 12, 12, 1, page)),
			[`--${mode}-image-trois`]: image(56, 14, pose(f1, 28, 7, 0.66, page) + pose(f1, 8, 7, 0.4, page) + pose(f1, 48, 7, 0.4, page)),
			[`--${mode}-image-semis`]: image(
				144,
				144,
				`<g opacity=".06">${pose(d.fond[0], 36, 36, 1.15, page)}${pose(d.fond[0], 108, 108, 1.15, page)}${pose(d.fond[1], 108, 36, 0.42, page)}${pose(d.fond[1], 36, 108, 0.42, page)}</g>`
			)
		});
		// le grec : dans son tapis et ses bandeaux, le motif de la fête alterne avec la fleur ; ses bleus et son or demeurent
		const [bleu, or] = grec;
		const surTapis: Tons = tonsDePage(mode === 'f' ? d.jour.teinte : d.nuit.accent, or, mode === 'f' ? '#9c2f3c' : '#ee8f8a', 'none');
		const anneau = (r: number) => `<circle r="${r}" fill="none" stroke="${or}"/>`;
		v[`--${mode}-tapis`] = tapis(
			anneau(12.6) + pose(d.frise[0], 0, 0, 0.94, surTapis),
			anneau(14.2) + poser(fleurGrecque(bleu, surTapis.a), 0, 0, 0.9),
			mode === 'f' ? bleu : or,
			or
		);
		v[`--${mode}-bandeau`] = image(
			48,
			16,
			pose(d.frise[0], 12, 8, 0.66, surTapis) +
				`<path d="M36 1.500L42.500 8L36 14.500L29.500 8Z" fill="none" stroke="${or}"/>` +
				poser(fleurGrecque('none', bleu), 36, 8, 0.5)
		);
	}
	return v;
}

/** Le parement, en ligne : sa tuile, et l'abscisse du motif à mettre au milieu de l'écran. */
export function parement(id: Dessin): { l: number; axe: number; svg: string } {
	const { l, motifs } = DESSINES[id].parement;
	return { l, axe: motifs[0][1], svg: remplir(motifs.map(([m, x, y, e, r]) => poser(m, x, y, e, r)).join(''), TONS_VIFS) };
}
const TONS_DU_FLEURON: Tons = { a: 'var(--orne-a)', b: 'var(--orne-b)', c: 'var(--orne-c)', f: 'var(--orne-f)', e: 'var(--orne-f)' };
/** Le fleuron des séparateurs, dans un cadre de 60 sur 22 : l'emblème entre deux petits motifs. */
export function fleuron(id: Dessin): string {
	const [grand, petit] = DESSINES[id].filet;
	return remplir(poser(grand, 30, 11, 1) + poser(petit, 8, 11, 0.4) + poser(petit, 52, 11, 0.4, 0, true), TONS_DU_FLEURON);
}
/** L'emblème seul, autour de l'origine. */
export const emblemeSeul = (id: Dessin): string => remplir(DESSINES[id].filet[0], TONS_DU_FLEURON);
/** Le cadre de l'arche, pour une arche de `l` sur `h` et une bande de `b`. */
export const cadre = (id: Dessin, l: number, h: number, b: number, arc: Arc = 'cintre'): string =>
	remplir(tracer(DESSINES[id].cadre, l, h, b, arc), TONS_VIFS);
