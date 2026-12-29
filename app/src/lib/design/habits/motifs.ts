/**
 * Habits des grandes fêtes — les motifs, dessinés pour l'app (docs/conception/HABITS_DE_FETE_2026-12-28.md).
 * Un motif est un fragment SVG autour de l'origine, dans un rayon d'environ 10. Ses couleurs sont des tons que l'habit
 * remplit : %a (le motif), %b (le second ton), %c (la touche de couleur), %f (le fond sur lequel il est posé).
 */
export type Motif = string;

const n = (x: number) => String(Math.round(x * 100) / 100);
const plein = (d: string, ton = '%a') => `<path d="${d}" fill="${ton}"/>`;
const trait = (d: string, ton = '%a', ep = 1) =>
	`<path d="${d}" fill="none" stroke="${ton}" stroke-width="${ep}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rond = (x: number, y: number, r: number, ton = '%a') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${ton}"/>`;
const cercle = (x: number, y: number, r: number, ton = '%a', ep = 1) =>
	`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${ton}" stroke-width="${ep}"/>`;

/** Un motif posé : place, échelle, rotation ; `miroir` le retourne de gauche à droite. */
export const poser = (m: Motif, x = 0, y = 0, ech = 1, rot = 0, miroir = false): string =>
	`<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${ech !== 1 || miroir ? ` scale(${n(miroir ? -ech : ech)} ${n(ech)})` : ''}">${m}</g>`;
/** Le motif répété en couronne autour d'un centre. */
export const enCouronne = (m: Motif, combien: number, rayon: number, ech = 1, de = 0, sur = 360): string =>
	Array.from({ length: combien }, (_, i) => {
		const a = de + (sur * i) / (sur === 360 ? combien : combien - 1);
		const r = (a * Math.PI) / 180;
		return poser(m, rayon * Math.sin(r), -rayon * Math.cos(r), ech, a);
	}).join('');
/** Les mêmes tons, changés de place : `teinter(m, { a: 'b' })` dessine en second ton ce qui était en premier. */
export const teinter = (m: Motif, t: Partial<Record<'a' | 'b' | 'c' | 'f', 'a' | 'b' | 'c' | 'f'>>): Motif =>
	m.replace(/%([abcf])/g, (_, k: 'a' | 'b' | 'c' | 'f') => `%${t[k] ?? k}`);

/** Étoile à `branches` rais, de rayon 10 ; `creux` : rayon du creux. */
export function etoile(branches: number, creux: number, ton = '%a', rayon = 10): Motif {
	const p = Array.from({ length: branches * 2 }, (_, i) => {
		const r = i % 2 ? creux : rayon;
		const a = (Math.PI * i) / branches;
		return `${n(r * Math.sin(a))} ${n(-r * Math.cos(a))}`;
	});
	return plein(`M${p.join('L')}Z`, ton);
}
/** L'étoile de Noël : quatre grands rais, quatre petits. */
export const etoileDeNoel: Motif = plein(
	'M0-10L1.1-2.9L4.2-4.2L2.9-1.1L10 0L2.9 1.1L4.2 4.2L1.1 2.9L0 10L-1.1 2.9L-4.2 4.2L-2.9 1.1L-10 0L-2.9-1.1L-4.2-4.2L-1.1-2.9Z'
);
export const etoile5 = etoile(5, 4.1);
/** Huit rais égaux : le jour de la Résurrection et de la gloire à venir. */
export const etoile8 = etoile(8, 3.8);
export const perle: Motif = rond(0, 0, 3.4);
export const losange: Motif = plein('M0-6L4 0L0 6L-4 0Z');
export const losangeOrne: Motif = plein('M0-9L6.4 0L0 9L-6.4 0Z') + rond(0, 0, 2, '%f');
/** Petite croix pattée. */
export const croixPattee: Motif = plein(
	'M-3.2-10H3.2C2.2-6 1.8-3.600 1.600-1.600C3.600-1.800 6-2.200 10-3.200V3.200C6 2.200 3.600 1.800 1.600 1.600C1.800 3.600 2.200 6 3.200 10H-3.200C-2.200 6-1.800 3.600-1.600 1.600C-3.600 1.800-6 2.200-10 3.200V-3.200C-6-2.200-3.600-1.800-1.600-1.600C-1.800-3.600-2.200-6-3.200-10Z'
);
export const croixLatine: Motif = plein('M-1.300-10H1.300V-5H6.500V-2.400H1.300V10H-1.300V-2.400H-6.500V-5H-1.300Z');
/** La croix du cierge pascal, ses cinq grains d'encens. */
export const croixPascale: Motif =
	trait('M0-9.500V9.500M-7-2.500H7', '%a', 2) +
	[
		[0, -2.5],
		[0, -9],
		[0, 9],
		[-6.8, -2.5],
		[6.8, -2.5]
	]
		.map(([x, y]) => rond(x, y, 1.9, '%b'))
		.join('');
