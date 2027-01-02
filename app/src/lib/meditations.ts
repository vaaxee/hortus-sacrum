import type { Jour } from './calendrier.ts';

/** Une méditation ou une lecture d'un recueil ancien, rattachée à un jour par une clé. */
export interface EntreeRecueil {
	/** T:<temporal> (Adv1-0…), D:<MM-JJ> (date fixe), F:<fête mobile>, O:10-<n> (n-ième dimanche d'octobre). */
	cle: string | null;
	titre: string;
	tome: number;
	page: number;
	sommaire?: string;
	corps: string;
	/** Ce qui vient d'une autre édition que celle du tome (page absente de la numérisation). */
	complement?: string;
	/** Pratique ou résolution, quand le recueil en donne une (recueils de l'utilisateur). */
	pratique?: string;
	/** Entrée corrigée par l'utilisateur (surcharge locale d'un recueil livré). */
	corrige?: boolean;
}

export interface Recueil {
	id: string;
	titre: string;
	auteur: string;
	editions: Record<string, string>;
	provenance: string;
	entrees: EntreeRecueil[];
}

const cache = new Map<string, Promise<Recueil | null>>();

export function chargerRecueil(id: string, fetchFn: typeof fetch = fetch): Promise<Recueil | null> {
	if (!cache.has(id)) {
		cache.set(
			id,
			fetchFn(`/data/recueils/${id}.json`)
				.then((r) => (r.ok ? (r.json() as Promise<Recueil>) : null))
				// pas de réseau : la prochaine demande réessaie
				.catch(() => (cache.delete(id), null))
		);
	}
	return cache.get(id)!;
}

/** Ce que les clés demandent au calendrier : le temporal, et la messe dite (elle montre une fête reportée). */
type JourDesCles = Pick<Jour, 'tempora'> & Partial<Pick<Jour, 'fichier_divinum_officium'>>;

/**
 * Date propre (« MM-JJ ») d'une fête reportée à ce jour : l'Annonciation le 5 avril 2027, saint Matthias le 25 février d'une
 * année bissextile ; la vigile de la Toussaint (« 10-31v ») le 30 octobre, quand le 31 est un dimanche. Le 31 mai ne compte pas : la Vierge Reine est de 1954, les livres y ont un autre saint.
 */
function feteReportee(date: string, jour?: JourDesCles | null): string | undefined {
	const md = /^Sancti\/(\d\d-\d\d)v?$/.exec(jour?.fichier_divinum_officium ?? '')?.[1];
	return md && md !== date.slice(5) && md !== '05-31' ? md : undefined;
}

/**
 * Clés à essayer pour un jour, de la plus propre à la plus générale :
 * fête mobile, dimanche d'octobre, fête reportée, date fixe, puis jour du temporal.
 */
export function clesDuJour(date: string, jour?: JourDesCles | null): string[] {
	const d = new Date(date + 'T12:00:00');
	const md = date.slice(5);
	const cles: string[] = [];
	const t = jour?.tempora ?? null;
	if (t === 'Pent02-5') cles.push('F:sacre-coeur');
	if (d.getMonth() === 9 && d.getDay() === 0) cles.push(`O:10-${Math.ceil(d.getDate() / 7)}`);
	const reportee = feteReportee(date, jour);
	if (reportee) cles.push(`D:${reportee}`);
	cles.push(`D:${md}`);
	if (t) cles.push(`T:${t}`);
	// 12 et 13 janvier, sans clé du temporal : semaine après le premier dimanche de l'Épiphanie
	else if (md === '01-12' || md === '01-13') cles.push(`T:Epi1-${d.getDay()}`);
	return cles;
}

/** Jour « ordinaire » : férie hors dimanche, au temps après l'Épiphanie ou après la Pentecôte. */
export function estOrdinaire(date: string, jour?: Pick<Jour, 'tempora'> | null): boolean {
	const t = jour?.tempora;
	return !!t && /^(Epi|Pent)\d+-[1-6]$/.test(t) && new Date(date + 'T12:00:00').getDay() !== 0;
}

export interface Choix {
	recueil: Recueil;
	entree: EntreeRecueil;
}

/** Recueil propre à chaque mois de dévotion (mois → identifiant). */
export const RECUEIL_DU_MOIS: Record<number, string> = {
	3: 'mois-joseph',
	5: 'mois-marie',
	6: 'mois-sacre-coeur',
	7: 'mois-precieux-sang',
	11: 'mois-purgatoire'
};

