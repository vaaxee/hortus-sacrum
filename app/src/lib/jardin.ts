/**
 * « Mon jardin » (docs/conception/JARDIN_SPIRALE_2026-12-31.md) : la consécration de saint Louis-Marie de Montfort, ses
 * renouvellements, et le jardin en spirale qui en découle. Un tour dure trois ans, un an par voie. L'année suivante ne
 * s'ouvre que par le geste de la personne ; une année manquée ne retire rien. Rien ici n'est calculé d'après les prières.
 *
 * Gardé dans `meta['jardin']`, même forme et même réunion entre appareils que « Vos réponses » (reponses.ts) :
 *   - `date` : jour de la consécration faite (AAAA-MM-JJ) ; `prevue` : jour choisi pour la faire ;
 *   - `renouvelee:AAAA` : « oui » pour l'anniversaire de cette année-là, vide si le geste a été annulé ;
 *   - `preparation` : « non » quand les trente-trois jours ne doivent pas paraître dans Aujourd'hui.
 */
import { db, fidele } from './db.ts';
import { versIso } from './pratiques.ts';
import { META_JARDIN, type ProfilReponses, type Reponse } from './reponses.ts';
import type { Fait, Pratique } from './types.ts';

export type CarnetDuJardin = ProfilReponses;
export const JOURS_DE_PREPARATION = 33;

const jour = (s: string) => new Date(s + 'T12:00:00');
const plus = (s: string, n: number) => {
	const d = jour(s);
	return versIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12));
};
const ecart = (de: string, a: string) => Math.round((jour(a).getTime() - jour(de).getTime()) / 86400000);
const lisible = (s: string | undefined): s is string =>
	!!s && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(jour(s).getTime()) && versIso(jour(s)) === s;

/** L'anniversaire d'une date dans une année ; le 29 février passe au 1er mars des années communes (comme les pratiques). */
export function anniversaire(date: string, an: number): string {
	const [, m, j] = date.split('-').map(Number);
	return versIso(new Date(an, m - 1, j, 12));
}
/** Le dernier anniversaire à cette date ou avant (au plus tôt le jour même de la consécration). */
function dernierAnniversaire(date: string, aujourdhui: string): string {
	const an = Number(aujourdhui.slice(0, 4));
	const a = anniversaire(date, an);
	return a <= aujourdhui ? a : anniversaire(date, an - 1);
}

/** Mois entiers écoulés, de 0 à 12. */
function moisEcoules(de: string, a: string): number {
	const [x, y] = [de, a].map((s) => s.split('-').map(Number));
	const n = (y[0] - x[0]) * 12 + y[1] - x[1] - (y[2] < x[2] ? 1 : 0);
	return Math.max(0, Math.min(12, n));
}

export type EtatDuJardin =
	| { phase: 'seuil' }
	/** Un jour est choisi. `dans` : jours qui restent (négatif : il est passé, et l'app ne présume rien). `rang` : 1 à 33, ou 0. */
	| { phase: 'preparation'; prevue: string; dans: number; rang: number }
	| {
			phase: 'jardin';
			date: string;
			/** Année du jardin, à partir de 1. */
			annee: number;
			/** 0 à 2 ; après neuf ans, le troisième tour demeure. */
			tour: number;
			/** 0 se purifier, 1 s'éclairer, 2 s'unir à Dieu. */
			voie: number;
			/** Mois écoulés de l'année du jardin, 0 à 12. */
			mois: number;
			/** Anniversaire qui permet le prochain geste. */
			prochain: string;
			/** L'année est accomplie : le jardin attend le geste. */
			attente: boolean;
			/** Année civile du dernier renouvellement, qu'on peut annuler. */
			dernier?: number;
	  };

const valeur = (c: CarnetDuJardin | undefined, cle: string) => c?.reponses[cle]?.v || undefined;