export const alpha: Motif = trait('M-6 9L0-9L6 9M-3.900 3H3.900M-7.800 9H-4.200M4.200 9H7.800M-1.600-9H1.600', '%a', 1.7);
export const omega: Motif = trait(
	'M-8 9H-3.200C-6 6.500-7.200 3.500-7.200 0A7.200 8.200 0 0 1 7.200 0C7.200 3.500 6 6.500 3.200 9H8M-8 9V7M8 9V7',
	'%a',
	1.7
);

/** Fleur de lys héraldique. */
export const lis: Motif =
	plein('M0-10C3.200-6.500 3.800-2.300 1.300 2.600H-1.300C-3.800-2.300-3.200-6.500 0-10Z') +
	[1, -1]
		.map(
			(s) =>
				`<g transform="scale(${s} 1)">${plein('M2 2.600C2.300-1.600 4.800-5.400 7.600-4.700C10-4 10-.2 7.200.3C8-1.500 6.500-2.400 5.500-1.100C4.700 0 4.400 1.200 4.300 2.600ZM1.900 5.600C2.200 7.700 3.900 9 6 8.500C4.700 7.700 4.200 6.800 4.200 5.600Z')}</g>`
		)
		.join('') +
	plein('M-5 3.300H5V5H-5Z') +
	plein('M0 5.600C1.500 7 1.600 8.600 0 10.400C-1.600 8.600-1.500 7 0 5.600Z');
/** Lys des jardins, de face : trois pétales ouverts, les étamines. */
export const fleurDeLys: Motif =
	plein('M0 9C-2.600 4-3.400-3 0-9.500C3.400-3 2.600 4 0 9Z', '%b') +
	[1, -1]
		.map(
			(s) =>
				`<g transform="scale(${s} 1)">${plein('M.4 9C1 3.500 3.500-3.500 9.600-6C9.400-3.800 8.800-3 7.600-1.600C6.600 2.600 4 6.600.4 9Z', '%b')}</g>`
		)
		.join('') +
	trait('M0 8V-2M-1.200 7C-1.700 3.500-2.500 1-4.200-1M1.200 7C1.700 3.500 2.500 1 4.200-1', '%f', 0.7) +
	rond(0, -2.8, 1, '%c') +
	rond(-4.5, -1.6, 0.9, '%c') +
	rond(4.5, -1.6, 0.9, '%c');
/** Branche de lys : deux fleurs, un bouton, les feuilles. */
export const brancheDeLys: Motif =
	trait('M0 16C.5 6 0-2 0-7M0 4C3 2 5-1 6-3M0 6C-3 4.500-5 2.500-6.500 0', '%a', 1) +
	plein('M0 15C4 13.500 7 10 7.500 5.500C3.500 7 .8 10.500 0 15ZM0 16C-4 15-7 12-8 8C-4 9-1 12 0 16Z') +
	poser(fleurDeLys, 0, -12, 0.62) +
	poser(fleurDeLys, 8.6, -7.5, 0.52, 35) +
	poser(fleurDeLys, -9, -4, 0.52, -40);
