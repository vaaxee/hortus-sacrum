/**
 * Dessins des couronnes (maquette : trois partis). Tracés à la main, en jetons de couleur de l'app : rien n'est tiré d'un
 * manuscrit ni donné comme ancien. Chaque dessin a une « esquisse » (quête en cours) : le trait seul, sans or ni couleur.
 */
import type { Couronne } from '../couronnes.ts';

export type Motif = 'lis' | 'rose' | 'coeur' | 'etoile' | 'epi' | 'laurier' | 'croix' | 'livre' | 'flamme';
export type Parti = 'A' | 'B' | 'C';

/** Le motif suit la dévotion (titre d'honneur), sinon le genre de la quête. */
const REGLES: [RegExp, Motif][] = [
	[/étoiles|Bethléem|Aurore|Nom/, 'etoile'],
	[/Cœur|Douleurs/, 'coeur'],
	[/Immaculée|Lis|Joseph|Nazareth|Assomption/, 'lis'],
	[/Rosiériste|Fleur|Marie/, 'rose'],
	[/Sacrement|Sang/, 'epi'],
	[/âmes|Esprit/, 'flamme'],
	[/désert|temple|bout/, 'laurier'],
	[/Disciple de saint|Évangile/, 'livre']
];
export const motifDe = (c: Pick<Couronne, 'titre' | 'genre'>): Motif =>
	REGLES.find(([re]) => re.test(c.titre))?.[1] ?? (c.genre === 'lecture' ? 'livre' : c.genre === 'constance' ? 'laurier' : 'croix');

/** Ton du motif : rubis (Notre-Seigneur, défunts), lapis (Notre-Dame, saint Joseph), vert (constance), or. */
export const TON: Record<Motif, 'rubis' | 'lapis' | 'vert'> = {
	coeur: 'rubis',
	epi: 'rubis',
	flamme: 'rubis',
	croix: 'rubis',
	lis: 'lapis',
	rose: 'rubis',
	etoile: 'lapis',
	laurier: 'vert',
	livre: 'vert'
};

const g = (t: string, corps: string, cls = '') => `<g transform="${t}"${cls ? ` class="${cls}"` : ''}>${corps}</g>`;
const n = (x: number) => +x.toFixed(2);