/** Où en est le jardin un jour donné. Fonction pure : même carnet, même jour, même jardin. */
export function etatDuJardin(c: CarnetDuJardin | undefined, aujourdhui: string): EtatDuJardin {
	const date = valeur(c, 'date');
	if (lisible(date) && date <= aujourdhui) {
		const faites = Object.entries(c!.reponses)
			.filter(([k, r]) => k.startsWith('renouvelee:') && r.v === 'oui')
			.map(([k]) => Number(k.slice('renouvelee:'.length)))
			// une date corrigée depuis : un renouvellement d'avant la consécration ne compte pas, sans être effacé
			.filter((an) => an > Number(date.slice(0, 4)) && anniversaire(date, an) <= aujourdhui)
			.sort((a, b) => a - b);
		const dernier = faites.at(-1);
		const debut = dernier ? anniversaire(date, dernier) : date;
		const prochain = anniversaire(date, Number(debut.slice(0, 4)) + 1);
		const annee = faites.length + 1;
		const attente = aujourdhui >= prochain;
		return {
			phase: 'jardin',
			date,
			annee,
			tour: Math.min(2, Math.floor((annee - 1) / 3)),
			voie: (annee - 1) % 3,
			mois: attente ? 12 : Math.min(11, moisEcoules(debut, aujourdhui)),
			prochain,
			attente,
			...(dernier && { dernier })
		};
	}
	const prevue = valeur(c, 'prevue');
	if (lisible(prevue)) {
		const dans = ecart(aujourdhui, prevue);
		return { phase: 'preparation', prevue, dans, rang: dans >= 1 && dans <= JOURS_DE_PREPARATION ? JOURS_DE_PREPARATION + 1 - dans : 0 };
	}
	return { phase: 'seuil' };
}

/** Mois du dessin (0 avant la consécration, 108 après neuf ans). Le premier jour montre déjà l'arbre planté. */
export const moisDuDessin = (e: EtatDuJardin): number =>
	e.phase === 'jardin' ? Math.max(0.5, Math.min(108, (e.annee - 1) * 12 + e.mois)) : 0;

// ---- les trente-trois jours et le renouvellement, à la date de la personne ----

/** Mêmes clés que dans programme.json › plan, sans année : ces deux pratiques se calculent, elles ne sont pas en base. */
export const PREPARATION = 'plan:preparation-a-la-consecration-de-montfort';
export const CONSECRATION = 'plan:consecration-a-jesus-par-marie-renouvellement';
export const suitLeJardin = (id: string): boolean => id === PREPARATION || id === CONSECRATION;

/** Leurs titres, pour ce qu'on y a coché, même quand la date a été retirée du jardin depuis. */
export const titresDuJardin = (pratiques: Pick<Pratique, 'id' | 'titre'>[]): [string, string][] =>
	pratiques.map((p): [string, string] => [p.id.replace(/^plan:\d{4}:/, 'plan:'), p.titre]).filter(([id]) => suitLeJardin(id));

/**
 * Le plan de l'année inscrit la préparation et le renouvellement aux mêmes jours pour tous. Pour qui a donné sa date au
 * jardin, ils suivent cette date. Rien n'est écrit en base. Gardent leurs jours : ce que l'utilisateur a modifié, masqué ou
 * jeté, une série passée, une série déjà cochée.
 */