/** Rose à cinq pétales, son cœur d'or. */
export const rose: Motif =
	enCouronne(plein('M0 6L-2-1L0-2.500L2-1Z', '%a'), 5, 7.6, 0.7, 36) +
	enCouronne(
		plein(
			'M0 5C-4.500 3-5.500-1.500-3.200-3.700C-1.900-4.800-.7-4.400 0-3.400C.7-4.400 1.900-4.800 3.200-3.700C5.500-1.500 4.500 3 0 5Z',
			'%b'
		),
		5,
		5
	) +
	enCouronne(trait('M0 3C-2 1.600-2.200 0-1.200-1M0 3C2 1.600 2.200 0 1.200-1', '%f', 0.6), 5, 5) +
	rond(0, 0, 2.5, '%a') +
	cercle(0, 0, 1.2, '%f', 0.5);
export const feuille: Motif = plein('M0 0C1-4.500 5-7 9.500-6.500C9-2 5 .8 0 0Z') + trait('M1-.8L6.800-4.900', '%f', 0.6);
export const couronne: Motif =
	plein('M-8.500 6.500L-10-3L-5 1L-3.200-5.500L0-.5L3.200-5.500L5 1L10-3L8.500 6.500Z') +
	rond(-10, -4.2, 1.3, '%b') +
	rond(-3.3, -6.8, 1.4, '%b') +
	rond(3.3, -6.8, 1.4, '%b') +
	rond(10, -4.2, 1.3, '%b') +
	trait('M-7.800 4.200H7.800', '%f', 0.8) +
	rond(0, 1.6, 1.2, '%c');
export const flamme: Motif =
	plein(
		'M.5-10C1.500-6 5.800-3.500 5.800 2.600C5.800 7 3.200 10 0 10C-3.200 10-5.800 7.400-5.800 3.800C-5.800.8-3.500-1-2.800-3.600C-2.300-2.200-1.600-1.600-.8-1.400C-1.400-4.600-.8-7.600.5-10Z'
	) +
	plein(
		'M.3-1.500C1-.2 2.800 1.500 2.800 4.600C2.800 6.900 1.600 8.300 0 8.300C-1.600 8.300-2.800 7-2.800 5C-2.800 2.600-.6 1.300.3-1.500Z',
		'%b'
	);
export const goutte: Motif =
	plein('M0-9.500C1.800-5 5.600-1.200 5.600 3.600A5.600 5.800 0 0 1-5.600 3.600C-5.600-1.200-1.800-5 0-9.500Z') +
	trait('M-3.100 3.600A3.200 3.300 0 0 0-.6 6.600', '%f', 0.8);
/** Grappe de raisin et sa feuille. */
export const grappe: Motif =
	[
		[-4.8, -1.6],
		[-1.6, -1.6],
		[1.6, -1.6],
		[4.8, -1.6],
		[-3.2, 1.3],
		[0, 1.3],
		[3.2, 1.3],
		[-1.6, 4.2],
		[1.6, 4.2],
		[0, 7.1]
	]
		.map(([x, y]) => rond(x, y, 1.75, '%c'))
		.join('') +
	trait('M0-3.500V-8.500', '%a', 1) +
	plein(
		'M0-4C-2-6-5-6-7.500-4C-7-6.500-5.500-8.500-3-9C-1.500-8.800-.5-7.500 0-6C.5-7.500 1.500-8.800 3-9C5.500-8.500 7-6.500 7.500-4C5-6 2-6 0-4Z'
	);
