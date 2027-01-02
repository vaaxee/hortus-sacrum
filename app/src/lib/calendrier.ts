/**
 * Lecture du calendrier généré par le moteur : les années (static/data/calendar/AAAA-AAAA.json) et, à part, les éloges du
 * martyrologe, un fichier par mois pour toutes les années (calendar/martyrologe/MM.json, scripts/martyrologe.mjs).
 */

import { get } from 'svelte/store';
import { avecFrance, franceActive } from './propre-de-france.ts';

export interface Jour {
	date: string;
	jour: string;
	temps: string;
	/** Clé du temporal (Adv1-0, Epi3-2, Quad5-0, Pasc7-6, Pent05-3…), null pendant le temps de Noël. */
	tempora?: string | null;
	office: string;
	rang: string;
	couleur: string;
	commemoraisons: string[];
	est_fete_sanctorale: boolean;
	introit_incipit: string | null;
	/** `source` : le livre, quand ce n'est pas Divinum Officium (propre de France). */
	introit: { la: string[]; fr: string[] | null; source?: string } | null;
	station: string | null;
	notice_martyrologe: string | null;
	jeune_abstinence: { code: string; libelle: string } | null;
	devotions: { type: string; cle?: string; libelle: string; page_jardin: number | null }[];
	martyrologe: { cle: string; texte: string; texte_la?: string | null }[];
	/** Fichier de l'office (« Sancti/03-25 »), le même quand la fête est transférée. */
	fichier_divinum_officium?: string | null;
	/** Fêtes célébrées dans l'année liturgique de ce jour (ajouté à la lecture : `avecFetes`). */
	fetes?: FetesCelebrees;
	/** Le dimanche empêché dont on fait l'office ce jour-là (ajouté à la lecture : `avecReports`). */
	report?: Report;
	/** Ce que le propre de France change ce jour-là, tel que livré ; posé sur le jour, ou ôté, à la lecture (`avecFrance`). */
	france?: Partial<Jour>;
	/** Fête du propre de France (« France/05-30 »), la même au jour où elle est remise. */
	fete_propre?: string;
	/** « Patronne secondaire de la France ». */
	titre_propre?: string;
	/** Ce que la France signale sans changer l'office du jour (Dédicace des églises consacrées). */
	mentions?: { fete: string; texte: string }[];
	/** Ce que le calendrier universel célébrait, quand la France change l'office, son rang ou ses mémoires. */
	universel?: Pick<Jour, 'office' | 'rang' | 'commemoraisons'>;
}

/** Un jour lu dans son année, sans les éloges du martyrologe : seul `jourDu` les ajoute. */
export type JourDeLAnnee = Omit<Jour, 'martyrologe'>;

/** Un dimanche pris par une fête : sa date, la fête et son rang, tels que le calendrier les donne. */
export interface Report {
	dimanche: string;
	fete: string;
	rang: string;
}

/** Clé d'office du sanctoral (« Sancti/03-25 ») → dates où l'année la célèbre (« AAAA-MM-JJ »), translation comprise. */
export type FetesCelebrees = Record<string, string[]>;

/**
 * Donne à chaque jour les fêtes célébrées dans son année liturgique, pour les dévotions qui suivent une fête transférée
 * (`Quand.autour`, ancre `{ fete }`). Rien n'est calculé ici : la date est celle du calendrier du moteur.
 */
export function avecFetes<J extends JourDeLAnnee>(annee: J[]): J[] {
	const fetes: FetesCelebrees = {};
	for (const j of annee) {
		const cle = j.fichier_divinum_officium;
		if (cle?.startsWith('Sancti/')) (fetes[cle] ??= []).push(j.date);
	}
	return annee.map((j) => ({ ...j, fetes }));
}

const estDimanche = (date: string) => new Date(date + 'T12:00:00').getDay() === 0;

/**
 * Dimanche dans l'octave de Noël empêché par une fête du 25 au 28 décembre : son office est dit le 30. Le moteur a déjà fait
 * la translation (table `Transfer` de Divinum Officium) ; ici, on retrouve seulement le dimanche et la fête qui l'a pris,
 * pour le dire à l'écran. Les dimanches anticipés au samedi le disent déjà dans leur titre.
 */