export function pratiquesDuJardin(
	pratiques: Pratique[],
	c: CarnetDuJardin | undefined,
	faits: Pick<Fait, 'pratiqueId'>[],
	aujourdhui: string
): Pratique[] {
	const date = valeur(c, 'date');
	const prevue = valeur(c, 'prevue');
	const faite = lisible(date) ? date : undefined;
	const jourChoisi = faite ?? (lisible(prevue) ? prevue : undefined);
	if (!jourChoisi) return pratiques;
	const coches = new Set(faits.map((f) => f.pratiqueId));
	const [, mois, j] = jourChoisi.split('-').map(Number);
	let out = pratiques;
	for (const id of [PREPARATION, CONSECRATION]) {
		const livrees = pratiques.filter((p) => p.id.replace(/^plan:\d{4}:/, 'plan:') === id).sort((a, b) => a.id.localeCompare(b.id));
		const modele = livrees.at(-1);
		if (!modele || !modele.active || modele.supprimeLe || !fidele(modele)) continue;
		const garde = (p: Pratique) => {
			if (!fidele(p) || coches.has(p.id) || p.regle.genre !== 'consecutifs') return true;
			return plus(p.regle.debut, p.regle.nombre - 1) < aujourdhui;
		};
		const retirees = new Set(livrees.filter((p) => !garde(p)).map((p) => p.id));
		out = out.filter((p) => !retirees.has(p.id));
		if (id === PREPARATION && valeur(c, 'preparation') === 'non') continue;
		const { original: _o, ...base } = modele;
		const nombre = id === PREPARATION ? JOURS_DE_PREPARATION : 1;
		out = [
			...out,
			{
				...base,
				id,
				...(id === CONSECRATION && !faite && { titre: 'Consécration à Jésus par Marie' }),
				regle: !faite
					? { genre: 'consecutifs', nombre, jourSemaine: null, debut: id === PREPARATION ? plus(jourChoisi, -nombre) : jourChoisi }
					: id === PREPARATION
						? { genre: 'avant_fete', nombre, jourSemaine: null, mois, jour: j }
						: { genre: 'fixe', mois, jour: j }
			}
		];
	}
	return out;
}

/** Les pratiques de la base, avec celles du jardin à leur date : à lire partout où l'on montre des pratiques. */
export async function lirePratiques(): Promise<Pratique[]> {
	const [pratiques, carnet] = await Promise.all([db.pratiques.toArray(), lireJardin()]);
	if (!carnet) return pratiques;
	const ids = pratiques.filter((p) => /^plan:\d{4}:(preparation-a-la-consecration|consecration-a-jesus)/.test(p.id)).map((p) => p.id);
	const faits = await db.faits.where('pratiqueId').anyOf(ids).toArray();
	return pratiquesDuJardin(pratiques, carnet, faits, versIso(new Date()));
}
export const lirePratique = async (id: string): Promise<Pratique | undefined> =>
	suitLeJardin(id) ? (await lirePratiques()).find((p) => p.id === id) : db.pratiques.get(id);

// ---- écriture ----

export async function lireJardin(): Promise<CarnetDuJardin | undefined> {
	return (await db.meta.get(META_JARDIN))?.valeur as CarnetDuJardin | undefined;
}

/** Écrit une ou plusieurs clés ensemble ; `null` l'efface en gardant sa date, pour l'emporter sur un autre appareil. */
export async function noter(valeurs: Record<string, string | null>, maintenant = new Date()): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		const c = await lireJardin();
		const le = maintenant.toISOString();
		const nouvelles: Record<string, Reponse> = Object.fromEntries(Object.entries(valeurs).map(([k, v]) => [k, { v: v ?? '', le }]));
		await db.meta.put({ cle: META_JARDIN, valeur: { ...c, date: le, reponses: { ...c?.reponses, ...nouvelles } } });
	});
}

/** « J'ai fait ma consécration » : toujours un geste, jamais une conséquence du calendrier. */
export const consacrer = (date: string) => noter({ date, prevue: null });
export const prevoir = (date: string | null) => noter({ prevue: date });

/** « J'ai renouvelé ma consécration » : pour le dernier anniversaire, même en retard. Sans effet si rien n'est attendu. */
export async function renouveler(aujourdhui: string): Promise<void> {
	const e = etatDuJardin(await lireJardin(), aujourdhui);
	if (e.phase !== 'jardin' || !e.attente) return;
	await noter({ [`renouvelee:${dernierAnniversaire(e.date, aujourdhui).slice(0, 4)}`]: 'oui' });
}
export const annulerRenouvellement = (an: number) => noter({ [`renouvelee:${an}`]: null });