/** Épi de blé. */
export const epi: Motif =
	trait('M0 11V-5', '%a', 0.9) +
	plein('M0-10.500C1.700-8.600 1.700-6.400 0-4.500C-1.700-6.400-1.700-8.600 0-10.500Z') +
	[-3.6, -0.6, 2.4]
		.flatMap((y) =>
			[1, -1].map(
				(s) =>
					`<g transform="translate(0 ${y}) scale(${s} 1)">${plein('M.4 2.200C.6-.4 2.400-2.400 4.800-2.700C4.900-.2 3.200 1.900.4 2.200Z')}</g>`
			)
		)
		.join('');
export const palme: Motif =
	trait('M-3 11C-3.500 4-1 -4 5-10', '%a', 1) +
	[
		[-3.1, 7, -78],
		[-2.9, 3.6, -70],
		[-2, 0, -60],
		[-0.6, -3.4, -48],
		[1.6, -6.6, -34]
	]
		.map(([x, y, r]) => poser(plein('M0 0C-1.500-2.400-1.300-5 0-7.200C1.300-5 1.500-2.400 0 0Z'), x, y, 0.92, r))
		.join('') +
	[
		[-3.1, 6, 58],
		[-2.6, 2.4, 66],
		[-1.4, -1, 74],
		[0.4, -4.2, 82],
		[2.8, -7.6, 92]
	]
		.map(([x, y, r]) => poser(plein('M0 0C-1.500-2.400-1.300-5 0-7.200C1.300-5 1.500-2.400 0 0Z'), x, y, 0.92, r))
		.join('');
/** Un saint en buste devant son nimbe, comme aux rangs serrés de Fra Angelico ; %c : son vêtement. */
export const saint: Motif =
	rond(0, -2.4, 7.6, '%a') +
	cercle(0, -2.4, 6.2, '%f', 0.6) +
	plein('M0-6.900C3-6.900 4-5 4-2.400C4 0 4.200 1.600 4.800 3.600H-4.800C-4.200 1.600-4 0-4-2.400C-4-5-3-6.900 0-6.900Z', '%f') +
	plein('M-8.800 10C-8.600 5.600-6 3.200-2.200 2.700L0 5.200L2.200 2.700C6 3.200 8.600 5.600 8.800 10Z', '%c') +
	plein('M0-5.300C1.900-5.300 2.700-4 2.600-2C2.400.2 1.200 2 0 2C-1.200 2-2.400.2-2.600-2C-2.700-4-1.900-5.300 0-5.300Z', '%b');
/** Clef, l'anneau en bas, le panneton en haut. */
export const clef: Motif =
	cercle(0, 6.6, 3, '%a', 1.6) + trait('M0 3.600V-10', '%a', 1.7) + plein('M.6-10H6V-7.800H4.400V-6.600H6V-4.200H.6Z') + rond(0, 2.6, 1.4);
export const clefs: Motif = poser(clef, -0.6, 0.6, 0.94, -36, true) + poser(teinter(clef, { a: 'b' }), 0.6, 0.6, 0.94, 36);
export const epee: Motif =
	plein('M-1.200-5.500L0-10.500L1.200-5.500V4H-1.200Z', '%b') +
	trait('M0-6.500V3', '%f', 0.5) +
	plein('M-5 4H5V5.600H-5Z') +
	trait('M0 5.600V8.600', '%a', 1.7) +
	rond(0, 9.6, 1.5);
