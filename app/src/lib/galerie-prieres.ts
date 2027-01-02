/**
 * Les prières en galerie (docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md) : trois prières pour ce moment, puis des portes par
 * besoin. Une porte est une recherche toute faite, par parties, par dimensions relues, par type ou par mots du titre : aucun
 * classement de plus. Une prière peut répondre à plusieurs portes, ou à aucune ; « Toutes les prières » les garde toutes.
 */
import { dimensionsEffectives } from './dimensions.ts';
import { typesDe } from './etiquettes.ts';
import { oeuvreDePriere, sujetsDeLaPriere, type DonneesIllustrations, type JourIllustre, type Oeuvre } from './illustrations.ts';
import { partieDe } from './parties.ts';
import { contexteDevotionnel, themeDeLaSemaine } from './programme/contexte.ts';
import type { JourDuProgramme } from './programme/quand.ts';
import type { ClassementTexte, Cycles } from './programme/types.ts';
import { normaliser } from './recherche.ts';
import type { Texte } from './types.ts';

export interface Porte {
	id: string;
	titre: string;
	/** Sujets de son œuvre (illustrations.json), toujours la même : la porte se reconnaît à son image. */
	sujets: string[];
	parties?: string[];
	/** Objets ou personnes : la dimension relue ne nomme que ceux-là. */
	objets?: string[];
	personnes?: string[];
	types?: string[];
	/** Suites de mots du titre, sans les parenthèses (auteur, ouvrage). */
	mots?: string[];
}

export const RAYONS: { titre: string; portes: Porte[] }[] = [
	{
		titre: 'Au fil des jours',
		portes: [
			{
				id: 'matin-et-soir',
				titre: 'Matin et soir',
				sujets: ['annonciation'],
				parties: ['Prières du matin et du soir', 'Offrande du matin'],
				mots: ['matin', 'soir', 'lever', 'reveil', 'coucher', 's habillant']
			},
			{
				id: 'communion-et-confession',
				titre: 'Communion et confession',
				sujets: ['eucharistie'],
				parties: ['Saint-Sacrement', 'Prie-Dieu de Mgr de Ségur (adoration du Saint Sacrement)'],
				objets: ['eucharistie'],
				mots: ['communion', 'messe', 'confession', 'contrition', 'saint sacrement', 'eucharistie']
			},
			{ id: 'chapelets', titre: 'Chapelets', sujets: ['rosaire'], types: ['chapelet'] },
			{ id: 'litanies', titre: 'Litanies', sujets: ['trinite'], types: ['litanie'] },
			{
				id: 'neuvaines',
				titre: 'Neuvaines',
				sujets: ['immaculee', 'assomption'],
				parties: ['Neuvaines', 'Dévotions à jours comptés'],
				types: ['neuvaine']
			}
		]
	},
	{
		titre: 'Vers qui se tourner',
		portes: [
			{
				id: 'notre-seigneur',
				titre: 'Notre-Seigneur',
				sujets: ['sauveur'],
				parties: [
					'Sacré-Cœur',
					'Apostolat de la prière',
					"Garde d'honneur du Sacré-Cœur",
					'Petit bréviaire du Sacré-Cœur',
					'Passion et réparation',
					'Sainte Face',
					'Précieux Sang'
				],
				objets: ['jesus-christ', 'sacre-coeur', 'passion', 'precieux-sang', 'sainte-face'],
				mots: ['sacre coeur', 'a jesus', 'notre seigneur', 'passion', 'sainte face', 'precieux sang']
			},
			{
				id: 'notre-dame',
				titre: 'Notre-Dame',
				sujets: ['vierge'],
				parties: [
					'Prières à la Sainte Vierge',
					'Très saint et immaculé Cœur de Marie',
					'N.-D. du Perpétuel Secours',
					'Consécration à Jésus par Marie',
					'Prières à la Vierge (Léon Gautier)',
					'Psautier de la sainte Vierge (saint Bonaventure)'
				],
				objets: ['sainte-vierge', 'coeur-immacule'],
				mots: ['sainte vierge', 'notre dame', 'a marie', 'coeur de marie', 'de la vierge']
			},
			{
				id: 'les-saints',
				titre: 'Saint Joseph et les saints',
				sujets: ['joseph'],
				parties: ['Saint Joseph', 'Saints', 'Anges'],
				objets: ['saint-joseph', 'saints', 'anges'],
				mots: ['saint joseph', 'saint michel', 'ange gardien', 'saints anges', 'a saint', 'a sainte', 'aux saints', 'litanies de saint']
			}
		]
	},
	{
		titre: 'Pour qui prier',
		portes: [
			{
				id: 'les-proches',
				titre: 'Vos proches et les malades',
				sujets: ['venez-a-moi', 'famille'],
				parties: ['Sainte Famille', 'Pour les vivants et les défunts'],
				personnes: ['famille', 'amis', 'pauvres-et-affliges', 'mourants'],
				mots: ['famille', 'une mere', 'parents', 'malade', 'malades', 'affliges', 'agonisants', 'mourants', 'ennemis', 'bienfaiteurs']
			},
			{
				id: 'les-defunts',
				titre: 'Les défunts',
				sujets: ['purgatoire'],
				parties: ['Pour les défunts'],
				objets: ['ames-du-purgatoire'],
				personnes: ['defunts'],
				mots: ['defunts', 'ames du purgatoire', 'de profundis', 'chapelet des morts']
			}
		]
	}
];
export const PORTES = RAYONS.flatMap((r) => r.portes);
export const porteDe = (id: string | null) => PORTES.find((p) => p.id === id);