/**
 * Livres qui s'ouvrent la veille de leur mois (entrée `J:0`) : le jour (« MM-JJ ») et le mois ouvert. Le mois de Marie de
 * Lefebvre commence par « Le 30 avril ».
 */
const OUVERTURES: Record<string, number> = { '04-30': 5 };

/** Mois dont une date suit le livre : le sien, ou le suivant quand ce livre s'ouvre ce jour-là. */
export const moisDuLivre = (date: string): number => OUVERTURES[date.slice(5)] ?? Number(date.slice(5, 7));

/** Clé d'une date dans un livre de mois : `J:<jour>`, ou `J:0` pour l'ouverture, qui n'est que dans le livre livré. */
export function cleDuMois(date: string, recueil: string): string {
	const ouverture = date.slice(5) in OUVERTURES && recueil === recueilDuMois(date);
	return `J:${ouverture ? 0 : Number(date.slice(8, 10))}`;
}

/**
 * Recueil du mois pour une date (« AAAA-MM-JJ »). En novembre, deux livres alternent d'une année civile à l'autre
 * (décision de l'utilisateur du 3 déc. 2026) : Berlioux les années paires, Palatin (1877) les années impaires. On compte
 * en année civile, non liturgique : l'Avent peut commencer avant la fin de novembre, et le mois ne doit pas changer de
 * livre en cours de route. Déterministe : même date, même livre.
 */
export function recueilDuMois(date: string): string | undefined {
	const mois = moisDuLivre(date);
	if (mois === 11) return Number(date.slice(0, 4)) % 2 === 0 ? 'mois-purgatoire' : 'mois-purgatoire-palatin';
	return RECUEIL_DU_MOIS[mois];
}

/**
 * Rangs d'un recueil dans l'ordre de lecture. Un mois de dévotion se lit de jour en jour (clés `J:<jour>`), même quand un
 * jour a été ajouté à la fin du fichier (le 23 juin ; « Le 30 avril », `J:0`, lu avant le premier jour) : les corrections de
 * l'utilisateur tiennent au rang, qui ne change donc jamais. Les autres recueils gardent l'ordre du fichier.
 */
export function ordreDeLecture(entrees: Pick<EntreeRecueil, 'cle'>[]): number[] {
	const rangs = entrees.map((_, i) => i);
	const jours = entrees.map((e) => Number(/^J:(\d+)$/.exec(e.cle ?? '')?.[1] ?? NaN));
	return jours.some(Number.isNaN) ? rangs : rangs.sort((a, b) => jours[a] - jours[b] || a - b);
}

/** Nom court d'un recueil, pour les boutons de choix. */
export const NOM_COURT: Record<string, string> = {
	'index/hamon': 'Hamon',
	'index/chaignon': 'Chaignon',
	'index/mois-joseph': 'Mois de saint Joseph',
	'index/mois-marie': 'Mois de Marie',
	'index/mois-sacre-coeur': 'Mois du Sacré-Cœur',
	'index/mois-precieux-sang': 'Mois du Précieux Sang',
	'index/mois-purgatoire': 'Mois des âmes',
	'index/mois-purgatoire-palatin': 'Mois des morts (Palatin)',
	hamon: 'Hamon',
	chaignon: 'Chaignon',
	'mois-joseph': 'Mois de saint Joseph',
	'mois-marie': 'Mois de Marie',
	'mois-sacre-coeur': 'Mois du Sacré-Cœur',
	'mois-precieux-sang': 'Mois du Précieux Sang',
	'mois-purgatoire': 'Mois des âmes',
	'mois-purgatoire-palatin': 'Mois des morts (Palatin)'
};

/** Pendant un mois de dévotion, la méditation du recueil du mois passe en tête ; les autres restent au choix. */
export function choisirAvecMois(
	date: string,
	jour: JourOffice | undefined | null,
	annees: (Pick<Jour, 'date'> & JourOffice)[],
	hamon: Recueil | null,
	chaignon: Recueil | null,
	mois: Recueil | null
): Choix[] {
	const base = choisir(date, jour, annees, hamon, chaignon);
	const e = mois?.entrees.find((x) => x.cle === cleDuMois(date, mois.id));
	return mois && e ? [{ recueil: mois, entree: e }, ...base] : base;
}