export const coeur: Motif = plein(
	'M0 10C-7 5-9.500 1.500-9.500-2.200C-9.500-5.600-7-7.600-4.400-7.600C-2.300-7.600-.8-6.500 0-4.800C.8-6.500 2.300-7.600 4.400-7.600C7-7.600 9.500-5.600 9.500-2.200C9.500 1.500 7 5 0 10Z'
);
/** Le Sacré-Cœur : la croix, les flammes, la couronne d'épines, la plaie. */
export const sacreCoeur: Motif =
	plein(
		'M0-17C.4-14.800 3.400-13.500 3-10C4-10.700 4.200-11.700 4.200-12.500C5.800-10.500 5.400-7.500 3.500-5H-3.500C-5.400-7.500-5.800-10.500-4.200-12.500C-4.200-11.700-4-10.700-3-10C-3.400-13.500-.4-14.800 0-17Z',
		'%a'
	) +
	trait('M0-13V-5M-2.600-10.600H2.600', '%f', 2.4) +
	trait('M0-13V-5M-2.600-10.600H2.600', '%b', 1.2) +
	poser(teinter(coeur, { a: 'c' }), 0, 2.5, 1) +
	trait(
		'M-8.600-1.300C-5 1.200-3 -1 0 .6C3 2.200 5.500-.2 8.700 0M-8.700.4C-5.500-1.200-3 2.200 0 .8C3-.6 5 1.800 8.600-1.200',
		'%b',
		0.9
	) +
	trait('M-6-1.800L-6.800-3.400M-2.500.2L-2.800-1.700M2.500 0L3-1.800M6 .9L7 2.400M-4 2L-4.400 3.600M.6 1.800L.4 3.500', '%b', 0.8) +
	trait('M1.600 5.200L4 4', '%b', 1.1);
/** La colombe du Saint-Esprit, qui descend, la tête dans son nimbe. */
const plume = (l: number) =>
	`M0 0C-${n(l * 0.2)}-${n(l * 0.35)}-${n(l * 0.17)}-${n(l * 0.8)} 0-${n(l)}C${n(l * 0.17)}-${n(l * 0.8)} ${n(l * 0.2)}-${n(l * 0.35)} 0 0Z`;
const aile = [
	[1.2, 3.6, 88, 6.4],
	[1.6, 3, 74, 8.6],
	[1.8, 2.2, 61, 10.6],
	[1.8, 1.2, 49, 12],
	[1.6, 0.2, 38, 12.4]
]
	.map(([x, y, r, l]) => `<path d="${plume(l)}" transform="translate(${x} ${y}) rotate(${r})" fill="%b" stroke="%f" stroke-width=".45"/>`)
	.join('');
export const colombe: Motif =
	cercle(0, 6.8, 3.5, '%a', 0.9) +
	aile +
	`<g transform="scale(-1 1)">${aile}</g>` +
	[-20, 20, 0]
		.map((r) => `<path d="${plume(6)}" transform="translate(0 -3) rotate(${r})" fill="%b" stroke="%f" stroke-width=".4"/>`)
		.join('') +
	plein(
		'M0 8.800C-1.300 8.400-1.900 7.200-1.600 5.900C-2.900 3.800-3 .5-1.500-4H1.500C3 .5 2.900 3.800 1.600 5.900C1.900 7.200 1.300 8.400 0 8.800Z',
		'%b'
	) +
	plein('M-.7 8.400L0 10.400L.7 8.400Z');
/** Cierge allumé. */
export const cierge: Motif =
	plein('M-2-3H2V9H-2Z', '%b') + trait('M0-3V-4.500', '%a', 0.8) + poser(flamme, 0, -7.6, 0.4) + plein('M-4 9H4V10.500H-4Z');
/** Tourterelle, de profil. */
export const tourterelle: Motif =
	plein(
		'M-9.500-2.200L-7.400-3.300C-6.800-5.300-4.600-6.200-2.900-5.200C-1.300-4.200-1.200-2.600-.4-1.500C2-1.800 5-.8 10 3.600C7 3.800 5.500 3.600 4 4.200C1.500 6.300-3 6-4.900 3.200C-6.200 1.300-6-.2-6.700-1.700Z',
		'%b'
	) +
	trait('M-1.500 0C.5 2.200 3.500 2.700 6.500 2.600', '%f', 0.7) +
	rond(-4.8, -3.4, 0.6, '%f') +
	trait('M-1.600 5.600V7.500M.8 5.400V7.500', '%a', 0.7);