export function repondALaPorte(t: Texte, p: Porte, livre?: ClassementTexte): boolean {
	if (p.parties?.includes(partieDe(t))) return true;
	if (p.mots) {
		const titre = ` ${normaliser(t.titre.replace(/\([^)]*\)/g, ' '))} `;
		if (p.mots.some((m) => titre.includes(` ${m} `))) return true;
	}
	const { valeurs, devinees } = dimensionsEffectives(t, livre);
	const seuls = (d: 'objet' | 'personne', voulus?: string[]) =>
		!!voulus && !devinees.has(d) && !!valeurs[d]?.length && valeurs[d].every((v) => voulus.includes(v));
	if (seuls('objet', p.objets) || seuls('personne', p.personnes)) return true;
	return !!p.types && typesDe(t, devinees.has('forme') ? undefined : valeurs.forme).some((x) => p.types!.includes(x));
}

// ------------------------------------------------------------------ pour ce moment

/**
 * Prières offertes selon l'heure, l'objet du jour ou du mois, le temps liturgique (cycles.json). Aucune n'est au programme : la
 * page Aujourd'hui a les siennes. Toutes courtes, prises dans la bibliothèque.
 */
const SELON_L_HEURE = {
	matin: ['olier1856:offrande-du-matin', 'olier1856:priere-du-matin-trinite-2', 'desgenettes:consecration-oeuvres-de-la-journee'],
	'après-midi': [
		'precieuxsang1890:prieres-pour-le-travail',
		'thesaurisons:sainte-trinite-habitant-en-mon-ame',
		'precieuxsang1890:communion-spirituelle-sitio'
	],
	soir: ['ench1952:venez-esprit-saint-sanctificateur', 'olier1856:autre-priere-du-soir', 'liguori1841:actes-du-soir']
};
const SELON_L_OBJET: Record<string, string[]> = {
	trinite: ['thesaurisons:bienheureuse-trinite-je-crois-en-vous', 'precieuxsang1890:invocations-perfections-divines'],
	'jesus-christ': [
		'precieuxsang1890:hommage-nom-de-jesus',
		'jardin:priere-pour-demander-la-sagesse',
		'janvier:couronne-saint-nom-de-jesus'
	],
	passion: ['precieuxsang1890:plaie-de-l-epaule', 'precieuxsang1890:hommage-a-la-croix', 'bonamors1896:colloque-saint-pie-v'],
	'precieux-sang': ['precieuxsang1890:priere-sainte-catherine-precieux-sang', 'precieuxsang1890:priere-purifier-ame'],
	eucharistie: ['lefebvre1870:hymne-adoro-te', 'ndchemin1920:priere-pour-la-communion-quotidienne'],
	'sacre-coeur': ['breviaire-sc:souvenez-vous', 'garde1886:acte-d-oblation', 'precieuxsang1890:consecration-au-sacre-coeur'],
	'sainte-vierge': [
		'weber:priere-saint-louis-de-gonzague',
		'weber:priere-du-p-zucchi',
		'weber:priere-saint-ephrem',
		'weber:priere-sainte-jeanne-de-chantal',
		'weber:priere-notre-dame-du-bon-conseil'
	],
	'coeur-immacule': ['desgenettes:litanies-saint-coeur-de-marie', 'desgenettes:consecration-oeuvres-de-la-journee'],
	'saint-joseph': ['confreriejoseph:consecration-a-saint-joseph', 'confreriejoseph:priere-des-associes', 'lefebvre1870:ave-joseph'],
	'saint-esprit': ['ench1952:venez-esprit-saint-sanctificateur'],
	anges: ['gertrude:a-l-ange-gardien', 'gertrude:a-saint-michel'],
	saints: ['gertrude:saint-du-jour', 'beringer:priere-au-saint-patron'],
	'ames-du-purgatoire': ['purgatorian1868:invocation-trinite-ames-purgatoire', 'weber:languentibus']
};
const SELON_LA_FIN: Record<string, string[]> = {
	reparation: ['garde1886:adoration-reparatrice', 'garde1886:amende-honorable', 'janvier:reparation-outrages-sainte-face'],
	'action-de-graces': ['thesaurisons:action-de-graces', 'precieuxsang1890:actions-de-graces-pere-eternel']
};

