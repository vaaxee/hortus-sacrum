/**
 * La récollection du mois (docs/conception/RECOLLECTION_DU_MOIS_2026-12-31.md) : facultative, au jour que chacun choisit.
 * Les choix sont des réponses du profil (reponses.ts) ; `avecRecollection` en déduit, pour une date, ce que lisent les
 * conditions `Quand.reponses` du programme : le temps de la récollection (`recollection`) et l'exercice (`recollection-exercice`).
 * Fonctions pures : même date, mêmes réponses, même récollection. Sans jour choisi, rien ne s'ajoute.
 */

/** Jour choisi : « 15 » (quantième) ou « 1-6 » (premier samedi : rang, puis jour de la semaine, 0 = dimanche). */
export const CLE_JOUR = 'recollection-jour';
/** « 2 » : deux jours de suite ; sinon un seul. */
export const CLE_JOURS = 'recollection-jours';
/** Exercice choisi pour un seul mois : « recollection-2027-03 » → clé de l'exercice. */
export const cleDuMoisChoisi = (mois: string) => `recollection-${mois}`;

/** Réponses de la récollection : elles se règlent sur sa page, et gardent ce qui valait avant (reponses.ts). */
export const estDeLaRecollection = (cle: string): boolean => cle.startsWith('recollection-');

export interface ExerciceDuMois {
	cle: string;
	titre: string;
	livre: string;
	/**
	 * Durée estimée de l'exercice seul, en minutes : mots du texte à 120 par minute ; une heure par exercice de saint Ignace, comme il le demande. Rien pour
	 * l'exercice d'une heure par année de la vie.
	 */
	minutes?: number;
}

/** Les douze exercices, de janvier à décembre (tableau approuvé le 31 déc. 2026). */
export const EXERCICES: ExerciceDuMois[] = [
	{ cle: 'bapteme', titre: 'Renouveler son baptême', livre: 'Saint Jean Eudes, Le Royaume de Jésus', minutes: 30 },
	{ cle: 'fondement', titre: 'Le fondement, et le péché', livre: 'Saint Ignace, Exercices spirituels', minutes: 120 },
	{ cle: 'passion', titre: 'Jésus souffrant, et le Chemin de la Croix', livre: 'Saint Alphonse de Liguori', minutes: 85 },
	{ cle: 'amour-divin', titre: 'Contemplation pour obtenir l’amour divin', livre: 'Saint Ignace, Exercices spirituels', minutes: 60 },
	{
		cle: 'marie',
		titre: 'Honorer la Mère de Dieu',
		livre: 'Psautier de saint Bonaventure ; saint Jean Eudes ; M. Olier',
		minutes: 20
	},
	{ cle: 'sacre-coeur', titre: 'Le Cœur de Jésus', livre: 'P. Gautrelet, Le premier vendredi de chaque mois', minutes: 20 },
	{ cle: 'vertus', titre: 'Foi, espérance, amour', livre: 'Exercices joints au Psautier de saint Bonaventure', minutes: 60 },
	{ cle: 'annees', titre: 'Chaque année de sa vie, unie à celle de Jésus', livre: 'Saint Jean Eudes, Le Royaume de Jésus' },
	{ cle: 'etendards', titre: 'Les deux étendards, les trois classes', livre: 'Saint Ignace, Exercices spirituels', minutes: 120 },
	{ cle: 'actes-d-amour', titre: 'Trente-quatre actes d’amour', livre: 'Saint Jean Eudes, Le Royaume de Jésus', minutes: 60 },
	{ cle: 'mort', titre: 'Préparation à la mort', livre: 'Saint Jean Eudes, Le Royaume de Jésus', minutes: 100 },
	{ cle: 'louange', titre: 'Louange, et fin de l’année', livre: 'Saint Jean Eudes, Le Royaume de Jésus', minutes: 35 }
];

const deux = (n: number) => String(n).padStart(2, '0');
const dateIso = (d: Date) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;