export function avecReports<J extends JourDeLAnnee>(annee: J[]): J[] {
	return annee.map((j) => {
		if (j.fichier_divinum_officium !== 'Tempora/Nat1-0' || estDimanche(j.date)) return j;
		const d = annee.findLast((x) => x.date < j.date && estDimanche(x.date));
		return d ? { ...j, report: { dimanche: d.date, fete: d.office, rang: d.rang } } : j;
	});
}

/** Premier et dernier jour des années livrées dans data/calendar (calendrier.test.ts les compare aux fichiers). */
export const CALENDRIER_LIVRE = { debut: '2025-11-30', fin: '2031-11-29' };
export const horsDuCalendrier = (date: string) => date < CALENDRIER_LIVRE.debut || date > CALENDRIER_LIVRE.fin;

/** Années lues, avec ou sans le propre de France : le réglage peut changer sans rien relire du réseau de l'autre calendrier. */
const cache = new Map<string, Promise<JourDeLAnnee[] | null>>();

function annee(a: number, fetchFn: typeof fetch): Promise<JourDeLAnnee[] | null> {
	const france = get(franceActive);
	const cle = `${a}:${france}`;
	if (!cache.has(cle)) {
		cache.set(
			cle,
			fetchFn(`/data/calendar/${a}-${a + 1}.json`)
				.then((r) => (r.ok ? (r.json() as Promise<JourDeLAnnee[]>).then((l) => avecReports(avecFetes(avecFrance(l, france)))) : null))
				// pas de réseau : la prochaine demande réessaie
				.catch(() => (cache.delete(cle), null))
		);
	}
	return cache.get(cle)!;
}

/** Tous les jours de l'année liturgique qui commence à l'Avent de l'année a (ou null si elle n'est pas générée). */
export function anneeLiturgique(a: number, fetchFn: typeof fetch = fetch): Promise<JourDeLAnnee[] | null> {
	return annee(a, fetchFn);
}

