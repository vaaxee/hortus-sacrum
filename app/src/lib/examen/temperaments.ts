/**
 * Examens proposés en tête du choix selon le tempérament (décision du 11 déc. 2026, § 9.4 de
 * docs/conception/EXAMEN_PARTICULIER_2026-12-11.md ; table « défaut → examens » de
 * docs/audits/TRONSON_INVENTAIRE_2026-12-11.md, validée par l'utilisateur).
 *
 * Les pentes et leurs tempéraments sont ceux de Temperamentum (`temperamentum/src/data/defauts.ts`, d'après Hock,
 * ch. II à V). Une pente est une inclination à surveiller, jamais une faute : rien n'est déduit du tempérament, et le
 * choix de l'examen reste libre. Seuls figurent les examens transcrits (data/examens/tronson.json). La précipitation et la
 * recherche du plaisir viennent en dernier, pour que la pente principale de chaque tempérament reste proposée d'abord ;
 * l'intempérance et la médisance, qu'aucun tempérament ne signale chez Hock, ne proposent rien (CLXVIII, CXVIII et
 * le supplément XXXVI restent au libre choix).
 */
import type { NoteJour } from '../types.ts';

export type Temperament = 'C' | 'S' | 'M' | 'P';

/** Vocabulaire du projet : « bilieux » (colérique), « flegmatique » (lymphatique). */
export const NOMS: Record<Temperament, string> = { C: 'Bilieux', S: 'Sanguin', M: 'Mélancolique', P: 'Flegmatique' };

export interface Pente {
	id: string;
	nom: string;
	temperaments: Temperament[];
	/** Examens de Tronson qui y répondent, dans l'ordre où les proposer. */
	examens: string[];
}

export const PENTES: Pente[] = [
	{
		id: 'orgueil',
		nom: 'Orgueil',
		temperaments: ['C'],
		examens: [
			'tronson:orgueil-en-general',
			'tronson:orgueil-sentiments-du-chretien',
			'tronson:humilite-en-general',
			'tronson:humilite-estime-amour'
		]
	},
	{
		id: 'colere',
		nom: 'Colère',
		temperaments: ['C'],
		examens: ['tronson:patience-douceur', 'tronson:patience-en-general', 'tronson:patience-en-particulier']
	},
	{
		id: 'obstination',
		nom: 'Obstination et jugement propre',
		temperaments: ['C'],
		examens: ['tronson:mortification-propre-jugement', 'tronson:mortification-propre-volonte']
	},
	{
		id: 'mepris',
		nom: 'Impatience et mépris envers les autres',
		temperaments: ['C'],
		examens: ['tronson:charite-supporter-defauts', 'tronson:charite-defauts']
	},
	{
		id: 'durete',
		nom: 'Dureté de cœur',
		temperaments: ['C'],
		examens: ['tronson:charite-amour-tendre', 'tronson:charite-supporter-defauts']
	},
	{ id: 'vanite', nom: 'Vanité', temperaments: ['S'], examens: ['tronson:orgueil-vanite-1', 'tronson:orgueil-vanite-2'] },
	{
		id: 'inconstance',
		nom: 'Inconstance',
		temperaments: ['S'],
		examens: ['tronson:paresse-emploi-du-temps', 'tronson:mortification-imagination']
	},
	{
		id: 'dissipation',
		nom: 'Dissipation et curiosité',
		temperaments: ['S'],
		examens: ['tronson:paresse-emploi-du-temps', 'tronson:mortification-imagination']
	},
	{
		id: 'jugement-hatif',
		nom: 'Jugements hâtifs',
		temperaments: ['S', 'M'],
		examens: ['tronson:charite-defauts', 'tronson:mortification-propre-jugement']
	},
	{
		id: 'susceptibilite',
		nom: 'Susceptibilité',
		temperaments: ['M'],
		examens: [
			'tronson:humilite-aimer-son-abjection',
			'tronson:humilite-se-traiter-avec-mepris',
			'tronson:humilite-abjection-connue',
			'tronson:humilite-se-plaire-au-mepris',
			'tronson:mortification-amour-propre-1',
			'tronson:mortification-amour-propre-2'
		]
	},
	{
		id: 'ressentiment',
		nom: 'Ressentiment',
		temperaments: ['M', 'C'],
		examens: ['tronson:charite-amour-ennemis', 'tronson:charite-supporter-defauts', 'tronson:patience-douceur']
	},
	{
		id: 'critique',
		nom: 'Esprit critique',
		temperaments: ['M'],
		examens: ['tronson:charite-defauts', 'tronson:mortification-propre-jugement']
	},
	{
		id: 'tristesse',
		nom: 'Tristesse et découragement',
		temperaments: ['M'],
		examens: ['tronson:paix-interieure', 'tronson:paix-confiance-en-dieu']
	},
	{
		id: 'irresolution',
		nom: 'Irrésolution et pusillanimité',
		temperaments: ['M'],
		examens: ['tronson:paix-confiance-en-dieu', 'tronson:sagesse-prudence']
	},
	{ id: 'scrupule', nom: 'Scrupule', temperaments: ['M'], examens: ['tronson:paix-confiance-en-dieu', 'tronson:paix-interieure'] },
	{ id: 'paresse', nom: 'Paresse', temperaments: ['P'], examens: ['tronson:paresse-oisivete', 'tronson:paresse-emploi-du-temps'] },
	{ id: 'tiedeur', nom: 'Tiédeur', temperaments: ['P'], examens: ['tronson:paresse-tiedeur'] },
	{
		id: 'indifference',
		nom: 'Indifférence',
		temperaments: ['P'],
		examens: ['tronson:dieu-charite', 'tronson:dieu-complaisance', 'tronson:dieu-bienveillance']
	},
	{
		id: 'negligence',
		nom: 'Faiblesse devant l’occasion',
		temperaments: ['P', 'S'],
		examens: ['tronson:paresse-emploi-du-temps', 'tronson:paresse-tiedeur']
	},
	{ id: 'precipitation', nom: 'Précipitation', temperaments: ['C', 'S'], examens: ['tronson:sagesse-prudence'] },
	{
		id: 'sensualite',
		nom: 'Recherche du plaisir',
		temperaments: ['S', 'P'],
		examens: [
			'tronson:mortification-vue',
			'tronson:mortification-ouie',
			'tronson:mortification-odorat',
			'tronson:mortification-gout',
			'tronson:mortification-toucher'
		]
	}
];

