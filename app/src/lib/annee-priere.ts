/**
 * « Mon année de prière » (docs/conception/PROFIL_2027-01.md) : ce que disent les cases déjà cochées. Fonctions pures,
 * sans accès à la base. Tout part de ce qui a été prié, jamais de ce qui était prévu : ni note, ni pourcentage, ni jour
 * manqué. Une ligne éteinte ou retirée depuis garde ainsi ce qu'on y a prié.
 */
import { estDuPlan, planEcarte } from './choix.ts';
import { minutesDuTexte } from './durees.ts';
import { contenuDe, recitations, type Corps } from './programme/bilan.ts';
import { journee, type Contexte } from './programme/journee.ts';
import { traduireCoche } from './programme/migration.ts';
import type { Dimensions, EntreeProgramme, Ligne, Moment, Programme, ReglageProgramme } from './programme/types.ts';
import { debutAnnee, premierDimancheAvent } from './roues-calcul.ts';
import { iso } from './calendrier.ts';
import type { Coche, Fait, Pratique } from './types.ts';

/** Louer, demander, réparer : les sept fins de la matrice (dimensions.json), réunies en trois. */
export type Famille = 'louer' | 'demander' | 'reparer';
export const FAMILLES: Famille[] = ['louer', 'demander', 'reparer'];
const FAMILLE_DE: Record<string, Famille> = {
	adoration: 'louer',
	louange: 'louer',
	'action-de-graces': 'louer',
	demande: 'demander',
	intercession: 'demander',
	reparation: 'reparer',
	propitiation: 'reparer'
};

/** Ce qui a été prié un jour : identifiant de la ligne → nombre de fois. */
export type Gestes = Map<string, number>;

/** Jour → ce qu'on y a prié. Les anciennes coches sont rendues aux lignes du programme. */
export function gestesParJour(
	coches: Pick<Coche, 'date' | 'elementId'>[],
	faits: Pick<Fait, 'date' | 'pratiqueId'>[],
	programme: Programme | null,
	personnels?: Set<string>
): Map<string, Gestes> {
	const jours = new Map<string, Gestes>();
	const noter = (date: string, id: string) => {
		let g = jours.get(date);
		if (!g) jours.set(date, (g = new Map()));
		g.set(id, (g.get(id) ?? 0) + 1);
	};
	for (const c of coches) noter(c.date, programme ? traduireCoche(c.elementId, programme, personnels) : c.elementId);
	for (const f of faits) noter(f.date, f.pratiqueId);
	return jours;
}

// ------------------------------------------------------------------ l'année, de l'Avent à l'Avent

export interface Annee {
	debut: string;
	/** Dernier jour : la veille de l'Avent suivant. */
	fin: string;
}

const veille = (d: Date) => iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12));

/** L'année liturgique qui contient ce jour ; `recul` : tant d'années plus tôt. */
export function anneeDuJour(date: string, recul = 0): Annee {
	const a = debutAnnee(date).getFullYear() - recul;
	return { debut: iso(premierDimancheAvent(a)), fin: veille(premierDimancheAvent(a + 1)) };
}
export const dansLAnnee = (d: string, a: Annee) => d >= a.debut && d <= a.fin;

/** Mois civils de l'année (« AAAA-MM »), du mois de l'Avent à `jusqua` au plus tard. */
export function moisDeLAnnee(a: Annee, jusqua = a.fin): string[] {
	const out: string[] = [];
	const fin = (jusqua < a.fin ? jusqua : a.fin).slice(0, 7);
	let [an, m] = a.debut.split('-').map(Number);
	for (let k = `${an}-${String(m).padStart(2, '0')}`; k <= fin; k = `${an}-${String(m).padStart(2, '0')}`) {
		out.push(k);
		if (++m > 12) [an, m] = [an + 1, 1];
	}
	return out;
}
export const joursDuMois = (mois: string) => new Date(Number(mois.slice(0, 4)), Number(mois.slice(5, 7)), 0).getDate();

/**
 * Jours de prière des douze mois, de décembre à novembre. Les derniers jours de novembre qui ouvrent l'Avent comptent avec
 * décembre : chaque jour de l'année est compté une fois.
 */
export function joursParMois(jours: Iterable<string>, a: Annee): number[] {
	const out = Array<number>(12).fill(0);
	for (const d of jours) {
		if (!dansLAnnee(d, a)) continue;
		const ouverture = d.slice(0, 7) === a.debut.slice(0, 7);
		out[ouverture ? 0 : Number(d.slice(5, 7)) % 12]++;
	}
	return out;
}

// ------------------------------------------------------------------ un jour, relu avec le programme