/* ---------- motifs, dessinés dans un carré de 24 centré sur 0 ---------- */
export const MOTIFS: Record<Motif, string> = {
	lis: `<path d="M0-11C4.6-6.6 4.6-1.600 1.500 3.200H-1.500C-4.600-1.600-4.600-6.600 0-11Z"/><path d="M2.500 3.200C2.700-2.400 6-6.200 9.300-5.200C12-4.200 11.200.2 8 .4C8.600-1.700 7-2.500 5.900-1C5.200.2 5.200 1.900 5 3.200Z"/><path d="M-2.500 3.200C-2.700-2.400-6-6.200-9.300-5.200C-12-4.200-11.200.2-8 .4C-8.600-1.700-7-2.500-5.900-1C-5.200.2-5.200 1.900-5 3.200Z"/><path d="M-6 4.200H6V6.200H-6Z"/><path d="M-1.500 7.200H1.500C1.700 9 3 10.300 4.600 11H-4.600C-3 10.300-1.700 9-1.500 7.200Z"/>`,
	rose:
		[0, 72, 144, 216, 288]
			.map(
				(a) =>
					`<path transform="rotate(${a})" d="M0-2.600C-5.400-4-6.400-9.400-2.800-10.600C-1.600-11-.6-10.500 0-9.700C.6-10.500 1.600-11 2.800-10.600C6.400-9.400 5.400-4 0-2.600Z"/>`
			)
			.join('') + `<circle r="2.300" class="coeur-fleur"/>`,
	coeur: `<path d="M0 11.500C-5.600 7-9.600 3.200-9.600-1.200C-9.600-4.200-7.400-6-5-6C-2.800-6-1-4.700 0-2.700C1-4.700 2.800-6 5-6C7.400-6 9.600-4.200 9.600-1.200C9.600 3.200 5.600 7 0 11.500Z"/><path class="coeur-fleur" d="M0-3.900C-2.900-5.600-3-8-1.500-10.200C-1.300-9.300-.9-8.800-.4-8.600C-.5-10.200.2-11.500 1.200-12.500C1.200-10.700 2.900-9.300 2.700-7.100C2.600-5.700 1.500-4.500 0-3.900Z"/><path class="coeur-fleur" d="M-4.500 1.700L3.900-.6L4.300.7L-4.100 3Z"/>`,
	etoile: [0, 45, 90, 135, 180, 225, 270, 315]
		.map((a, i) => `<path transform="rotate(${a})" d="M0-${i % 2 ? 7.5 : 11.5}L2 -2.600L0 0L-2-2.600Z"/>`)
		.join(''),
	epi: `<path d="M0-11.500C1.900-9.500 1.900-7.200 0-5.200C-1.900-7.200-1.900-9.500 0-11.500Z"/>${[-5, -0.5, 4].map((y) => `<path d="M.7 ${y + 3.4}C.9 ${y - 0.2} 3.200 ${y - 2} 5.800 ${y - 2}C5.800 ${y + 1} 3.800 ${y + 3} .7 ${y + 3.4}Z"/><path d="M-.7 ${y + 3.4}C-.9 ${y - 0.2}-3.200 ${y - 2}-5.800 ${y - 2}C-5.800 ${y + 1}-3.800 ${y + 3}-.7 ${y + 3.4}Z"/>`).join('')}<path d="M-.6 8H.6V12H-.6Z"/>`,
	laurier: `<path d="M-.5-6H.5V11.500H-.5Z"/><path d="M0-12C2.200-9.700 2.200-7 0-4.800C-2.200-7-2.200-9.700 0-12Z"/>${[-1.5, 4, 9].map((y) => `<path d="M.7 ${y + 1}C1.200 ${y - 3.5} 4.500 ${y - 5.5} 8.200 ${y - 5}C7.600 ${y - 1.3} 4.600 ${y + 1} .7 ${y + 1}Z"/><path d="M-.7 ${y + 1}C-1.200 ${y - 3.5}-4.500 ${y - 5.5}-8.200 ${y - 5}C-7.600 ${y - 1.3}-4.600 ${y + 1}-.7 ${y + 1}Z"/>`).join('')}`,
	croix:
		[0, 90, 180, 270]
			.map((a) => `<path transform="rotate(${a})" d="M-1.200-1.200C-1.500-5-2.600-8-4.200-10.500H4.200C2.600-8 1.500-5 1.200-1.200L0 0Z"/>`)
			.join('') + '<circle r="1.600"/>',
	livre: `<path d="M-.6-6.500C-3.600-8.800-7.600-9.200-11-8.200V6.200C-7.600 5.200-3.600 5.800-.6 8Z"/><path d="M.6-6.500C3.600-8.800 7.600-9.200 11-8.200V6.200C7.600 5.200 3.600 5.800.6 8Z"/>`,
	flamme: `<path d="M.6-12C1.600-7 7.500-4 7.500 3C7.500 7.800 4.200 11 0 11C-4.200 11-7.500 7.800-7.500 3.200C-7.500-.4-5.200-2.600-4.200-5C-2.900-3.800-2.500-2.600-2.400-1.200C.2-4 1.200-7.800.6-12Z"/><path class="coeur-fleur" d="M.3 0C1 2.400 3.200 3.600 3.200 6.200C3.200 8.200 1.800 9.400 0 9.400C-1.800 9.400-3.200 8.200-3.200 6.300C-3.200 4 .3 3 .3 0Z"/>`
};

