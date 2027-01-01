/**
 * Garde de cohérence (docs/audits/COHERENCE_DES_JOURS_2026-12-31.md) : une prière ne contredit pas son jour. Elle lit les
 * dimensions déjà classées (LOT_DIMENSIONS) et la journée calculée, sur toutes les années du calendrier ; elle ne choisit rien.
 * Une prière ajoutée qui échoue ici se déplace, se réserve à d'autres jours, ou s'inscrit dans ADMIS avec sa raison.
 */
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from '../calendrier.ts';
import { textesDuProgramme } from './inventaire.ts';
import { contexteDevotionnel, JOURS as JOURS_DE_LA_SEMAINE } from './contexte.ts';
import { journee } from './journee.ts';
import type { Journee } from './types.ts';
import { calendrierDe, CLASSEMENTS, corps, CYCLES, dimensions, planDe, PROGRAMME, TEXTES } from './donnees-de-test.ts';

const PENITENCE = ['Temps du Carême', 'Temps de la Passion'];
const OCTAVE_DE_NOEL = ['12-25', '12-26', '12-27', '12-28', '12-29', '12-30', '12-31', '01-01'];
/** Fête de première classe hors du Carême, ou jour de l'octave de Noël (celles de Pâques et de la Pentecôte sont de 1re classe). */
const enFete = (j: Jour) => (j.rang === '1re cl.' && !PENITENCE.includes(j.temps)) || OCTAVE_DE_NOEL.includes(j.date.slice(5));
const semaine = (j: Jour) => new Date(j.date + 'T12:00:00').getDay();

const DEUIL = ['defunts', 'mourants'];
/**
 * Ton grave : la Passion, les défunts, les mourants, la préparation à la mort. Un texte qui les nomme parmi beaucoup d'autres
 * (litanies des saints, devoirs envers la famille ou la patrie, office de la sainte Vierge) n'est pas un texte de deuil.
 */
function grave(id: string): boolean {
	const { objet = [], personne = [] } = dimensions(id) ?? {};
	return (
		objet.includes('ames-du-purgatoire') ||
		(objet.includes('passion') && objet.length <= 3) ||
		(personne.some((p) => DEUIL.includes(p)) && personne.every((p) => p === 'soi-meme' || DEUIL.includes(p))) ||
		/\bmort\b|mourir|testament/iu.test(TEXTES.get(id)?.titre ?? '')
	);
}

const CHAQUE_JOUR = 'prière de chaque jour, que la fête ne suspend pas';
const SERIE = 'série comptée ou neuvaine : l’interrompre la romprait';
/** Textes graves admis un jour de fête : entrée (ou « entrée texte ») → raison. */
const ADMIS: Record<string, string> = {
	'prog:ames-du-soir': CHAQUE_JOUR,
	'prog:brigitte': CHAQUE_JOUR,
	'prog:salut-plaies': CHAQUE_JOUR,
	'prog:scapulaire-jahenny': CHAQUE_JOUR,
	'prog:don-du-jour': CHAQUE_JOUR,
	'prog:priere-du-soir': CHAQUE_JOUR,
	'prog:fin-dizaine-o-marie': CHAQUE_JOUR,
	'prog:chapelet gertrude:trois-ave-bonne-mort': CHAQUE_JOUR,
	'prog:priere-du-matin ench1952:repandez-vos-benedictions': CHAQUE_JOUR,
	'prog:priere-du-matin desgenettes:acte-d-offrande-pour-les-indulgences': CHAQUE_JOUR,
	'prog:priere-du-matin jardin:devoir-envers-l-eglise-et-ses-ministres': 'devoir de charité du dimanche',
	'prog:chapelet lefebvre1870:litanies-de-la-passion': 'fête du Précieux Sang : le Sang versé dans la Passion'
};