export interface Suggestion {
	examenId: string;
	/** Pentes qui le proposent (noms), dans l'ordre. */
	pentes: string[];
}

/** Examens proposés : ceux des pentes de la dominante, puis de la composante ; sans doublon. */
export function suggestions(dominante: Temperament | undefined, composante?: Temperament): Suggestion[] {
	const out = new Map<string, string[]>();
	for (const t of [dominante, composante]) {
		if (!t) continue;
		for (const p of PENTES.filter((x) => x.temperaments.includes(t)))
			for (const id of p.examens) {
				const deja = out.get(id) ?? [];
				if (!deja.includes(p.nom)) out.set(id, [...deja, p.nom]);
			}
	}
	return [...out].map(([examenId, pentes]) => ({ examenId, pentes }));
}

// ------------------------------------------------------------------ stockage (note synchronisée à clé fixe)
export const NOTE_TEMPERAMENT = 'profil:temperament';

export interface ChoixTemperament {
	dominante?: Temperament;
	composante?: Temperament;
}

const valide = (x: unknown): x is Temperament => x === 'C' || x === 'S' || x === 'M' || x === 'P';

export function lireTemperament(n: Pick<NoteJour, 'corps'> | undefined): ChoixTemperament {
	if (!n?.corps) return {};
	try {
		const o = JSON.parse(n.corps) as Record<string, unknown>;
		const dominante = valide(o.dominante) ? o.dominante : undefined;
		const composante = valide(o.composante) && o.composante !== dominante ? o.composante : undefined;
		return { ...(dominante && { dominante }), ...(dominante && composante && { composante }) };
	} catch {
		return {};
	}
}

export const ecrireTemperament = (c: ChoixTemperament) => JSON.stringify(lireTemperament({ corps: JSON.stringify(c) }));