/* ============ A : le diadème ouvert (boîte 120 × 96) ============ */
const FLEURONS: Record<Couronne['genre'], string> = {
	// lis : séries
	serie: `<path d="M0-40C8.500-31 8-20.500 3.200-12H-3.200C-8-20.500-8.500-31 0-40Z"/><path d="M4.800-12C4.800-21 10-29 16.500-27.500C22-26 21.500-17.800 15.500-16.600C16.600-20.600 13.400-22 11.300-19.200C9.800-17.100 9.700-14.500 9.300-12Z"/><path d="M-4.800-12C-4.800-21-10-29-16.500-27.500C-22-26-21.500-17.800-15.500-16.600C-16.600-20.600-13.400-22-11.300-19.200C-9.800-17.100-9.700-14.500-9.300-12Z"/><path d="M-11-11.200H11V-7.600H-11Z"/><path d="M-3.400-6.800H3.400C3.800-3 6.500-.5 10.500 1.500H-10.500C-6.500-.5-3.800-3-3.400-6.800Z"/>`,
	// rose : mois entiers
	mois: `<path d="M-1.600-14H1.600C2-7 5-2 10 1.500H-10C-5-2-2-7-1.600-14Z"/><path d="M2-9C5-14 10-14.500 14-12.500C11.500-8 6.500-6.500 2-9Z"/><path d="M-2-9C-5-14-10-14.500-14-12.500C-11.500-8-6.500-6.500-2-9Z"/>${g('translate(0 -25) scale(1.180)', MOTIFS.rose)}`,
	// croix pattée : constance
	constance: `<path d="M-3-6H3C3.500-3 6-.5 10 1.500H-10C-6-.5-3.500-3-3-6Z"/><path d="M-7-9.600H7V-6.400H-7Z"/>${g('translate(0 -24) scale(1.32)', MOTIFS.croix)}`,
	// feuille d'ache : lectures
	lecture: `<path d="M-2.600-9H2.600C3-4 6-.5 10 1.500H-10C-6-.5-3-4-2.600-9Z"/><path d="M0-40C5.500-35 7-30 5-24.500C10-29.500 15.500-29.500 18.500-26C17-20 12-16.500 7-17C10-15 11-12 9.500-9.600C6-9 2.600-9.600 0-11.500C-2.600-9.600-6-9-9.500-9.600C-11-12-10-15-7-17C-12-16.500-17-20-18.500-26C-15.500-29.500-10-29.500-5-24.500C-7-30-5.500-35 0-40Z"/>`
};
function diademe(c: Pick<Couronne, 'titre' | 'genre'>) {
	const f = FLEURONS[c.genre];
	const perle = (x: number, y: number, r = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" class="perle"/>`;
	return (
		// revers du cercle, vu par-dessus
		`<path class="revers" d="M15 62C26 52 94 52 105 62L104 66C92 57 28 57 16 66Z"/>` +
		// fleurons : un entier au milieu, deux de trois quarts, penchés vers l'extérieur
		g('translate(20.500 65) rotate(-13) scale(.6 .8)', f, 'or') +
		g('translate(99.500 65) rotate(13) scale(.6 .8)', f, 'or') +
		// pointes à perle entre les fleurons
		`<path class="or" d="M33 69C36.500 63 37.800 57 38 49H40C40.200 57 41.500 64.500 45 71.500Z"/><path class="or" d="M87 69C83.500 63 82.200 57 82 49H80C79.800 57 78.500 64.500 75 71.500Z"/>` +
		perle(39, 46, 3.2) +
		perle(81, 46, 3.2) +
		g('translate(60 71) scale(1.12)', f, 'or') +
		// cercle
		`<path class="or" d="M13 62C24 75 96 75 107 62L103 83C91 95 29 95 17 83Z"/>` +
		`<path class="filet" d="M14 66C26 78.500 94 78.500 106 66M16.500 79.500C29 91.500 91 91.500 103.500 79.500"/>` +
		// cabochon et pierres
		`<path class="pierre" d="M60 76.200C64.600 76.200 68 78.600 68 82C68 85.400 64.600 87.800 60 87.800C55.400 87.800 52 85.400 52 82C52 78.600 55.400 76.200 60 76.200Z"/><path class="eclat" d="M55 80.500C56 78.800 58 78 60 78"/>` +
		`<path class="pierre2" d="M39 75.200L44.500 81L38 84.600L33.300 78.800Z"/><path class="pierre2" d="M81 75.200L75.500 81L82 84.600L86.700 78.800Z"/>` +
		perle(24.5, 76, 2.3) +
		perle(95.5, 76, 2.3)
	);
}

/* ============ B : la couronne du jardin (boîte 120 × 120) ============ */
const FEUILLES: Record<'laurier' | 'olivier' | 'rosier' | 'vigne', string> = {
	laurier: 'M0 0C2-6 9-10.500 19-9C16.500-2 9 3 0 0Z',
	olivier: 'M0 0C4-5.500 12-7.500 20-6.500C16-1 8 1.800 0 0Z',
	rosier: 'M0 0C0-7 6-11.500 16.500-10.500C16-3 9 2.500 0 0Z',
	vigne: 'M0 0C1-7.500 7-12 17-9.500C16-1.500 9 3.500 0 0Z'
};
const PLANTE: Record<Motif, keyof typeof FEUILLES> = {
	lis: 'olivier',
	rose: 'rosier',
	coeur: 'rosier',
	etoile: 'olivier',
	epi: 'vigne',
	laurier: 'laurier',
	croix: 'laurier',
	livre: 'laurier',
	flamme: 'olivier'
};
function tresse(c: Pick<Couronne, 'titre' | 'genre'>) {
	const m = motifDe(c);
	const f = FEUILLES[PLANTE[m]];
	const R = 45;
	const fleurie = m === 'lis' || m === 'rose' || m === 'coeur';
	// une branche, du pied (180°) vers le sommet : feuilles par paires, plus petites vers la pointe ; l'autre est son reflet
	const NB = 9;
	let branche = `<path class="tige" d="M60 ${60 + R}A${R} ${R} 0 0 0 ${n(60 + R * Math.sin(0.12))} ${n(60 - R * Math.cos(0.12))}"/>`;
	let fleurs = '';
	for (let k = 0; k < NB; k++) {
		const deg = 168 - k * 18.2;
		const e = 1 - k * 0.028;
		const ici = `rotate(${n(deg)} 60 60) translate(60 ${60 - R}) scale(-1 1)`;
		const bout = `<path d="${f}"/><path class="nervure" d="M3-1.500L13-6.300"/>`;
		branche += g(`${ici} rotate(-14) scale(${n(e)})`, bout, 'feuille') + g(`${ici} rotate(14) scale(${n(e)} ${n(-e)})`, bout, 'feuille');
		if (fleurie ? k % 3 === 1 : k % 2 === 1) {
			const a = ((deg - 7) * Math.PI) / 180;
			const [x, y] = [n(60 + R * Math.sin(a)), n(60 - R * Math.cos(a))];
			fleurs += fleurie
				? g(`translate(${x} ${y}) rotate(${k * 24}) scale(.74)`, MOTIFS.rose, m === 'lis' ? 'fleur blanche' : 'fleur')
				: g(`translate(${x} ${y})`, '<circle r="2.700"/>', 'baie');
		}
	}
	const pointe = g(`rotate(9 60 60) translate(60 ${60 - R}) scale(-1 1) rotate(4) scale(.58)`, `<path d="${f}"/>`, 'feuille');
	const cote = pointe + branche + fleurs;
	// le ruban qui lie le pied
	const ruban = `<path class="ruban" d="M58 105C52 97.500 43 98 44 104C45 109.500 53 109 58 106.500C52 111 49 115 47 119.500L51.500 118L54 121.500C55.500 115.500 57.500 111 60 107.500C62.500 111 64.500 115.500 66 121.500L68.500 118L73 119.500C71 115 68 111 62 106.500C67 109 75 109.500 76 104C77 98 68 97.500 62 105Z"/><path class="ruban" d="M57 102.500H63V108.500H57Z"/>`;
	return (
		cote +
		g('translate(120 0) scale(-1 1)', cote) +
		ruban +
		g(`translate(60 58) scale(${m === 'epi' || m === 'laurier' ? 2.3 : m === 'etoile' ? 2.2 : 1.9})`, MOTIFS[m], 'embleme')
	);
}

/* ============ C : la lettre couronnée (boîte 96 × 124) ============ */
function lettrine(c: Pick<Couronne, 'titre' | 'genre'>) {
	const l = c.titre
		.normalize('NFD')
		.replace(/[^A-Za-z]/g, '')[0]
		.toUpperCase();
	// un rinceau par angle : tige enroulée, trois feuilles, un bouton
	const angle = `<path d="M4 39C4 20 9 8 21 6.500C30 5.500 34 13 29.500 18C26 21.800 19.500 19.500 20.500 15"/><path d="M6.500 24C12 25 17 28 17 34"/><path class="plein" d="M17 34C13.500 37 14.500 41 17 43.500C20 41 20.500 37 17 34Z"/><path class="plein" d="M28 8.500C31.500 4 36 3.500 40 5.500C37.500 9.500 33 11 28 8.500Z"/><path class="plein" d="M9 14.500C5.500 12.500 3.500 9 4.500 4C9 5.500 11 9.500 9 14.500Z"/>`;
	return (
		g('translate(48 24.500) scale(.56) translate(-60 -92)', diademe(c), 'petite') +
		`<rect class="cadre" x="4" y="28" width="88" height="88"/><rect class="champ" x="8" y="32" width="80" height="80"/><rect class="filet-or" x="11" y="35" width="74" height="74"/>` +
		g('translate(11 35)', angle, 'filigrane') +
		g('translate(85 35) scale(-1 1)', angle, 'filigrane') +
		g('translate(11 109) scale(1 -1)', angle, 'filigrane') +
		g('translate(85 109) scale(-1 -1)', angle, 'filigrane') +
		`<text x="48" y="97" text-anchor="middle" class="lettre">${l}</text>`
	);
}

export const BOITE: Record<Parti, string> = { A: '2 14 116 80', B: '0 2 120 120', C: '0 -20 96 138' };
export const dessin = (p: Parti, c: Pick<Couronne, 'titre' | 'genre'>) => (p === 'A' ? diademe(c) : p === 'B' ? tresse(c) : lettrine(c));