/** Le jour, avec ce que le calendrier dit de son office (`est_fete_sanctorale` : c'est l'office d'une fête de saint). */
type JourOffice = JourDesCles & Partial<Pick<Jour, 'est_fete_sanctorale'>>;

/**
 * Clés du jour, l'office d'abord. Quand une date fixe tombe un dimanche ou un jour du temporal qui a aussi la sienne, les
 * deux sont proposées, celle de l'office en tête (calendrier : `est_fete_sanctorale`) : saint Vincent de Paul ne cache pas
 * le dimanche, ni sainte Scholastique le mercredi des Cendres.
 */
function clesParOffice(date: string, jour?: JourOffice | null): string[] {
	const cles = clesDuJour(date, jour);
	if (jour?.est_fete_sanctorale !== false) return cles;
	const fixe = (c: string) => c.startsWith('D:');
	return [...cles.filter((c) => !fixe(c)), ...cles.filter(fixe)];
}

/** Méditations de Chaignon ou de Hamon propres au jour, celle de l'office d'abord. */
export function propresDuJour(r: Recueil, date: string, jour?: JourOffice | null): EntreeRecueil[] {
	return clesParOffice(date, jour).flatMap((c) => r.entrees.filter((e) => e.cle === c));
}

/**
 * Méditations du jour, la principale d'abord.
 * Dimanches et temps forts : celles de l'office, Hamon puis Chaignon ; ensuite celles de la date fixe que l'office ne
 * célèbre pas, ou de la férie qu'une fête remplace.
 * Jours ordinaires : le parcours de Chaignon (« le fidèle sanctifié »), sauf quand une méditation est propre à l'office du
 * jour ; elle passe alors devant, et le parcours suit. Est propre à l'office : une fête mobile (F:), une date fixe (D:) dont
 * le jour fait l'office, et, chez Chaignon, qui n'en a qu'aux fêtes et aux octaves, un jour du temporal (T: : la Fête-Dieu
 * et son octave). Hamon en a une pour chaque férie : elle reste après le parcours.
 * Mois consacrés : le parcours est en pause ; la méditation qui attend reste au choix, en dernier.
 * `annees` vide (calendrier non lu) : le parcours ne peut pas se situer, il n'est pas proposé.
 */
export function choisir(
	date: string,
	jour: JourOffice | undefined | null,
	annees: (Pick<Jour, 'date'> & JourOffice)[],
	hamon: Recueil | null,
	chaignon: Recueil | null
): Choix[] {
	const livres = [hamon, chaignon].filter((r): r is Recueil => !!r);
	const propres = clesParOffice(date, jour).flatMap((c) =>
		livres.flatMap((recueil) => recueil.entrees.filter((e) => e.cle === c).map((entree) => ({ recueil, entree })))
	);
	if (!chaignon || !annees.length || !estOrdinaire(date, jour)) return propres;
	const cle = `S:${rangParcours(date, annees, hamon, chaignon)}`;
	const duParcours = chaignon.entrees.filter((e) => e.cle === cle).map((entree) => ({ recueil: chaignon, entree }));
	const devant = ({ recueil, entree }: Choix) => deLOffice(entree.cle, recueil === chaignon, jour);
	const autres = propres.filter((x) => !devant(x));
	return [...propres.filter(devant), ...(moisConsacre(date) ? [...autres, ...duParcours] : [...duParcours, ...autres])];
}

/** La méditation de cette clé est-elle propre à l'office du jour (voir `choisir`) ? */
function deLOffice(cle: string | null, deChaignon: boolean, jour?: JourOffice | null): boolean {
	const genre = cle?.slice(0, 2);
	return genre === 'F:' || (genre === 'D:' && jour?.est_fete_sanctorale !== false) || (genre === 'T:' && deChaignon);
}

/** Un livre livré ouvre-t-il ce jour-là la méditation du mois (le 30 avril compris) ? */
const moisConsacre = (date: string) => recueilDuMois(date) !== undefined;

/** Premier jour du parcours continu : l'Avent 2026 (décision du 31 déc. 2026). Avant, l'année se compte seule. */
export const ORIGINE_DU_PARCOURS = '2026-11-29';

