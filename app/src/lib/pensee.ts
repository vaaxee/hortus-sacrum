/**
 * La pensée du jour (Lecture) : un élément d'une seule série de la roue, accordée au temps. Décision de l'utilisateur du
 * 1er janvier 2027, calendrier dans docs/conception/PENSEE_DU_JOUR_2027-01-01.md. Elle ne lit ni ne change les réglages des
 * roues : une série éteinte dans la roue peut être la pensée du jour.
 */
import type { JourDeLAnnee } from './calendrier.ts';
import { debutAnnee } from './roues-calcul.ts';

/** Les séries employées (identifiants de data/roues.json) : leur nombre, et leur nom après « 3e ». */
export const SERIES = {
	'fins-dernieres': { nombre: 4, nom: 'des quatre fins dernières', feminin: true },
	beatitudes: { nombre: 8, nom: 'des huit béatitudes', feminin: true },
	'vertus-cardinales': { nombre: 4, nom: 'des quatre vertus cardinales', feminin: true },
	'oeuvres-satisfaction': { nombre: 3, nom: 'des trois œuvres de satisfaction', feminin: true },
	'vices-capitaux': { nombre: 7, nom: 'des sept péchés capitaux', feminin: false },
	commandements: { nombre: 10, nom: 'des dix commandements de Dieu', feminin: false },
	'misericorde-corporelle': { nombre: 7, nom: 'des sept œuvres de miséricorde corporelle', feminin: true },
	'misericorde-spirituelle': { nombre: 7, nom: 'des sept œuvres de miséricorde spirituelle', feminin: true },
	'psaumes-penitence': { nombre: 7, nom: 'des sept psaumes de la pénitence', feminin: false },
	sacrements: { nombre: 7, nom: 'des sept sacrements', feminin: false },
	apotres: { nombre: 12, nom: 'des douze apôtres', feminin: false },
	'fruits-saint-esprit': { nombre: 12, nom: 'des douze fruits du Saint-Esprit', feminin: false }
} as const;
export type Serie = keyof typeof SERIES;

export interface Pensee {
	serie: Serie;
	/** Rang de l'élément dans sa série, à partir de 0. */
	rang: number;
}

/** Hors des temps qui ont leurs séries : tout, à la suite. */
const LIBRE: Serie[] = [
	'commandements',
	'sacrements',
	'beatitudes',
	'vertus-cardinales',
	'misericorde-corporelle',
	'misericorde-spirituelle',
	'apotres'
];
/**
 * Les périodes de l'année liturgique : chacune commence à un jour fixe ou au jour du temporal donné, et ses séries se
 * suivent, un élément par jour ; finies avant elle, elles recommencent.
 */
const PERIODES: { debut: { jour: string } | { tempora: string }; series: Serie[] }[] = [
	{ debut: { tempora: 'Adv1-0' }, series: ['fins-dernieres'] },
	{ debut: { jour: '12-25' }, series: ['beatitudes', 'vertus-cardinales'] },
	{ debut: { jour: '01-06' }, series: LIBRE },
	// mercredi des Cendres
	{
		debut: { tempora: 'Quadp3-3' },
		series: ['oeuvres-satisfaction', 'vices-capitaux', 'commandements', 'misericorde-corporelle', 'misericorde-spirituelle']
	},
	// dimanche de la Passion
	{ debut: { tempora: 'Quad5-0' }, series: ['psaumes-penitence'] },
	{ debut: { tempora: 'Pasc0-0' }, series: ['sacrements', 'apotres', 'beatitudes'] },
	// douze jours, du mardi avant la Pentecôte au samedi de son octave : un fruit chaque jour
	{ debut: { tempora: 'Pasc6-2' }, series: ['fruits-saint-esprit'] },
	// la très sainte Trinité
	{ debut: { tempora: 'Pent01-0' }, series: LIBRE }
];

type JourDuTemporal = Pick<JourDeLAnnee, 'date' | 'tempora'>;

/** La pensée d'une date, dans son année liturgique ; rien hors de l'année donnée. */
export function penseeDu(annee: JourDuTemporal[], date: string): Pensee | undefined {
	const ici = annee.findIndex((j) => j.date === date);
	if (ici < 0) return;
	let periode: { depuis: number; series: Serie[] } | undefined;
	for (const { debut, series } of PERIODES) {
		const depuis = annee.findIndex((j) => ('jour' in debut ? j.date.slice(5) === debut.jour : j.tempora === debut.tempora));
		if (depuis >= 0 && depuis <= ici) periode = { depuis, series };
	}
	if (!periode) return;
	const total = periode.series.reduce((n, s) => n + SERIES[s].nombre, 0);
	let rang = (ici - periode.depuis) % total;
	for (const serie of periode.series) {
		if (rang < SERIES[serie].nombre) return { serie, rang };
		rang -= SERIES[serie].nombre;
	}
}

/** L'année (de l'Avent) dont le calendrier donne la pensée d'une date. */
export const anneeDe = (date: string) => debutAnnee(date).getFullYear();

/** « 8e des huit béatitudes » */
export const place = ({ serie, rang }: Pensee) => `${rang ? `${rang + 1}e` : SERIES[serie].feminin ? '1re' : '1er'} ${SERIES[serie].nom}`;

/** Les premiers versets d'un passage, entiers, tant qu'ils tiennent en peu de lignes ; le reste se lit par le lien. */
export function debutDuPassage(versets: readonly (readonly [number, string])[], signes = 260): { texte: string; entier: boolean } {
	const gardes: string[] = [];
	let n = 0;
	for (const [, v] of versets) {
		if (gardes.length && n + v.length > signes) break;
		gardes.push(v);
		n += v.length + 1;
	}
	return { texte: gardes.join(' '), entier: gardes.length === versets.length };
}