export interface Proposee {
	id: string;
	/** Ce qui la fait venir, écrit sous elle. */
	pourquoi: string;
	objets: string[];
}

const heureDe = (h: number): keyof typeof SELON_L_HEURE => (h >= 4 && h < 12 ? 'matin' : h >= 12 && h < 18 ? 'après-midi' : 'soir');

/**
 * Trois prières au plus : l'heure ; la fête, sinon l'objet du jour de la semaine ; le temps liturgique qui a une fin à lui,
 * sinon l'objet du mois. Règle fixe : même jour et même heure, mêmes prières ; d'un jour à l'autre, la suivante de la liste.
 */
export function pourCeMoment(j: JourDuProgramme, heure: number, cycles: Cycles | null): Proposee[] {
	const n = Math.round(Date.parse(j.date + 'T12:00:00Z') / 864e5);
	const prises: Proposee[] = [];
	const offrir = (ids: string[] | undefined, pourquoi: string, objets: string[] = []) => {
		const reste = (ids ?? []).filter((id) => !prises.some((p) => p.id === id));
		if (reste.length) prises.push({ id: reste[n % reste.length], pourquoi, objets });
	};
	const moment = heureDe(heure);
	offrir(SELON_L_HEURE[moment], moment === 'après-midi' ? 'pour cet après-midi' : `pour ce ${moment}`);
	if (!cycles) return prises;
	const semaine = themeDeLaSemaine(j, cycles);
	const fete = contexteDevotionnel(j, cycles).sources.find((s) => s.dimension === 'objet' && s.de === j.office);
	const duJour = fete?.valeur ?? semaine?.objets?.[0];
	if (duJour) offrir(SELON_L_OBJET[duJour], fete ? 'pour la fête' : (semaine?.note ?? ''), [duJour]);
	const temps = j.temps ? cycles.temps[j.temps] : undefined;
	const mois = cycles.mois[String(Number(j.date.slice(5, 7)))];
	if (temps?.fins?.length) offrir(SELON_LA_FIN[temps.fins[0]], temps.note ?? '');
	else if (mois?.objets?.length) offrir(SELON_L_OBJET[mois.objets[0]], mois.note ?? '', [mois.objets[0]]);
	return prises;
}

// ------------------------------------------------------------------ les œuvres

/** L'œuvre de chaque porte : un tableau (une icône en grecque), toujours le même, jamais deux fois. */
export function oeuvresDesPortes(d: DonneesIllustrations): Map<string, Oeuvre | null> {
	const grecque = d.dAbord === 'grecque';
	const prises = new Set<Oeuvre>();
	return new Map(
		PORTES.map((p) => {
			const possibles = p.sujets.flatMap((s) => d.oeuvres.filter((o) => o.sujets.includes(s) && !prises.has(o) && !o.niche));
			const o = (grecque && possibles.find((x) => x.or)) || possibles.find((x) => x.classique) || null;
			if (o) prises.add(o);
			return [p.id, o];
		})
	);
}

/** Quand ni la prière ni le jour n'ont plus de tableau libre. */
const DE_TOUT_TEMPS = ['trinite', 'vierge', 'sauveur', 'nativite', 'resurrection'];

/** Celle de chaque prière montrée, d'après ses sujets comme sur sa fiche, sans reprendre une œuvre déjà sur la page. */
export function oeuvresDesPrieres(
	d: DonneesIllustrations,
	j: JourIllustre,
	prieres: { t: Texte; objets: string[] }[],
	deja: Iterable<Oeuvre | null>
): Map<string, Oeuvre | null> {
	const prises = new Set(deja);
	const grecque = d.dAbord === 'grecque';
	return new Map(
		prieres.map(({ t, objets }) => {
			const reste = { ...d, oeuvres: d.oeuvres.filter((o) => !prises.has(o) && !o.niche && (grecque ? o.or || o.classique : o.classique)) };
			const de = (sujets: string[]) => oeuvreDePriere(reste, sujets, t.id, j);
			const o = de(sujetsDeLaPriere(d, t, objets).sujets) ?? de(DE_TOUT_TEMPS);
			if (o) prises.add(o);
			return [t.id, o];
		})
	);
}
