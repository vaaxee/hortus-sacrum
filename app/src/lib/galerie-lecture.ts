/**
 * Les œuvres de la page Lecture, une par arche : chacune d'après ce qu'elle ouvre (illustrations.json), jamais deux fois la
 * même sur la page, ni celle d'Aujourd'hui.
 */
import type { Ref } from './ecriture.ts';
import {
	gravureDuJour,
	illustrationDuJour,
	illustrationDuSaint,
	oeuvreDeLHeure,
	oeuvreDeLecture,
	sujetsDeLaSomme,
	sujetsDuPassage,
	sujetsDuRecueil,
	type DonneesIllustrations,
	type JourIllustre,
	type Oeuvre
} from './illustrations.ts';

export interface SujetsDeLecture {
	evangile?: Ref;
	question?: number;
	/** Partie de la Somme, absente pour la première. */
	partie?: string;
	meditation?: { recueil: string; cle: string | null };
	/** Autres lectures spirituelles du programme. */
	autres: string[];
	livres: string[];
}

/**
 * Ce que chaque livre montre, sans jamais faire passer un saint pour l'auteur : l'Imitation, Notre-Seigneur portant sa croix ;
 * l'Introduction à la vie dévote, la Visitation, dont saint François de Sales fonda l'ordre (en attendant son portrait) ;
 * le Combat spirituel, saint Michel terrassant le démon, sinon Notre-Seigneur au jardin des Oliviers.
 */
const SUJETS_DES_LIVRES: Record<string, string[]> = {
	imitation: ['portement'],
	'introduction-vie-devote': ['saint-francois-de-sales', 'visitation'],
	'combat-spirituel': ['saint-michel']
};
/** Consigne du 2 janv. 2027 : pour ce livre, une peinture modelée dans toutes les directions, jamais une image plate. */
const PEINTURE_SEULE = new Set(['combat-spirituel']);

export function galerieDeLecture(d: DonneesIllustrations, j: JourIllustre, s: SujetsDeLecture): Record<string, Oeuvre | null> {
	const duJour = illustrationDuJour(d, j);
	const prises = new Set<Oeuvre>(duJour ? [duJour] : []);
	const choisies: Record<string, Oeuvre | null> = {};
	const poser = (id: string, choix: (reste: DonneesIllustrations) => Oeuvre | null) => {
		const reste = { ...d, oeuvres: d.oeuvres.filter((o) => !prises.has(o)) };
		// plus rien de neuf sur ce sujet : mieux vaut la même œuvre qu'une arche vide
		const o = choix(reste) ?? choix(d);
		if (o) prises.add(o);
		choisies[id] = o;
	};
	const lecture = (id: string, sujets: string[][]) => poser(id, (r) => oeuvreDeLecture(r, sujets, j));

	// cinq jours par an, une gravure de Doré tient la grande arche
	poser('evangile', (r) => gravureDuJour(r, j) ?? oeuvreDeLecture(r, s.evangile ? sujetsDuPassage(d, s.evangile) : [], j));
	// le saint passe tôt : il n'a souvent qu'une image à lui, et la garde même si Aujourd'hui la montre
	poser('saint', (r) => illustrationDuSaint(r, j) ?? illustrationDuSaint(d, j) ?? oeuvreDeLecture(r, [], j));
	lecture('meditation', s.meditation ? sujetsDuRecueil(d, s.meditation.recueil, s.meditation.cle) : []);
	lecture('somme', sujetsDeLaSomme(d, s.question ?? 0, s.partie));
	for (const id of s.autres) lecture(id, []);
	poser('sacre-coeur', (r) => oeuvreDeLHeure(r, 'sacre-coeur', 'vepres', j));
	poser('parvum', (r) => oeuvreDeLHeure(r, 'parvum', 'matines', j));
	lecture('romain', [['david-penitent', 'david']]);
	lecture('messe', [['saint-gregoire', 'eucharistie']]);
	for (const id of s.livres) {
		const sujets = [SUJETS_DES_LIVRES[id] ?? d.lectures.pages.recueils, d.lectures.pages.recueils];
		if (!PEINTURE_SEULE.has(id)) lecture(id, sujets);
		else poser(id, (r) => oeuvreDeLecture({ ...r, oeuvres: r.oeuvres.filter((o) => o.classique) }, [sujets[0], ['agonie'], sujets[1]], j));
	}
	lecture('recueils', [d.lectures.pages.recueils, ['majeste']]);
	lecture('visites', [['eucharistie']]);
	lecture('spirituel', []);
	return choisies;
}