export interface Priere {
	id: string;
	titre: string;
	fois: number;
	moment?: Moment;
	ordre: number;
	/** Minutes de prière par famille ; vide pour une lecture, ou une prière que le programme ne connaît plus. */
	minutes: Partial<Record<Famille, number>>;
	personnes: string[];
}

export interface Connaissances {
	programme: Programme;
	pratiques: Pratique[];
	reglages: ReglageProgramme[];
	corps: Corps;
	dimensions: (id: string) => Dimensions | undefined;
	/** Titres que le programme ne donne pas : anciennes lignes de la liste. */
	titres?: Map<string, string>;
}

/** Les réglages, sans ce qui est éteint : éteindre une ligne aujourd'hui n'efface pas ce qu'on y a prié hier. */
export const rallumes = (reglages: ReglageProgramme[]): ReglageProgramme[] =>
	reglages.map((r) => (r.actif === false ? { ...r, actif: true } : r));

/**
 * Et sans ce que les cases de « Choisir mes prières » écartent : une ligne priée le matin puis décochée garde son détail. Seules
 * les lignes priées se rallument ; une petite prière laissée ne compte donc pas dans la prière qui l'aurait portée.
 */
export function avecLesPriees(
	c: { reglages: ReglageProgramme[]; reponses?: Record<string, string> },
	gestes: Gestes
): { reglages: ReglageProgramme[]; reponses?: Record<string, string> } {
	const regles = new Map(c.reglages.map((r) => [r.id, r]));
	for (const id of gestes.keys()) if (id.startsWith('prog:')) regles.set(id, { modifieLe: '', ...regles.get(id), id, actif: true });
	const duPlan = [...gestes.keys()].some((id) => planEcarte(id, c.reponses));
	return {
		reglages: [...regles.values()],
		reponses: duPlan ? Object.fromEntries(Object.entries(c.reponses!).filter(([k]) => !estDuPlan(k))) : c.reponses
	};
}

/** La journée d'alors, pour savoir ce que portait chaque ligne. Des données anciennes ou incomplètes ne cassent rien. */
export function lignesDuJour(
	c: Connaissances,
	ctx: Contexte
): { lignes: Ligne[]; lectures: { id: string; titre: string; ordre: number }[] } {
	try {
		const jr = journee(c.programme, { ...ctx, pratiques: c.pratiques, reglages: c.reglages });
		return { lignes: [...jr.lignes, ...jr.proposees], lectures: jr.lectures };
	} catch {
		return { lignes: [], lectures: [] };
	}
}

/** Textes dits par les lignes priées ce jour-là : ce qu'il faut lire dans la base avant `prieresDuJour`. */
export const textesPries = (lignes: Ligne[], gestes: Gestes): string[] =>
	lignes.filter((l) => gestes.has(l.id)).flatMap((l) => l.sections.flatMap((s) => (s.genre === 'texte' && s.texte ? [s.texte] : [])));

const RANG_DU_MOMENT: Record<Moment, number> = { matin: 0, journee: 1000, soir: 2000 };
const place = (moment: Moment | undefined, ordre: number) => (moment ? RANG_DU_MOMENT[moment] : 3000) + ordre;

/** Ce qu'une ligne priée porte : ses minutes par famille, partagées également entre les fins de chaque texte. */
function contenu(l: Ligne, fois: number, c: Connaissances, duree: (corps: string) => number) {
	const minutes: Partial<Record<Famille, number>> = {};
	const personnes = new Set<string>();
	const total = recitations(l);
	const dites = Math.min(fois, total);
	const sections = l.sections.flatMap((s) => {
		if (s.genre !== 'texte' || !s.texte) return [];
		// une partie propre à une heure n'est dite qu'à cette récitation-là
		const n = s.heure ? ((l.heures ?? []).indexOf(s.heure) < dites ? 1 : 0) : dites;
		const corps = n ? contenuDe(s, c.corps) : '';
		return corps ? [{ texte: s.texte, m: duree(corps) * n }] : [];
	});
	const somme = sections.reduce((a, s) => a + s.m, 0);
	// durée réglée à la main, ou donnée par le programme (méditation) : elle se partage comme le texte
	const echelle = l.duree !== undefined && somme ? (l.duree * dites) / somme : 1;
	for (const s of sections) {
		const d = c.dimensions(s.texte);
		for (const p of d?.personne ?? []) personnes.add(p);
		const familles = (d?.fin ?? []).flatMap((f) => FAMILLE_DE[f] ?? []);
		for (const f of familles) minutes[f] = (minutes[f] ?? 0) + (s.m * echelle) / familles.length;
	}
	return { minutes, personnes: [...personnes] };
}

