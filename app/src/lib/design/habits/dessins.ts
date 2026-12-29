/**
 * Habits des grandes fêtes — les dix-huit dessins (docs/conception/HABITS_DE_FETE_2026-12-28.md).
 * Chaque habit : ses couleurs de jour et de nuit, son cadre, son parement, et les petits motifs des séparateurs, de la frise,
 * du fond et de l'initiale. `modele` nomme l'œuvre ou l'usage ancien d'où vient l'idée : tout est redessiné ici, rien n'est copié.
 */
import type { Dessin } from '../../habits.ts';
import {
	chaine,
	chapelet,
	epines,
	grandCierge,
	montantEtCintre,
	nuees,
	rais,
	rinceau,
	suite,
	torsade,
	voussure,
	type DessinDuCadre
} from './cadre.ts';
import * as m from './motifs.ts';
import { enCouronne, poser, teinter, type Motif } from './motifs.ts';

export interface CouleursDuJour {
	fond: string;
	/** Liens, boutons, nom de la fête sur l'arche blanche. */
	teinte: string;
	/** Panneaux. */
	surface: string;
	/** Rubrique, si ce n'est pas celle de la direction. */
	rubrique?: string;
	parement: string;
	ecoincon: string;
	a: string;
	b: string;
	c: string;
}
export interface CouleursDeLaNuit extends Omit<CouleursDuJour, 'teinte'> {
	/** Liens, boutons, or de la nuit. */
	accent: string;
}
/** Un motif placé dans une tuile : x, y, échelle, rotation. */
type Place = [Motif, number, number, number, number?];

export interface HabitDessine {
	modele: string;
	jour: CouleursDuJour;
	nuit: CouleursDeLaNuit;
	cadre: DessinDuCadre;
	/** Bande du haut : une tuile de 22 de haut ; son premier motif est mis au milieu de l'écran. */
	parement: { l: number; motifs: Place[] };
	/** Séparateur : le motif du milieu, ceux des côtés. */
	filet: [Motif, Motif];
	/** Petite frise (barre d'onglets, moments, cartes) : deux motifs en alternance. */
	frise: [Motif, Motif];
	/** Semis du fond de page et de l'initiale. */
	fond: [Motif, Motif];
	/** Initiale : le ton de la lettre. */
	lettre: 'a' | 'b';
}

const { etoile5, etoileDeNoel, perle, losange, lis, rose } = m;
/** Rais qui descendent d'un astre, pour les écoinçons. */
const gloire = (centre: Motif, rayons = 12, e = 0.62): Motif => m.soleil(rayons, 6.2, 10.5) + poser(centre, 0, 0, e);
const petiteRose = (petales: 'a' | 'b' | 'c'): Motif => teinter(rose, { b: petales, a: petales === 'a' ? 'b' : 'a' });
/** Comète : l'étoile de Noël et son rai, tourné vers l'enfant. */
const comete: Motif =
	poser(
		'<path d="M2 1L10 6.200L4.600 4.600L6.200 10L1 2Z" fill="%a"/><path d="M1 1L13 13L3.200 1.600Z" fill="%a"/><path d="M1 1L13 13L1.600 3.200Z" fill="%a"/>',
		-1.6,
		-1.6,
		0.86
	) + poser(etoileDeNoel, -1.6, -1.6, 0.8);
const bouquet: Motif = poser(m.brancheDeLys, 0.4, 0.5, 0.72, -45);
const gerbe: Motif =
	poser(m.epi, -3.4, 0.6, 0.86, -26) +
	poser(m.epi, 3.4, 0.6, 0.86, 26) +
	poser(m.epi, 0, -1.4, 0.98) +
	'<path d="M-3.400 6.400H3.400" stroke="%b" stroke-width="1.500" stroke-linecap="round"/>';
const palmes: Motif = poser(m.palme, 4.5, 3.6, 0.52, 28) + poser(m.palme, -4.5, 3.6, 0.52, -28, true) + poser(m.couronne, 0, -4.4, 0.5);
const couronneEtoilee: Motif = enCouronne(etoile5, 12, 8.6, 0.2);
/** La bannière reste blanche, sa croix rouge, le jour et la nuit. */
const vexillum: Motif = poser(m.banniere.replaceAll('%b', '#fffdf6').replaceAll('%c', '#a3182b'), 0, 0, 0.86);
const tablette: Motif = m.soleil(24, 7, 10.8) + poser(m.ihs(), 0, 0.2, 0.62);
/** Cinq plaies : cinq gouttes. */
const plaies: Motif = [
	[0, 0],
	[-6, -5.5],
	[6, -5.5],
	[-6, 5.5],
	[6, 5.5]
]
	.map(([x, y]) => poser(teinter(m.goutte, { a: 'c' }), x, y, 0.42))
	.join('');