/** Années liturgiques (année de l'Avent) à lire pour situer dans le parcours une date de l'année `a`. */
export function anneesDuParcours(a: number): number[] {
	const origine = Number(ORIGINE_DU_PARCOURS.slice(0, 4));
	return a < origine ? [a] : Array.from({ length: a - origine + 1 }, (_, i) => origine + i);
}

/**
 * Rang, dans le parcours de Chaignon, de la méditation du jour, ou de celle qui attend. Le parcours avance d'une méditation
 * chaque jour où la sienne passe en tête ; il attend pendant les mois consacrés, et quand une méditation est propre à
 * l'office. Il continue d'une année à l'autre, et recommence quand il est fini (décision du 31 déc. 2026). Rien n'est
 * enregistré : le rang se compte sur le calendrier, même date, même rang.
 * `annees` : tous les jours des années que donne `anneesDuParcours`.
 */
export function rangParcours(
	date: string,
	annees: (Pick<Jour, 'date'> & JourOffice)[],
	hamon: Pick<Recueil, 'entrees'> | null,
	chaignon: Pick<Recueil, 'entrees'>
): number {
	const taille = chaignon.entrees.filter((e) => e.cle?.startsWith('S:')).length;
	if (!taille) return 0;
	const deHamon = new Set(hamon?.entrees.map((e) => e.cle));
	const deChaignon = new Set(chaignon.entrees.map((e) => e.cle));
	const avance = (j: Pick<Jour, 'date'> & JourOffice) =>
		estOrdinaire(j.date, j) &&
		!moisConsacre(j.date) &&
		!clesDuJour(j.date, j).some((c) => (deHamon.has(c) && deLOffice(c, false, j)) || (deChaignon.has(c) && deLOffice(c, true, j)));
	const debut = date < ORIGINE_DU_PARCOURS ? '' : ORIGINE_DU_PARCOURS;
	return (annees.filter((j) => j.date >= debut && j.date < date && avance(j)).length % taille) + 1;
}

/** Guéranger, L'Année liturgique : un index (clé → volume, rang) et un fichier par volume, chargé à la demande. */
interface IndexGueranger extends Omit<Recueil, 'entrees'> {
	index: Record<string, [number, number][]>;
}
let indexG: Promise<IndexGueranger | null> | null = null;
const volumesG = new Map<number, Promise<EntreeRecueil[]>>();

/** Lectures de Guéranger d'un jour (volume, rang) : celles de l'office d'abord, puis les autres ; aucune n'est cachée. */
export function refsDuJour(index: Record<string, [number, number][]>, date: string, jour?: JourOffice | null): [number, number][] {
	return clesParOffice(date, jour).flatMap((c) => index[c] ?? []);
}

export async function lecturesDuJour(
	date: string,
	jour?: JourOffice | null,
	fetchFn: typeof fetch = fetch
): Promise<{ recueil: Omit<Recueil, 'entrees'>; entrees: EntreeRecueil[] }> {
	indexG ??= fetchFn('/data/recueils/gueranger/index.json')
		.then((r) => (r.ok ? r.json() : null))
		.catch(() => (indexG = null));
	const ix = await indexG;
	if (!ix) return { recueil: { id: 'gueranger', titre: '', auteur: '', editions: {}, provenance: '' }, entrees: [] };
	const { index, ...recueil } = ix;
	const entrees = await Promise.all(
		refsDuJour(index, date, jour).map(async ([v, r]) => {
			if (!volumesG.has(v)) {
				volumesG.set(
					v,
					fetchFn(`/data/recueils/gueranger/v${String(v).padStart(2, '0')}.json`)
						.then((x) => (x.ok ? x.json() : { entrees: [] }))
						.then((d) => d.entrees as EntreeRecueil[])
						.catch(() => (volumesG.delete(v), []))
				);
			}
			return (await volumesG.get(v)!)[r];
		})
	);
	return { recueil, entrees: entrees.filter(Boolean) };
}

/** Les méditations du recueil pour ce jour (plusieurs quand une fête en a plusieurs), dans l'ordre du livre. */
export function entreesDuJour(r: Recueil, date: string, jour?: JourDesCles | null): EntreeRecueil[] {
	for (const c of clesDuJour(date, jour)) {
		const trouvees = r.entrees.filter((e) => e.cle === c);
		if (trouvees.length) return trouvees;
	}
	return [];
}