/** Lignes que le programme a quittées : ce qu'on y a prié garde son nom (31 déc. 2026 : elle se dit dans l'heure sainte). */
const QUITTEES: Record<string, string> = { 'prog:triple-couronne': "Triple Couronne d'or du Sacré-Cœur" };
/** « lecture:Mt 5 » : le chapitre lu. Les autres identifiants inconnus gardent le titre de leur ancienne ligne. */
const titreSans = (id: string, c: Connaissances) =>
	id.startsWith('lecture:') ? `Lecture : ${id.slice(8)}` : (QUITTEES[id] ?? c.titres?.get(id) ?? 'Une prière d’avant');

/** Ce qui a été prié un jour, dans l'ordre de la journée. */
export function prieresDuJour(
	gestes: Gestes,
	jour: ReturnType<typeof lignesDuJour>,
	c: Connaissances,
	duree: (corps: string) => number = minutesDuTexte
): Priere[] {
	const entree = (id: string): EntreeProgramme | undefined =>
		c.reglages.find((r) => r.id === id)?.entree ?? c.programme.entrees.find((e) => e.id === id);
	const out: Priere[] = [];
	let jaculatoires = 0;
	for (const [id, fois] of gestes) {
		if (id.startsWith('jac:')) {
			jaculatoires += fois;
			continue;
		}
		const l = jour.lignes.find((x) => x.id === id);
		if (l) {
			out.push({ id, titre: l.titre, fois, moment: l.moment, ordre: place(l.moment, l.ordre), ...contenu(l, fois, c, duree) });
			continue;
		}
		const lec = jour.lectures.find((x) => x.id === id);
		const e = entree(id);
		const p = c.pratiques.find((x) => x.id === id);
		out.push({
			id,
			titre: lec?.titre ?? e?.titre ?? p?.titre ?? titreSans(id, c),
			fois,
			...(e?.page && { moment: e.page.moment }),
			ordre: place(e?.page?.moment, lec?.ordre ?? e?.page?.ordre ?? 500),
			minutes: {},
			personnes: []
		});
	}
	if (jaculatoires)
		out.push({ id: 'jac:', titre: 'Jaculatoires', fois: jaculatoires, ordre: place(undefined, 900), minutes: {}, personnes: [] });
	return out.sort((a, b) => a.ordre - b.ordre || a.titre.localeCompare(b.titre, 'fr'));
}

// ------------------------------------------------------------------ l'année entière

export interface Bilan {
	minutes: Record<Famille, number>;
	/** Prières dites pour chacun, soi-même mis à part : il est dans presque toutes. */
	personnes: [string, number][];
	/** Jours où l'on a prié à ce moment-là (d'après la place de la prière dans la journée). */
	moments: Record<Moment, number>;
	/** Chaque prière et son nombre de fois, dans l'ordre de la journée : jamais un classement. */
	comptees: { titre: string; fois: number }[];
}

export function rassembler(jours: Iterable<Priere[]>): Bilan {
	const minutes: Record<Famille, number> = { louer: 0, demander: 0, reparer: 0 };
	const personnes = new Map<string, number>();
	const moments: Record<Moment, number> = { matin: 0, journee: 0, soir: 0 };
	// par titre : la même dévotion du plan revient chaque année sous un autre identifiant
	const comptees = new Map<string, { titre: string; fois: number; ordre: number }>();
	for (const prieres of jours) {
		for (const m of new Set(prieres.flatMap((p) => p.moment ?? []))) moments[m]++;
		for (const p of prieres) {
			for (const f of FAMILLES) minutes[f] += p.minutes[f] ?? 0;
			for (const x of p.personnes) if (x !== 'soi-meme') personnes.set(x, (personnes.get(x) ?? 0) + 1);
			const c = comptees.get(p.titre);
			if (c) c.fois += p.fois;
			else comptees.set(p.titre, { titre: p.titre, fois: p.fois, ordre: p.ordre });
		}
	}
	return {
		minutes,
		personnes: [...personnes].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
		moments,
		comptees: [...comptees.values()].sort((a, b) => a.ordre - b.ordre).map(({ titre, fois }) => ({ titre, fois }))
	};
}

/**
 * « Sur dix minutes de prière » : des minutes entières qui font toujours dix (les plus grands restes). Rien tant qu'aucun
 * texte n'a été compté.
 */
export function surDix(minutes: Record<Famille, number>): Record<Famille, number> | null {
	const total = FAMILLES.reduce((a, f) => a + minutes[f], 0);
	if (!total) return null;
	const parts = FAMILLES.map((f) => ({ f, x: (minutes[f] * 10) / total }));
	const out = Object.fromEntries(parts.map(({ f, x }) => [f, Math.floor(x)])) as Record<Famille, number>;
	let reste = 10 - FAMILLES.reduce((a, f) => a + out[f], 0);
	for (const { f } of parts.sort((a, b) => (b.x % 1) - (a.x % 1))) if (reste-- > 0) out[f]++;
	return out;
}