/** Croissant, les pointes en haut. */
export const croissant: Motif = plein('M-10-4C-9.500 4-5 8.500 0 8.500C5 8.500 9.500 4 10-4C7.500 1.500 4 4 0 4C-4 4-7.500 1.500-10-4Z');
/** La tour de David, « qui a ses créneaux » (Cant. IV, 4 ; litanies de Lorette). */
export const tour: Motif =
	plein('M-5.800 10.500V-2.600H-7.800V-9.500H-4.700V-7H-1.550V-9.500H1.550V-7H4.700V-9.500H7.800V-2.600H5.800V10.500Z') +
	plein('M-2.200 10.500V6.200A2.200 2.400 0 0 1 2.200 6.200V10.500Z', '%f') +
	plein('M-.8 1.800V-.4A.8 .9 0 0 1 .8-.4V1.800Z', '%f') +
	trait('M-6.600-2.600H6.600M-4.600 1.500H-3M3 1.500H4.600M-4.600 5H-3.600M3.600 5H4.600', '%f', 0.7);
/** Soleil : rais droits et rais flamboyants, en alternance. */
export const soleil = (rais: number, dedans: number, dehors = 10): Motif =>
	Array.from({ length: rais }, (_, i) => {
		const l = dehors - dedans;
		const e = Math.min(1.6, (Math.PI * dedans) / rais);
		const d =
			i % 2
				? `M${n(-e)} 0C${n(-e)} ${n(-l * 0.35)} ${n(e * 0.9)} ${n(-l * 0.4)} 0 ${n(-l * 0.92)}C${n(e * 1.8)} ${n(-l * 0.5)} ${n(e * 0.4)} ${n(-l * 0.3)} ${n(e)} 0Z`
				: `M${n(-e)} 0L0 ${n(-l)}L${n(e)} 0Z`;
		return `<g transform="rotate(${n((360 * i) / rais)}) translate(0 ${n(-dedans)})">${plein(d)}</g>`;
	}).join('');
/** Le saint Nom, « IHS », la croix sur la haste. */
export const ihs = (ton = '%b'): Motif =>
	trait(
		'M-6.500-3.500V5M-7.700-3.500H-5.300M-7.700 5H-5.300M-2.700-6.500V5M2.300-.5V5M-2.700.6C-1.300-1 2.300-1.400 2.300 1.200M-3.700 5H-1.700M1.300 5H3.300M-4.600-4.600H-.8M8.300-2.200C7.500-4 5-3.900 5-2C5 .3 8.500.3 8.500 2.900C8.500 5.300 5.600 5.700 4.900 3.500',
		ton,
		1.25
	);
/** Hostie rayonnante. */
export const hostie: Motif = soleil(16, 5.6) + rond(0, 0, 5.4, '%b') + trait('M0-3.200V3.200M-3.200 0H3.200', '%c', 1);
export const calice: Motif =
	rond(0, -7.2, 4, '%b') +
	trait('M0-9.200V-5.200M-2-7.200H2', '%c', 0.8) +
	plein(
		'M-6.500-4.500H6.500C6.500.5 4 3.200 1 3.700V5.200C1.800 5.400 1.800 6.400 1 6.600V8C3 8.400 5 9.200 5.500 11H-5.500C-5 9.200-3 8.400-1 8V6.600C-1.800 6.400-1.800 5.400-1 5.200V3.700C-4 3.200-6.500.5-6.500-4.500Z'
	);
/** Mandorle à rais. */
export const mandorle: Motif =
	enCouronne(plein('M-.8 0L0-6L.8 0Z'), 8, 6.5) +
	plein('M0-9.500C5-5 5 5 0 9.500C-5 5-5-5 0-9.500Z', '%b') +
	plein('M0-6.800C3.300-3.600 3.300 3.600 0 6.800C-3.300 3.600-3.300-3.600 0-6.800Z', '%f') +
	poser(etoile(4, 1.4), 0, 0, 0.42);