/** Raisons qui tiennent au jour ou à la série plutôt qu'à un texte. */
function raisonDuJour(j: Jour, origine: string): string | undefined {
	if (j.office === 'Toussaint' && ['prog:devotion-lundi', 'prog:devotion-samedi'].includes(origine)) return 'veille des défunts';
	if (/^Sacré-Cœur de Jésus$|^Le Très Précieux Sang/u.test(j.office) && /^prog:devotion-/u.test(origine))
		return 'fête du Cœur ouvert et du Sang versé';
	if (/^prog:devotion-(dimanche|mardi|mercredi|jeudi)$/u.test(origine))
		return 'prière de sainte Gertrude ou de la sainte Face : méditation du jour, sans ton de deuil';
	if (
		/^plan:|^prog:(neuvaine|triduum|mois|trentaine|octave|dix-dimanches|cinq-dimanches|sept-douleurs-septembre|consecrations)/u.test(
			origine
		)
	)
		return SERIE;
	return undefined;
}
/** Textes du programme dont le classement attend encore sa relecture (31 déc. 2026). Ce nombre ne peut que baisser. */
const NON_RELUS = 106;

const ANNEES = readdirSync('../data/calendar')
	.filter((f) => /^\d{4}-\d{4}\.json$/.test(f))
	.map((f) => f.replace('.json', ''));
const JOURS: { j: Jour; r: Journee }[] = ANNEES.flatMap((cle) => {
	const annee = calendrierDe(cle);
	const pratiques = planDe(annee);
	return annee
		.filter((j) => enFete(j) || j.temps === 'Temps pascal' || j.rang === '1re cl.')
		.map((j) => ({ j, r: journee(PROGRAMME, { jour: j, pratiques, corps }) }));
});
const dits = (r: Journee) =>
	r.lignes.flatMap((l) => l.sections.filter((s) => s.genre === 'texte').map((s) => ({ texte: s.texte!, origine: s.origine })));
/** Litanies du jour, à la fin du chapelet. */
function litanie(r: Journee): string {
	const l = r.lignes.find((x) => x.id === 'prog:chapelet')!;
	return l.sections.slice(l.sections.findIndex((s) => s.contenu === 'Litanies du jour') + 1).find((s) => s.genre === 'texte')!.texte!;
}

/** Fêtes de première classe : l'objet (dimensions.json) que portent les litanies du jour. */
const LITANIE_DE_LA_FETE: [RegExp, string][] = [
	[/^(Nativité de Notre-Seigneur|Épiphanie|Ascension|Dimanche de Pâques)/u, 'jesus-christ'],
	[/^Dimanche de la Pentecôte/u, 'saint-esprit'],
	[/Bienheureuse Vierge Marie$/u, 'sainte-vierge'],
	[/^(S\. Joseph|Patronage de S\. Joseph)/u, 'saint-joseph'],
	[/^Très Sainte Trinité/u, 'trinite'],
	[/^Fête-Dieu/u, 'eucharistie'],
	[/^(Sacré-Cœur|Notre-Seigneur Jésus-Christ Roi)/u, 'sacre-coeur'],
	[/^Le Très Précieux Sang/u, 'passion'],
	[/^Dédicace de S\. Michel/u, 'anges'],
	[/^(Nativité de Saint Jean|Les Ss\. Apôtres|Toussaint)/u, 'saints']
];
/** Jours de première classe sans litanies propres : Triduum, et jours dans les octaves de Pâques et de la Pentecôte. */
const SANS_LITANIE_PROPRE =
	/^(Jeudi|Vendredi|Samedi) saint$|^(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi) de(s Quatre-Temps de)? (Pâques|Pentecôte)$/u;