export function iso(d: Date): string {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Années liturgiques (année de l'Avent) à lire pour une date, la bonne d'abord : le premier dimanche de l'Avent tombe du
 * 27 novembre au 3 décembre. Chaque fichier pèse 1,8 Mo ; l'autre année ne sert que si la première n'a pas le jour.
 */
export function anneesPossibles(date: string): number[] {
	const y = Number(date.slice(0, 4));
	return date.slice(5) > '12-03' ? [y, y - 1] : [y - 1, y];
}

/** Éloges d'un mois : chacun une fois, et les rangs de ceux de chaque date, toutes années réunies. */
interface MoisDuMartyrologe {
	eloges: Jour['martyrologe'];
	jours: Record<string, number[]>;
}
const cacheEloges = new Map<string, Promise<MoisDuMartyrologe>>();

/** Éloges du martyrologe d'une date ; un fichier qui ne se lit pas fait échouer l'appel, et n'est pas gardé. */
async function elogesDu(date: string, fetchFn: typeof fetch): Promise<Jour['martyrologe']> {
	const mois = date.slice(5, 7);
	if (!cacheEloges.has(mois)) {
		const lu = fetchFn(`/data/calendar/martyrologe/${mois}.json`).then((r) => {
			if (!r.ok) throw new Error(`martyrologe ${mois} : ${r.status}`);
			return r.json() as Promise<MoisDuMartyrologe>;
		});
		cacheEloges.set(mois, lu);
		lu.catch(() => cacheEloges.delete(mois));
	}
	const { eloges, jours } = await cacheEloges.get(mois)!;
	return (jours[date] ?? []).map((k) => eloges[k]);
}

/** Le même jour sans les éloges du martyrologe : une seule lecture, celle de l'année. */
export async function dansLAnnee(date: string, fetchFn: typeof fetch = fetch): Promise<JourDeLAnnee | undefined> {
	for (const a of anneesPossibles(date)) {
		const trouve = (await annee(a, fetchFn))?.find((j) => j.date === date);
		if (trouve) return trouve;
	}
}

/** Le jour liturgique d'une date (AAAA-MM-JJ), ou undefined si l'année n'est pas générée ou ne se lit pas. */
export async function jourDu(date: string, fetchFn: typeof fetch = fetch): Promise<Jour | undefined> {
	const [jour, martyrologe] = await Promise.all([dansLAnnee(date, fetchFn), elogesDu(date, fetchFn).catch(() => null)]);
	return jour && martyrologe ? { ...jour, martyrologe } : undefined;
}

/** Fêtes célébrées dans les années liturgiques qui touchent ces dates (les années non générées n'apportent rien). */
export async function fetesDes(dates: string[], fetchFn: typeof fetch = fetch): Promise<FetesCelebrees> {
	const out: FetesCelebrees = {};
	const lues = new Set<FetesCelebrees>();
	for (const d of dates) {
		const f = (await dansLAnnee(d, fetchFn))?.fetes;
		if (!f || lues.has(f)) continue;
		lues.add(f);
		for (const [cle, jours] of Object.entries(f)) out[cle] = [...(out[cle] ?? []), ...jours];
	}
	return out;
}

/** Tous les jours d'un mois civil. */
export async function moisDu(an: number, mois: number, fetchFn: typeof fetch = fetch): Promise<JourDeLAnnee[]> {
	const prefixe = `${an}-${String(mois).padStart(2, '0')}-`;
	const out: JourDeLAnnee[] = [];
	// de janvier à octobre, un mois est tout entier dans l'année liturgique commencée à l'Avent précédent
	for (const a of mois <= 10 ? [an - 1] : [an - 1, an]) {
		for (const j of (await annee(a, fetchFn)) ?? []) if (j.date.startsWith(prefixe)) out.push(j);
	}
	return out;
}

/**
 * Classe d'une fête d'après son rang : 1 (« 1re cl. »), 2 (« 2e cl. »), sinon 0. Un dimanche « de 1re » ou « de 2e classe »
 * l'est pour la préséance, non comme fête : il ne compte qu'avec `dimanches`. Les vigiles ne comptent jamais.
 */
export function classe(rang: string, dimanches = false): 0 | 1 | 2 {
	const r = dimanches ? rang.replace(/^dim\. /, '') : rang;
	return r === '1re cl.' ? 1 : r === '2e cl.' ? 2 : 0;
}

/**
 * Solennité du jour, pour l'habillage : la seule mesure de ce que l'écran orne. Propriété calendaire (CLAUDE.md § 7),
 * lue dans le rang, la couleur et le code du temporal que le moteur a déjà calculés ; rien n'est décidé ici.
 * - « nue » : le Triduum sacré (jeudi, vendredi et samedi saints), de 1re classe mais sans ornement ;
 * - « premiere », « deuxieme » : fêtes de 1re et de 2e classe ;
 * - « ordinaire » : tout le reste, dont les jours de pénitence et de deuil (violet, noir), quel que soit leur rang, les
 *   dimanches et les vigiles.
 */
export type Solennite = 'nue' | 'ordinaire' | 'deuxieme' | 'premiere';
const TRIDUUM = ['Quad6-4', 'Quad6-5', 'Quad6-6'];
export function solennite(j: Pick<Jour, 'rang' | 'couleur' | 'tempora'>): Solennite {
	if (j.tempora && TRIDUUM.includes(j.tempora)) return 'nue';
	if (j.couleur === 'violet' || j.couleur === 'noir') return 'ordinaire';
	return (['ordinaire', 'premiere', 'deuxieme'] as const)[classe(j.rang)];
}

/** Une observance du mois : son libellé, tel que le calendrier le donne, et les jours qui la portent. */
export interface Observance {
	/** Code du calendrier (JA, J, A), suivi d'un rang quand un même code a plusieurs libellés dans le mois. */
	id: string;
	code: string;
	libelle: string;
	dates: string[];
}

const ORDRE_OBSERVANCES = ['JA', 'J', 'A'];

/**
 * Jeûnes et abstinences d'un mois, groupés par libellé du calendrier : rien n'est déduit du jour de la semaine (un
 * vendredi sans abstinence, comme Noël, n'y est pas ; une abstinence hors vendredi y est). Le jeûne avec abstinence
 * d'abord, puis le jeûne, puis l'abstinence ; un libellé nuancé garde sa ligne.
 */
export function observances(jours: Pick<Jour, 'date' | 'jeune_abstinence'>[]): Observance[] {
	const groupes = new Map<string, Observance>();
	for (const j of jours) {
		const o = j.jeune_abstinence;
		if (!o) continue;
		const groupe = groupes.get(o.libelle);
		if (groupe) groupe.dates.push(j.date);
		else {
			const rang = [...groupes.values()].filter((g) => g.code === o.code).length;
			groupes.set(o.libelle, { id: rang ? `${o.code}-${rang + 1}` : o.code, code: o.code, libelle: o.libelle, dates: [j.date] });
		}
	}
	const place = (c: string) => ORDRE_OBSERVANCES.indexOf(c) + 1 || ORDRE_OBSERVANCES.length + 1;
	return [...groupes.values()].sort((a, b) => place(a.code) - place(b.code));
}

/**
 * L'abstinence d'une année, en une phrase, comptée jour par jour dans le calendrier : les vendredis qui n'en ont pas
 * (Noël, une fête de précepte) sont nommés, et les autres jours d'abstinence sont comptés.
 */
export function abstinenceDeLAnnee(jours: Pick<Jour, 'date' | 'jeune_abstinence'>[]): string {
	const vendredi = (d: string) => new Date(d + 'T12:00:00').getDay() === 5;
	const maigre = (j: Pick<Jour, 'jeune_abstinence'>) => !!j.jeune_abstinence?.code.includes('A');
	const sans = jours.filter((j) => vendredi(j.date) && !maigre(j)).map((j) => jourEtMois(j.date));
	const autres = jours.filter((j) => !vendredi(j.date) && maigre(j)).length;
	const sauf = sans.length ? `, sauf le ${sans.join(' et le ')}` : '';
	const plus = autres ? ` ; et ${autres} autre${autres > 1 ? 's' : ''} jour${autres > 1 ? 's' : ''}, à voir dans la vue Mois` : '';
	return `Abstinence tous les vendredis${sauf}${plus}.`;
}
const jourEtMois = (d: string) => `${d.endsWith('-01') ? '1er' : Number(d.slice(8))} ${NOMS_MOIS[Number(d.slice(5, 7))].toLowerCase()}`;

/** Couleur liturgique → variable CSS de la pastille et du bandeau. Or pour les fêtes de 1re classe en blanc. */
export function teinte(j: Pick<Jour, 'couleur' | 'rang' | 'tempora'>): string {
	if (j.couleur === 'blanc' && solennite(j) === 'premiere') return 'var(--hs-lit-or)';
	return `var(--hs-lit-${j.couleur})`;
}

/** La pastille dorée, quand il y en a une : la couleur est dite « blanc », la pastille est d'or. */
export const LEGENDE_DE_L_OR = 'Pastille dorée : le blanc des fêtes de 1re classe.';
export const aDeLOr = (jours: (Pick<Jour, 'couleur' | 'rang' | 'tempora'> | undefined)[]) =>
	jours.some((j) => !!j && teinte(j) === 'var(--hs-lit-or)');

/** Rang abrégé du calendrier → libellé en clair. */
export const RANG: Record<string, string> = {
	'1re cl.': 'double de 1re classe',
	'2e cl.': 'double de 2e classe',
	'dbl maj.': 'double majeur',
	dbl: 'double',
	'semi-dbl': 'semi-double',
	simple: 'simple',
	vigile: 'vigile',
	'vigile 1re cl.': 'vigile de 1re classe',
	'vigile 2e cl.': 'vigile de 2e classe',
	'fér. maj.': 'férie majeure',
	'fér. priv.': 'férie privilégiée',
	férie: 'férie',
	'dim.': 'dimanche',
	'dim. 1re cl.': 'dimanche de 1re classe',
	'dim. 2e cl.': 'dimanche de 2e classe'
};

/**
 * Rang abrégé à montrer. L'office d'un dimanche dit un autre jour (reporté au 30 décembre, anticipé au samedi) garde son
 * rite, semi-double (« Officium Dominicæ fit Semiduplex », Rubriques générales du Bréviaire, tit. IV, n. 8) : hors d'un
 * dimanche, « dimanche » se lirait comme le jour de la semaine. `Jour.rang` ne change pas.
 */
export function rangAffiche(j: Pick<Jour, 'date' | 'rang'>): string {
	return j.rang === 'dim.' && !estDimanche(j.date) ? 'semi-dbl' : j.rang;
}

/** Le même rang, en clair. */
export function rangLisible(j: Pick<Jour, 'date' | 'rang'>): string {
	const r = rangAffiche(j);
	return RANG[r] ?? r;
}

/** Phrase de l'app, non liturgique, qui dit pourquoi un jour de semaine porte l'office d'un dimanche. */
export function noteDuReport(j: Pick<Jour, 'date' | 'office' | 'report'>): string | null {
	if (!j.report) return null;
	const jourMois = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
	const { dimanche, fete, rang } = j.report;
	const office = j.office.charAt(0).toLowerCase() + j.office.slice(1);
	return `Le dimanche ${jourMois(dimanche)} est pris par une fête ${RANG[rang] ?? rang} (${fete})\u00a0: l’office du ${office} se dit le ${jourMois(j.date)}.`;
}

/** Références de la note : la règle (Additiones), puis la table qui fixe le jour. */
export const SOURCE_DU_REPORT =
	'Bréviaire romain, Additiones, tit.\u00a0IV, n.\u00a02\u00a0; jour\u00a0: table de Divinum Officium (Divino Afflatu, 1954).';

/**
 * Dévotion de chaque mois (SPEC §3 et décisions du 12 novembre 2026) :
 * pieux exercices indulgenciés de l'Enchiridion de 1952, sauf février (coutume).
 */
export const MOIS_DEVOTION: Record<number, { nom: string; reference: string }> = {
	1: { nom: 'Mois du saint Nom de Jésus', reference: 'Ench. 1952, n° 118' },
	2: { nom: 'Mois de la Sainte Famille', reference: 'coutume ; aucune indulgence propre au mois dans l’Enchiridion de 1952' },
	3: { nom: 'Mois de saint Joseph', reference: 'Ench. 1952, n° 466' },
	4: { nom: 'Mois eucharistique', reference: 'Ench. 1952, n° 175' },
	5: { nom: 'Mois de Marie', reference: 'Ench. 1952, n° 325' },
	6: { nom: 'Mois du Sacré-Cœur', reference: 'Ench. 1952, n° 253' },
	7: { nom: 'Mois du Précieux Sang', reference: 'Ench. 1952, n° 217' },
	8: { nom: 'Mois du Cœur Immaculé de Marie', reference: 'Ench. 1952, n° 389' },
	9: { nom: 'Mois de Notre-Dame des Sept Douleurs', reference: 'Ench. 1952, n° 381' },
	10: { nom: 'Mois du Rosaire', reference: 'Ench. 1952, n° 398' },
	11: { nom: 'Mois des fidèles trépassés', reference: 'Ench. 1952, n° 589' },
	12: { nom: 'Mois de l’Immaculée Conception', reference: 'Ench. 1952, n° 364' }
};

export const NOMS_MOIS = [
	'',
	'Janvier',
	'Février',
	'Mars',
	'Avril',
	'Mai',
	'Juin',
	'Juillet',
	'Août',
	'Septembre',
	'Octobre',
	'Novembre',
	'Décembre'
];

/** Lignes d'Introït de DO → balisage de l'app (« !Ps 24:1 » = référence, « v. » = antienne, « &Gloria »). */
export function introitVersCorps(lignes: string[]): string {
	return lignes
		.filter((l) => l.trim() !== '!') // référence laissée vide dans DO
		.map((l) => {
			if (l.startsWith('!')) return `[r]${l.slice(1).replace(/\.$/, '')}[/r]`;
			if (l.startsWith('&Gloria')) return '[r]℣. Gloria Patri.[/r]';
			return l.replace(/^v\.\s*/i, '');
		})
		.join('\n\n');
}