/** Octogone des fonts baptismaux. */
const octo = (r: number) =>
	`M${Array.from({ length: 8 }, (_, i) => `${n(r * Math.sin(((i + 0.5) * Math.PI) / 4))} ${n(-r * Math.cos(((i + 0.5) * Math.PI) / 4))}`).join('L')}Z`;
export const octogone: Motif = trait(octo(9.4), '%a', 1.2) + trait(octo(7), '%a', 0.6);
/** Les trois clous de la Passion, en éventail. */
const clou = plein('M-2.200-8.500H2.200L1.200-6.800L0 8.500L-1.200-6.800Z');
export const clous: Motif = poser(clou, -3.4, 0, 0.9, -24) + poser(clou, 3.4, 0, 0.9, 24) + poser(clou, 0, 1, 1);
export const equerre: Motif =
	plein('M-8-9H-5V5H9V8H-8Z') +
	trait('M-3-1.500L3.500 5', '%a', 1.2) +
	trait('M-6.500-6V-5M-6.500-2.500V-1.500M-6.500 1V2M-2 6.500H-1M1.500 6.500H2.500M5 6.500H6', '%f', 0.7);
/** Bannière de la Résurrection : blanche, la croix rouge. */
export const banniere: Motif =
	trait('M-6 11V-11M-8.200-8H-3.800', '%a', 1.2) +
	plein('M-5.300-7H8C6.200-5.200 6.200-3.800 8-2C6.200-.2 6.200 1.200 8 3H-5.300Z', '%b') +
	trait('M-5.300-7H8C6.200-5.200 6.200-3.800 8-2C6.200-.2 6.200 1.200 8 3H-5.300Z', '%a', 0.7) +
	trait('M-1-7V3M-5.300-2H6.600', '%c', 1.7) +
	rond(-6, -11.5, 1.2);
/** Banderole de nuées : trois volutes. */
export const nuee: Motif =
	plein('M-10 4C-11.500 0-8.500-3-5.500-2C-5.500-6 .5-7.500 2.500-4C5.500-6 9 -3.500 8-.5C10.500 0 11 3 9.500 4Z', '%b') +
	trait(
		'M-7 3.500C-7.600 1.300-5.300 0-3.700 1.200M-2.500 3.500C-3.200-.4 1.700-2 2.900.9M3.600 3.500C3.200 1.200 6 0 7.300 1.800',
		'%f',
		0.8
	);
/** Mont de la Transfiguration ou de l'Ascension, à trois coupeaux. */
export const mont: Motif =
	plein('M-10 7C-10 2.500-7.500 0-5 0C-4.600-3.500-2.500-5.500 0-5.500C2.500-5.500 4.600-3.500 5 0C7.500 0 10 2.500 10 7Z') +
	trait('M-5 0C-3 .3-1.500 2-1.300 4M5 0C3 .3 1.500 2 1.300 4', '%f', 0.8);
/** Le monogramme de Marie, « MA », couronné. */
export const marie: Motif = trait('M-7 7V-5L0 4.500L7-5V7M-8.500 7H-5.500M5.500 7H8.500M-4.500 7L0-4.500L4.500 7M-3 3.500H3', '%b', 1.3);
export const crosseFleurie: Motif =
	trait('M0 11V-7', '%a', 1.3) +
	poser(feuille, 0, 7, 0.55) +
	poser(feuille, 0, 3, 0.55, 0, true) +
	poser(feuille, 0, -1, 0.5) +
	poser(fleurDeLys, 0, -8.5, 0.5);
/** Chaînon, de face. */
export const chainon: Motif = `<ellipse rx="4.200" ry="7" fill="none" stroke="%a" stroke-width="2"/>`;
export const croisette: Motif = trait('M0-5V5M-5 0H5', '%a', 1.4);
export const quatrefeuille: Motif = enCouronne(rond(0, 0, 3.6), 4, 4, 1, 45) + rond(0, 0, 1.8, '%f');