/** Le jour choisi, s'il est bien formé : 1 à 31, ou rang 1 à 4 et jour de la semaine. */
export function jourChoisi(v: string | undefined): { quantieme: number } | { rang: number; jour: number } | null {
	const m = /^(?:([1-9]|[12]\d|3[01])|([1-4])-([0-6]))$/.exec(v ?? '');
	if (!m) return null;
	return m[1] ? { quantieme: Number(m[1]) } : { rang: Number(m[2]), jour: Number(m[3]) };
}

/** Le premier jour de la récollection dans un mois (« AAAA-MM ») ; le 31 d'un mois plus court passe à son dernier jour. */
export function dateDuMois(mois: string, v: string | undefined): string | null {
	const c = jourChoisi(v);
	if (!c) return null;
	const [an, m] = mois.split('-').map(Number);
	if ('quantieme' in c) return `${mois}-${deux(Math.min(c.quantieme, new Date(an, m, 0).getDate()))}`;
	const premier = new Date(an, m - 1, 1, 12).getDay();
	return `${mois}-${deux(1 + ((c.jour - premier + 7) % 7) + 7 * (c.rang - 1))}`;
}

/** L'exercice d'un mois : celui qu'on a choisi pour ce mois-là, sinon celui du tableau. */
export function exerciceDuMois(mois: string, reponses: Record<string, string> = {}): ExerciceDuMois {
	const choisi = reponses[cleDuMoisChoisi(mois)];
	return EXERCICES.find((e) => e.cle === choisi) ?? EXERCICES[Number(mois.slice(5, 7)) - 1];
}

/** La date, déplacée de n jours. */
function decaler(date: string, n: number): string {
	const d = new Date(date + 'T12:00:00');
	d.setDate(d.getDate() + n);
	return dateIso(d);
}

/** Le mois suivant (« 2027-12 » → « 2028-01 »). */
export const moisSuivant = (mois: string): string => decaler(`${mois}-28`, 7).slice(0, 7);

export type TempsDeLaRecollection = 'veille' | 'seul' | 'premier' | 'second';

/** La récollection de ce jour, s'il y en a une : la veille au soir, le jour seul, ou l'un des deux jours. */
export function recollectionDu(
	date: string,
	reponses: Record<string, string> | undefined
): { temps: TempsDeLaRecollection; mois: string; exercice: ExerciceDuMois } | null {
	if (!reponses || !jourChoisi(reponses[CLE_JOUR])) return null;
	const double = reponses[CLE_JOURS] === '2';
	const ici = (jour: string) => dateDuMois(jour.slice(0, 7), reponses[CLE_JOUR]) === jour;
	// un jour de récollection l'emporte sur une veille (le 31, puis le 1er : impossible avec un même choix, sauf deux jours)
	const cas: [TempsDeLaRecollection, number][] = [
		[double ? 'premier' : 'seul', 0],
		...(double ? [['second', -1] as [TempsDeLaRecollection, number]] : []),
		['veille', 1]
	];
	for (const [temps, n] of cas) {
		const premier = decaler(date, n);
		if (ici(premier)) return { temps, mois: premier.slice(0, 7), exercice: exerciceDuMois(premier.slice(0, 7), reponses) };
	}
	return null;
}

/** Les réponses du jour, avec ce que la récollection en déduit ; les mêmes, sans copie, quand ce n'en est pas le jour. */
export function avecRecollection(date: string, reponses: Record<string, string>): Record<string, string> {
	const r = recollectionDu(date, reponses);
	return r ? { ...reponses, recollection: r.temps, 'recollection-exercice': r.exercice.cle } : reponses;
}

/** La prochaine récollection, aujourd'hui compris : premier jour et exercice. */
export function prochaine(date: string, reponses: Record<string, string> | undefined): { date: string; exercice: ExerciceDuMois } | null {
	for (let mois = date.slice(0, 7), k = 0; k < 2; k++, mois = moisSuivant(mois)) {
		const d = dateDuMois(mois, reponses?.[CLE_JOUR]);
		if (d && d >= date) return { date: d, exercice: exerciceDuMois(mois, reponses) };
	}
	return null;
}