describe(`cohérence des prières et des jours (${ANNEES.length} années)`, () => {
	it('un jour de fête, aucun texte de Passion, de défunts ou de mort sans raison déclarée', () => {
		const fautes = new Set<string>();
		const admis = new Set<string>();
		for (const { j, r } of JOURS.filter((x) => enFete(x.j)))
			for (const { texte, origine } of dits(r)) {
				if (!grave(texte)) continue;
				const cle = [origine, `${origine} ${texte}`].find((k) => k in ADMIS);
				if (cle) admis.add(cle);
				else if (!raisonDuJour(j, origine)) fautes.add(`${j.date} ${j.office} : ${origine} → ${texte}`);
			}
		expect([...fautes]).toEqual([]);
		// une raison qui ne sert plus se retire
		expect(Object.keys(ADMIS).filter((k) => !admis.has(k))).toEqual([]);
	});

	it('chaque fête de première classe a ses litanies à la fin du chapelet', () => {
		const fautes = new Set<string>();
		for (const { j, r } of JOURS) {
			if (j.rang !== '1re cl.' || SANS_LITANIE_PROPRE.test(j.office)) continue;
			const objet = LITANIE_DE_LA_FETE.find(([re]) => re.test(j.office))?.[1];
			if (!objet) fautes.add(`${j.office} : litanies à choisir`);
			else if (!dimensions(litanie(r))?.objet?.includes(objet)) fautes.add(`${j.date} ${j.office} : ${litanie(r)} ne porte pas ${objet}`);
		}
		expect([...fautes]).toEqual([]);
	});

	it('sous la date, le thème du jour de la semaine se tait quand la fête l’emporte, et seulement alors', () => {
		const fautes: string[] = [];
		for (const j of ANNEES.flatMap((cle) => calendrierDe(cle))) {
			const c = contexteDevotionnel(j, CYCLES);
			const theme = c.sources.some((s) => JOURS_DE_LA_SEMAINE.includes(s.de));
			if (theme === enFete(j)) fautes.push(`${j.date} ${j.office} : ${c.objets.join(', ')}`);
			if (enFete(j) && c.objets.includes('passion')) fautes.push(`${j.date} ${j.office} : passion`);
			const objet = j.rang === '1re cl.' && LITANIE_DE_LA_FETE.find(([re]) => re.test(j.office))?.[1];
			const propre = { passion: 'precieux-sang', 'sacre-coeur': /Roi$/u.test(j.office) ? 'jesus-christ' : 'sacre-coeur' };
			if (objet && !c.objets.includes(propre[objet as keyof typeof propre] ?? objet)) fautes.push(`${j.date} ${j.office} : sans ${objet}`);
		}
		expect(fautes).toEqual([]);
	});

	it('le 2 novembre, quel que soit le jour, les litanies du chapelet sont pour les défunts', () => {
		const morts = ANNEES.flatMap((cle) => calendrierDe(cle)).filter((j) => j.office === 'Commémoraison de tous les fidèles défunts');
		expect(morts.length).toBe(ANNEES.length);
		for (const j of morts) expect(dimensions(litanie(journee(PROGRAMME, { jour: j, corps })))?.personne, j.date).toContain('defunts');
	});

	it('au temps pascal : ni litanies de la bonne mort, ni litanies de la Passion ou des Sept Douleurs', () => {
		const fautes: string[] = [];
		for (const { j, r } of JOURS.filter((x) => x.j.temps === 'Temps pascal')) {
			if (dits(r).some((x) => x.texte === 'beringer:pour-une-bonne-mort')) fautes.push(`${j.date} : bonne mort`);
			// le lundi reste aux âmes du purgatoire, le mardi à la sainte Face
			if (grave(litanie(r)) && ![1, 2].includes(semaine(j))) fautes.push(`${j.date} : ${litanie(r)}`);
		}
		expect(fautes).toEqual([]);
	});

	it('la prière du matin garde une seule supplique chaque jour', () => {
		const SUPPLIQUES = ['sylvain1873:litanies-de-l-humilite', 'beringer:pour-une-bonne-mort', 'olier1856:resurrection-au-reveil'];
		for (const { j, r } of JOURS)
			expect(
				dits(r).filter((x) => SUPPLIQUES.includes(x.texte)),
				j.date
			).toHaveLength(1);
	});

	it('un texte ajouté au programme est classé et relu (le nombre de textes non relus ne monte pas)', () => {
		const nonRelus = [...textesDuProgramme(PROGRAMME)].filter((id) => TEXTES.has(id) && !CLASSEMENTS[id]?.releve);
		expect(nonRelus.length, nonRelus.join('\n')).toBeLessThanOrEqual(NON_RELUS);
	});
});