const troisCouronnes: Motif = poser(m.couronne, 0, -4.6, 0.56) + poser(m.couronne, -5.6, 4, 0.52) + poser(m.couronne, 5.6, 4, 0.52);
const tourterelles: Motif = poser(m.tourterelle, -3.8, 0.6, 0.62) + poser(m.tourterelle, 3.8, 0.6, 0.62, 0, true);
const septFlammes: Motif = enCouronne(m.flamme, 7, 6.6, 0.32);
const tigeDeJesse: Motif =
	poser(teinter(rose, { b: 'b' }), 0, -2.6, 0.62) +
	'<path d="M0 3V10" stroke="%a" stroke-width="1.300" stroke-linecap="round"/>' +
	poser(m.feuille, 0, 8.6, 0.62) +
	poser(m.feuille, 0, 8.6, 0.62, 0, true);
const lisDEpines: Motif = teinter(m.fleurDeLys, { b: 'a', c: 'c', f: 'f' });

export const DESSINES: Record<Dessin, HabitDessine> = {
	/* La nuit de la Nativité : l'azur semé d'étoiles d'or des voûtes, l'étoile, les blés de Bethléem, « maison du pain ». */
	noel: {
		modele: 'voûte étoilée de la chapelle Scrovegni, Giotto, Padoue, v. 1305',
		jour: {
			fond: '#faf5ef',
			teinte: '#1f2b6f',
			surface: '#efe5cd',
			parement: '#151d52',
			ecoincon: '#1b2667',
			a: '#e9c977',
			b: '#f6edd8',
			c: '#c8892f'
		},
		nuit: {
			fond: '#0c1130',
			accent: '#ecd08a',
			surface: '#181f4b',
			parement: '#1b2566',
			ecoincon: '#141b4f',
			a: '#ecd08a',
			b: '#f4ead2',
			c: '#d99a45'
		},
		cadre: {
			bande: suite(
				[
					[etoileDeNoel, 0.98],
					[perle, 0.5],
					[m.etoile8, 0.52],
					[perle, 0.5]
				],
				0.74
			),
			ecoincon: comete,
			semis: etoileDeNoel,
			clef: etoileDeNoel,
			pied: gerbe,
			angle: etoileDeNoel
		},
		parement: {
			l: 52,
			motifs: [
				[etoileDeNoel, 13, 11, 0.86],
				[etoileDeNoel, 39, 11, 0.42],
				[etoileDeNoel, 31, 17, 0.24],
				[etoileDeNoel, 47, 17, 0.24],
				[perle, 26, 5, 0.22],
				[perle, 0, 5, 0.22],
				[perle, 52, 5, 0.22]
			]
		},
		filet: [etoileDeNoel, etoileDeNoel],
		frise: [etoileDeNoel, perle],
		fond: [etoileDeNoel, perle],
		lettre: 'a'
	},
	/* Lumen Christi : le cierge pascal, sa croix aux cinq grains, l'Alpha et l'Oméga ; la colonne torse du grand chandelier. */
	paques: {
		modele:
			'chandelier pascal de Saint-Paul-hors-les-Murs, Nicolò d’Angelo et Pietro Vassalletto, fin du XIIe siècle ; croix, grains, Α et Ω du cierge pascal',
		jour: {
			fond: '#fffcf4',
			teinte: '#a3182b',
			rubrique: '#a3182b',
			surface: '#f6e8c4',
			parement: '#f1dc9f',
			ecoincon: '#f8ebc3',
			a: '#a3182b',
			b: '#7a5a14',
			c: '#c08d24'
		},
		nuit: {
			fond: '#191206',
			accent: '#f3cc72',
			rubrique: '#f5a394',
			surface: '#2b200c',
			parement: '#3a290a',
			ecoincon: '#2c1f08',
			a: '#f0cc74',
			b: '#f5a394',
			c: '#a4431f'
		},
		cadre: {
			bande: montantEtCintre(
				torsade,
				suite(
					[
						[m.croixPattee, 0.76],
						[m.losangeOrne, 0.62]
					],
					1.02
				),
				teinter(m.flamme, { b: 'c' })
			),
			ecoincon: gloire(m.alpha, 16, 0.44),
			ecoinconDroit: gloire(m.omega, 16, 0.44),
			semis: losange,
			clef: m.croixPascale,
			pied: vexillum,
			angle: m.croixPattee
		},
		parement: {
			l: 92,
			motifs: [
				[m.croixPascale, 46, 11, 0.84],
				[teinter(m.alpha, { a: 'b' }), 22, 11, 0.62],
				[teinter(m.omega, { a: 'b' }), 70, 11, 0.62],
				[losange, 0, 11, 0.6],
				[losange, 92, 11, 0.6]
			]
		},
		filet: [m.croixPascale, losange],
		frise: [m.croixPattee, losange],
		fond: [m.croixPattee, losange],
		lettre: 'a'
	},
	/* Signum magnum (Apoc. XII, 1) : les lis, les étoiles de la couronne, la lune sous les pieds. */
	assomption: {
		modele: 'semé de lis des vitraux et des sceaux (France ancien) ; la Vierge au croissant, Albert Dürer, v. 1498',
		jour: {
			fond: '#f9f8f4',
			teinte: '#25469a',
			surface: '#e2e9f6',
			parement: '#2a4c9d',
			ecoincon: '#213e86',
			a: '#f0d690',
			b: '#f7f4ea',
			c: '#f0d690'
		},
		nuit: {
			fond: '#0f1f52',
			accent: '#f0d690',
			surface: '#1a2f70',
			parement: '#2545a0',
			ecoincon: '#1a3480',
			a: '#f0d690',
			b: '#f4f1e6',
			c: '#f0d690'
		},
		cadre: {
			bande: suite(
				[
					[teinter(lis, { a: 'b' }), 0.92],
					[etoile5, 0.5]
				],
				0.86
			),
			ecoincon: bouquet,
			semis: etoile5,
			clef: m.couronne,
			pied: poser(m.croissant, 0, 2.6, 0.92) + poser(etoile5, 0, -4.4, 0.42),
			angle: etoile5
		},
		parement: {
			l: 46,
			motifs: [
				[teinter(lis, { a: 'b' }), 12, 11, 0.82],
				[etoile5, 35, 11, 0.46]
			]
		},
		filet: [couronneEtoilee + poser(lis, 0, 0, 0.56), etoile5],
		frise: [lis, etoile5],
		fond: [lis, etoile5],
		lettre: 'a'
	},
	/* Tota pulchra es : le lis entre les épines, le miroir sans tache, l'étoile de la mer, la rose mystique. */
	immaculee: {
		modele: 'la Vierge aux emblèmes des litanies (« Tota pulchra »), Heures de Thielman Kerver, Paris, 1505',
		jour: {
			fond: '#f8fafb',
			teinte: '#2f5f9e',
			surface: '#e4ecf6',
			parement: '#dbe6f4',
			ecoincon: '#e9f0f9',
			a: '#2f5f9e',
			b: '#4a7bb8',
			c: '#b5476a'
		},
		nuit: {
			fond: '#0d2138',
			accent: '#cfe0f5',
			surface: '#17324f',
			parement: '#244c78',
			ecoincon: '#1b3b5f',
			a: '#e3edf9',
			b: '#a9c6e8',
			c: '#f2a9bd'
		},
		cadre: {
			bande: rinceau([[lisDEpines, 0.74]], 0.98, { tige: '%b', epines: true }),
			ecoincon: poser(m.miroir, 0, 0.8, 0.86),
			ecoinconDroit: poser(etoile5, 0, 0, 0.6) + couronneEtoilee,
			semis: poser(petiteRose('c'), 0, 0, 1),
			clef: couronneEtoilee + poser(m.marie, 0, -0.2, 0.5),
			pied: petiteRose('c'),
			angle: petiteRose('c')
		},
		parement: {
			l: 56,
			motifs: [
				[lisDEpines, 14, 11.5, 0.8],
				[petiteRose('c'), 42, 11, 0.62],
				[etoile5, 28, 11, 0.2],
				[etoile5, 0, 11, 0.2],
				[etoile5, 56, 11, 0.2]
			]
		},
		filet: [lisDEpines, petiteRose('c')],
		frise: [lisDEpines, etoile5],
		fond: [lisDEpines, etoile5],
		lettre: 'a'
	},
	/* Les rois : trois couronnes, l'or et les pierres, l'étoile qui les conduit. */
	epiphanie: {
		modele: 'couronnes et orfroi de l’Adoration des Mages, Gentile da Fabriano, 1423',
		jour: {
			fond: '#faf7ef',
			teinte: '#0b5f6b',
			surface: '#e6e8d8',
			parement: '#0b5461',
			ecoincon: '#08434e',
			a: '#edc86f',
			b: '#fbf1d8',
			c: '#e27a5b'
		},
		nuit: {
			fond: '#06232a',
			accent: '#edc97a',
			surface: '#0f3740',
			parement: '#0f5d6a',
			ecoincon: '#0a4651',
			a: '#f0cf7e',
			b: '#fbf1d8',
			c: '#f08e70'
		},
		cadre: {
			bande: suite(
				[
					[m.couronne, 0.86],
					[teinter(m.losangeOrne, { a: 'c' }), 0.5],
					[m.quatrefeuille, 0.5],
					[teinter(m.losangeOrne, { a: 'c' }), 0.5]
				],
				0.8
			),
			ecoincon: m.soleil(16, 5.4, 10.5) + poser(etoile5, 0, 0, 0.44),
			semis: m.losangeOrne,
			clef: etoile5,
			pied: troisCouronnes,
			angle: m.quatrefeuille
		},
		parement: {
			l: 72,
			motifs: [
				[m.couronne, 14, 11, 0.74],
				[teinter(m.losangeOrne, { a: 'c' }), 32, 11, 0.44],
				[etoile5, 50, 11, 0.62],
				[teinter(m.losangeOrne, { a: 'c' }), 68, 11, 0.44]
			]
		},
		filet: [m.couronne, m.losangeOrne],
		frise: [m.couronne, losange],
		fond: [m.couronne, etoile5],
		lettre: 'a'
	},
	/* La verge qui fleurit, le lis du juste, l'équerre du charpentier. */
	joseph: {
		modele: 'la verge fleurie du Mariage de la Vierge, Raphaël, 1504',
		jour: {
			fond: '#fbf6ea',
			teinte: '#6e4a1c',
			surface: '#f0e4c8',
			parement: '#5c3d18',
			ecoincon: '#4a3012',
			a: '#d9c07a',
			b: '#fffaf0',
			c: '#d99a3c'
		},
		nuit: {
			fond: '#1c140d',
			accent: '#e9c98a',
			surface: '#2f2318',
			parement: '#54391a',
			ecoincon: '#3f2a12',
			a: '#d9c589',
			b: '#fff6e4',
			c: '#e0a552'
		},
		cadre: {
			bande: rinceau([[m.fleurDeLys, 0.6]], 1.15, { feuille: m.feuille }),
			ecoincon: bouquet,
			semis: poser(m.feuille, -4, 3, 1),
			clef: m.fleurDeLys,
			pied: poser(m.equerre, 0, 0.4, 0.84),
			angle: m.quatrefeuille
		},
		parement: {
			l: 64,
			motifs: [
				[poser(m.crosseFleurie, 0, 0, 1, 90), 16, 11, 0.98],
				[m.equerre, 48, 11, 0.62]
			]
		},
		filet: [m.fleurDeLys, m.feuille],
		frise: [m.fleurDeLys, perle],
		fond: [m.fleurDeLys, perle],
		lettre: 'b'
	},
	/* « Une nuée le déroba à leurs yeux » : les nuées en ligne nébulée des livres d'heures, la gloire au-dessus. */
	ascension: {
		modele: 'nuées en ligne nébulée des livres d’heures (Très Riches Heures du duc de Berry, v. 1411-1416)',
		jour: {
			fond: '#f6fafb',
			teinte: '#23638c',
			surface: '#dfecf2',
			parement: '#2f7ba5',
			ecoincon: '#256a92',
			a: '#ffe6a3',
			b: '#ffffff',
			c: '#ffe6a3'
		},
		nuit: {
			fond: '#0a2233',
			accent: '#ffe0a0',
			surface: '#143549',
			parement: '#235b7c',
			ecoincon: '#184a68',
			a: '#ffe0a0',
			b: '#eef6fa',
			c: '#ffe0a0'
		},
		cadre: {
			bande: nuees,
			ecoincon: m.soleil(20, 4.6, 10.8) + poser(m.nuee, 0, 1.4, 0.62),
			semis: perle,
			clef: m.soleil(16, 4.2) + '<circle r="3.200" fill="%a"/>',
			pied: poser(m.nuee, 0, 1, 0.86),
			angle: m.soleil(8, 3) + '<circle r="2.200" fill="%a"/>'
		},
		parement: {
			l: 60,
			motifs: [
				[m.nuee, 15, 12.5, 0.92],
				[m.soleil(12, 3.6) + '<circle r="2.800" fill="%a"/>', 45, 11, 0.72]
			]
		},
		filet: [m.soleil(16, 4.2) + '<circle r="3.200" fill="%a"/>', m.nuee],
		frise: [m.nuee, perle],
		fond: [m.nuee, perle],
		lettre: 'b'
	},
	/* Les langues de feu et la colombe : sept flammes pour les sept dons. */
	pentecote: {
		modele: 'la Pentecôte des Évangiles de Rabbula, 586 : la colombe, une flamme sur chaque tête',
		jour: {
			fond: '#fdf6ec',
			teinte: '#a81e14',
			surface: '#f8e3cb',
			parement: '#9e1b12',
			ecoincon: '#7f130d',
			a: '#f7c552',
			b: '#fff1d0',
			c: '#f08a2a'
		},
		nuit: {
			fond: '#260905',
			accent: '#f9b65a',
			surface: '#3d140c',
			parement: '#a3200f',
			ecoincon: '#7c160b',
			a: '#f9c95a',
			b: '#fff1d0',
			c: '#f2933a'
		},
		cadre: {
			bande: suite(
				[
					[m.flamme, 0.96],
					[teinter(m.flamme, { a: 'c', b: 'a' }), 0.64]
				],
				0.62
			),
			ecoincon: m.soleil(24, 7.4, 10.8) + septFlammes,
			semis: m.flamme,
			clef: poser(m.colombe, 0, -0.4, 0.92),
			pied: poser(m.flamme, 0, 0, 0.92) + poser(m.flamme, -6, 1.6, 0.56, -14) + poser(m.flamme, 6, 1.6, 0.56, 14),
			angle: m.flamme
		},
		parement: {
			l: 84,
			motifs: [
				[m.colombe, 14, 9.6, 0.82],
				[m.flamme, 42, 12, 0.56],
				[m.flamme, 56, 11, 0.76],
				[m.flamme, 70, 12, 0.56],
				[perle, 28, 11, 0.36],
				[perle, 0, 11, 0.36],
				[perle, 84, 11, 0.36]
			]
		},
		filet: [m.colombe, m.flamme],
		frise: [m.flamme, perle],
		fond: [m.flamme, perle],
		lettre: 'a'
	},
	/* Panem de cælo : le blé et la vigne en rinceau, l'hostie dans son soleil, le calice. */
	fetedieu: {
		modele: 'l’ostensoir et l’autel de la Dispute du Saint-Sacrement, Raphaël, 1509-1510 ; blé et vigne des parements eucharistiques',
		jour: {
			fond: '#fbf7ec',
			teinte: '#6b2350',
			surface: '#f1e6c6',
			parement: '#4d1f3f',
			ecoincon: '#3d1732',
			a: '#e9c974',
			b: '#fdf6e2',
			c: '#c88fb6'
		},
		nuit: {
			fond: '#1d0a18',
			accent: '#e9cf8a',
			surface: '#321528',
			parement: '#5b2549',
			ecoincon: '#451a37',
			a: '#ecd08a',
			b: '#fdf6e2',
			c: '#d59cc3'
		},
		cadre: {
			bande: rinceau(
				[
					[m.grappe, 0.8],
					[m.epi, 0.92]
				],
				1.06,
				{ feuille: m.feuille }
			),
			ecoincon: poser(gerbe, 0, 0.8, 0.9),
			ecoinconDroit: poser(m.grappe, 0, 0.6, 0.96),
			semis: poser(m.feuille, -4, 3, 1),
			clef: m.hostie,
			pied: poser(m.calice, 0, 0, 0.88),
			angle: m.quatrefeuille
		},
		parement: {
			l: 74,
			motifs: [
				[m.hostie, 33, 11, 0.9],
				[m.epi, 10, 11, 0.86, 90],
				[m.epi, 56, 11, 0.86, -90],
				[perle, 70, 11, 0.36]
			]
		},
		filet: [m.hostie, m.epi],
		frise: [m.grappe, m.epi],
		fond: [m.epi, m.grappe],
		lettre: 'a'
	},
	/* Le Cœur tel que sainte Marguerite-Marie le fit peindre : la croix, les flammes, les épines, la plaie. */
	sacrecoeur: {
		modele: 'l’image du Cœur vénérée au noviciat de Paray-le-Monial par sainte Marguerite-Marie, 1685',
		jour: {
			fond: '#fff9f5',
			teinte: '#ad1230',
			surface: '#f9e2dc',
			parement: '#7d0d22',
			ecoincon: '#640819',
			a: '#f1c063',
			b: '#fff3ea',
			c: '#ef5a66'
		},
		nuit: {
			fond: '#1f0509',
			accent: '#ff9aa2',
			surface: '#380d15',
			parement: '#86112a',
			ecoincon: '#650a1d',
			a: '#f4c56a',
			b: '#fff3ea',
			c: '#f56773'
		},
		cadre: {
			bande: epines(teinter(m.goutte, { a: 'c' })),
			ecoincon: m.soleil(20, 6.6, 10.8) + poser(teinter(m.coeur, { a: 'c' }), 0, 0, 0.42),
			semis: m.flamme,
			clef: poser(m.sacreCoeur, 0, 2, 0.74),
			pied: plaies,
			angle: teinter(m.coeur, { a: 'c' })
		},
		parement: {
			l: 60,
			motifs: [
				[m.sacreCoeur, 15, 13.2, 0.64],
				[m.flamme, 34, 11, 0.46],
				[m.croixPattee, 45, 11, 0.5],
				[m.flamme, 56, 11, 0.46]
			]
		},
		filet: [poser(m.sacreCoeur, 0, 3, 0.8), m.flamme],
		frise: [teinter(m.coeur, { a: 'c' }), m.croisette],
		fond: [m.coeur, m.flamme],
		lettre: 'a'
	},
	/* Les clefs et l'épée ; les chaînes de Pierre. */
	apotres: {
		modele: 'la Remise des clefs, Pérugin, 1481-1482 ; les chaînes gardées à Saint-Pierre-aux-Liens',
		jour: {
			fond: '#fbf5ef',
			teinte: '#8a2b1e',
			surface: '#f0e0d3',
			parement: '#7a2a1f',
			ecoincon: '#611f16',
			a: '#e8c478',
			b: '#e4e7ea',
			c: '#e8c478'
		},
		nuit: {
			fond: '#200e0a',
			accent: '#f0b79c',
			surface: '#381b14',
			parement: '#7d2d21',
			ecoincon: '#5f2017',
			a: '#ecc97e',
			b: '#e4e7ea',
			c: '#ecc97e'
		},
		cadre: {
			bande: chaine,
			ecoincon: poser(m.clefs, 0, 0, 0.9),
			ecoinconDroit: poser(m.epee, 0, 0, 1, 45),
			semis: losange,
			clef: poser(m.clefs, 0, 0, 0.94),
			pied: poser(m.epee, 0, 0, 1, 90),
			angle: m.croixPattee
		},
		parement: {
			l: 72,
			motifs: [
				[m.clefs, 15, 11, 0.86],
				[m.epee, 51, 11, 1, 90],
				[losange, 33, 11, 0.4],
				[losange, 69, 11, 0.4]
			]
		},
		filet: [m.clefs, losange],
		frise: [m.clef, losange],
		fond: [m.clef, m.croixPattee],
		lettre: 'a'
	},
	/* « Une grande foule que nul ne pouvait compter » : les saints en rangs serrés, les palmes et les couronnes. */
	toussaint: {
		modele: 'les rangs de saints nimbés de la prédelle de Fiesole, Fra Angelico, v. 1423-1424',
		jour: {
			fond: '#fbf8ec',
			teinte: '#4d5a16',
			surface: '#ecebcf',
			parement: '#525f1d',
			ecoincon: '#414c14',
			a: '#f0d07c',
			b: '#fdf3dc',
			c: '#eea58f'
		},
		nuit: {
			fond: '#14190a',
			accent: '#ead184',
			surface: '#262d14',
			parement: '#4c5a1e',
			ecoincon: '#384314',
			a: '#f0d385',
			b: '#fdf3dc',
			c: '#f0ad98'
		},
		cadre: {
			bande: voussure([m.saint, teinter(m.saint, { c: 'b' })]),
			ecoincon: palmes,
			semis: poser(m.feuille, -4, 3, 1),
			clef: m.couronne,
			pied: poser(palmes, 0, 0, 0.94),
			angle: m.quatrefeuille
		},
		parement: {
			l: 66,
			motifs: [
				[palmes, 16, 11, 0.92],
				[m.saint, 38.5, 11, 0.84],
				[teinter(m.saint, { c: 'b' }), 49, 11, 0.84],
				[m.saint, 59.5, 11, 0.84]
			]
		},
		filet: [palmes, perle],
		frise: [m.saint, poser(m.feuille, -4, 3, 1)],
		fond: [palmes, m.feuille],
		lettre: 'a'
	},
	/* Le huitième jour : l'octogone des fonts, les premières gouttes du Sang, les étoiles de Noël qui restent. */
	circoncision: {
		modele: 'l’octogone des fonts, baptistère du Latran, Ve siècle : le huitième jour',
		jour: {
			fond: '#faf5ef',
			teinte: '#8c1f33',
			surface: '#f1e4c8',
			parement: '#efe0c2',
			ecoincon: '#f7ecd6',
			a: '#8c1f33',
			b: '#1f2b6f',
			c: '#b3283f'
		},
		nuit: {
			fond: '#17102a',
			accent: '#f0c890',
			surface: '#291c40',
			parement: '#3c1a36',
			ecoincon: '#2c1330',
			a: '#f0c890',
			b: '#c3cbf2',
			c: '#ef7f8d'
		},
		cadre: {
			bande: suite(
				[
					[m.octogone + poser(teinter(m.goutte, { a: 'c' }), 0, 0, 0.46), 0.9],
					[teinter(etoileDeNoel, { a: 'b' }), 0.62]
				],
				0.98
			),
			ecoincon:
				poser(m.octogone, 0, 0, 1.04) +
				enCouronne(teinter(m.goutte, { a: 'c' }), 8, 4.6, 0.2) +
				poser(teinter(etoileDeNoel, { a: 'b' }), 0, 0, 0.2),
			semis: teinter(etoileDeNoel, { a: 'b' }),
			clef: teinter(m.goutte, { a: 'c' }),
			pied: poser(m.octogone, 0, 0, 0.98) + poser(m.croixPattee, 0, 0, 0.4),
			angle: teinter(etoileDeNoel, { a: 'b' })
		},
		parement: {
			l: 54,
			motifs: [
				[m.octogone + poser(teinter(m.goutte, { a: 'c' }), 0, 0, 0.5), 14, 11, 0.86],
				[teinter(etoileDeNoel, { a: 'b' }), 41, 11, 0.7]
			]
		},
		filet: [m.octogone + poser(teinter(m.goutte, { a: 'c' }), 0, 0, 0.5), etoileDeNoel],
		frise: [teinter(m.goutte, { a: 'c' }), etoileDeNoel],
		fond: [m.octogone, etoileDeNoel],
		lettre: 'a'
	},
	/* Le Nom au-dessus de tout nom : la tablette de saint Bernardin, « IHS » dans le soleil ; les trois clous. */
	nomdejesus: {
		modele: 'la tablette du saint Nom de saint Bernardin de Sienne, v. 1424',
		jour: {
			fond: '#fffaf0',
			teinte: '#1c3d86',
			surface: '#f8e9c6',
			parement: '#e2ab45',
			ecoincon: '#ecc06a',
			a: '#17306e',
			b: '#17306e',
			c: '#9c1a2a'
		},
		nuit: {
			fond: '#0e1a33',
			accent: '#f5c65c',
			surface: '#1b2a4a',
			parement: '#b98a33',
			ecoincon: '#9d7226',
			a: '#0c1b42',
			b: '#0c1b42',
			c: '#5f0a18'
		},
		cadre: {
			bande: rais(m.croixPattee, 0.3, 11),
			ecoincon: tablette,
			ecoinconDroit: tablette,
			semis: m.croisette,
			clef: m.ihs(),
			pied: teinter(m.clous, { a: 'c' }),
			angle: m.soleil(8, 3) + '<circle r="2.200" fill="%a"/>'
		},
		parement: {
			l: 62,
			motifs: [
				[m.soleil(20, 8.4, 11.6) + poser(m.ihs(), 0, 0.2, 0.86), 15, 11, 0.86],
				[teinter(m.clous, { a: 'c' }), 46, 11, 0.72],
				[m.croisette, 30.5, 11, 0.5],
				[m.croisette, 61.5, 11, 0.5]
			]
		},
		filet: [m.soleil(24, 7.4, 10.8) + poser(m.ihs('%a'), 0, 0.2, 0.72), m.croisette],
		frise: [m.croixPattee, m.losange],
		fond: [m.soleil(12, 4) + '<circle r="2.600" fill="%a"/>', m.croisette],
		lettre: 'b'
	},
	/* Lumen ad revelationem : les cierges de la Chandeleur, les deux tourterelles de l'offrande. */
	purification: {
		modele: 'le cierge et les tourterelles de la Purification, Très Riches Heures du duc de Berry, v. 1411-1416',
		jour: {
			fond: '#f8f7f3',
			teinte: '#46597a',
			surface: '#e8e8e4',
			parement: '#35475f',
			ecoincon: '#293850',
			a: '#f4cf7c',
			b: '#fbf5e6',
			c: '#f0a35a'
		},
		nuit: {
			fond: '#131b26',
			accent: '#f6d58d',
			surface: '#222d3d',
			parement: '#3a4d68',
			ecoincon: '#2a3a52',
			a: '#f6d58d',
			b: '#fbf5e6',
			c: '#f2ad68'
		},
		cadre: {
			bande: montantEtCintre(
				grandCierge,
				suite(
					[
						[m.flamme, 0.8],
						[perle, 0.42]
					],
					0.66
				),
				m.flamme
			),
			ecoincon: m.soleil(20, 7.6, 10.8) + poser(m.cierge, 0, 1.4, 0.66),
			semis: m.flamme,
			clef: m.flamme,
			pied: tourterelles,
			angle: m.quatrefeuille
		},
		parement: {
			l: 76,
			motifs: [
				[m.cierge, 10, 12, 0.84],
				[m.tourterelle, 29, 11, 0.76],
				[poser(m.tourterelle, 0, 0, 1, 0, true), 67, 11, 0.76],
				[m.quatrefeuille, 48, 11, 0.42]
			]
		},
		filet: [poser(m.cierge, 0, 1, 0.94), m.tourterelle],
		frise: [m.flamme, perle],
		fond: [m.cierge, perle],
		lettre: 'a'
	},
	/* « Son visage resplendit comme le soleil, ses vêtements devinrent blancs comme la lumière » : la mandorle et ses rais. */
	transfiguration: {
		modele: 'la mandorle à rais de la Transfiguration, mosaïque de Sainte-Catherine du Sinaï, VIe siècle',
		jour: {
			fond: '#fffefa',
			teinte: '#76540e',
			surface: '#f5efdc',
			parement: '#fbf1d0',
			ecoincon: '#fff9e6',
			a: '#865f11',
			b: '#5b7fa6',
			c: '#865f11'
		},
		nuit: {
			fond: '#171a2e',
			accent: '#f7e7b8',
			surface: '#262a44',
			parement: '#dccb98',
			ecoincon: '#e6d9b0',
			a: '#6d4a07',
			b: '#3d5c80',
			c: '#6d4a07'
		},
		cadre: {
			bande: rais(m.etoile8, 0.22, 15),
			ecoincon: poser(m.mandorle, 0, 0, 0.88),
			semis: m.losange,
			clef: poser(m.mandorle, 0, 0, 0.86),
			pied: poser(m.mont, 0, 1.6, 0.8) + poser(m.etoile8, 0, -7.4, 0.3),
			angle: m.etoile8
		},
		parement: {
			l: 64,
			motifs: [
				[m.mandorle, 16, 11, 0.86],
				...[38, 43, 48, 53, 58].map((x, i): Place => [
					i === 2 ? m.etoile8 : '<path d="M0-9V9" stroke="%a" stroke-width="1.400" stroke-linecap="round"/>',
					x,
					11,
					i === 2 ? 0.44 : i % 2 ? 0.5 : 0.8
				])
			]
		},
		filet: [m.mandorle, m.losange],
		frise: [m.etoile8, '<path d="M0-9V9" stroke="%a" stroke-width="2" stroke-linecap="round"/>'],
		fond: [m.mandorle, m.losange],
		lettre: 'a'
	},
	/* Virga Jesse floruit : la tige de Jessé, la rose qu'elle porte ; l'aurore. */
	nativite: {
		modele: 'l’arbre de Jessé, vitrail de Chartres, v. 1150',
		jour: {
			fond: '#fdf7f5',
			teinte: '#a03a5e',
			surface: '#f7e3e1',
			parement: '#f5d6d9',
			ecoincon: '#fbe7e6',
			a: '#55702c',
			b: '#a5345a',
			c: '#b8862b'
		},
		nuit: {
			fond: '#230d17',
			accent: '#f6bccb',
			surface: '#3b1a29',
			parement: '#5a2138',
			ecoincon: '#44162a',
			a: '#bccd8e',
			b: '#f4b8c6',
			c: '#ecd08a'
		},
		cadre: {
			bande: rinceau(
				[
					[rose, 0.7],
					[teinter(lis, { a: 'c' }), 0.6]
				],
				1.08,
				{ feuille: m.feuille }
			),
			ecoincon:
				poser(rose, 0.8, 0.8, 0.74) +
				[-80, -45, -10, 100, 135, 170]
					.map((r) => poser(m.feuille, 0.8 + 7 * Math.cos((r * Math.PI) / 180), 0.8 + 7 * Math.sin((r * Math.PI) / 180), 0.5, r + 35))
					.join(''),
			semis: poser(m.feuille, -4, 3, 1),
			clef: m.marie,
			pied: tigeDeJesse,
			angle: rose
		},
		parement: {
			l: 62,
			motifs: [
				[rose, 15, 11, 0.8],
				[m.feuille, 27, 14, 0.7],
				[m.feuille, 3, 14, 0.7, -110],
				[teinter(lis, { a: 'c' }), 46, 11, 0.72]
			]
		},
		filet: [rose, m.feuille],
		frise: [rose, m.feuille],
		fond: [rose, lis],
		lettre: 'b'
	},
	/* Les dizaines et leurs roses, blanches, rouges et d'or : joie, douleur, gloire. */
	rosaire: {
		modele: 'les couronnes de roses de la Fête du Rosaire, Albert Dürer, 1506',
		jour: {
			fond: '#fbf6ef',
			teinte: '#17573f',
			surface: '#e8ecdc',
			parement: '#154a3c',
			ecoincon: '#0f3b2f',
			a: '#edcb79',
			b: '#fbf4e4',
			c: '#e0697f'
		},
		nuit: {
			fond: '#081f18',
			accent: '#f2b9c2',
			surface: '#12352b',
			parement: '#17513f',
			ecoincon: '#0f3d30',
			a: '#edcf86',
			b: '#fbf4e4',
			c: '#ec7e92'
		},
		cadre: {
			bande: chapelet(petiteRose('c')),
			ecoincon:
				poser(rose, -3.6, 3.4, 0.5) +
				poser(petiteRose('c'), 3.6, -3.6, 0.5) +
				poser(petiteRose('a'), -4, -4, 0.46) +
				poser(m.feuille, 2.2, 5.6, 0.7) +
				poser(m.feuille, 3.4, 5, 0.62, 95),
			semis: perle,
			clef: petiteRose('c'),
			pied: poser(m.croixLatine, 0, 0, 0.88),
			angle: rose
		},
		parement: {
			l: 90,
			motifs: [
				[petiteRose('c'), 12, 11, 0.82],
				...[28.5, 34.5, 40.5, 73.5, 79.5, 85.5].map((x): Place => [teinter(perle, { a: 'b' }), x, 11, 0.62]),
				[rose, 57, 11, 0.72]
			]
		},
		filet: [petiteRose('c'), perle],
		frise: [petiteRose('c'), perle],
		fond: [rose, perle],
		lettre: 'a'
	}
};
