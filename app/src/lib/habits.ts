/**
 * Habit propre des grandes fêtes (docs/conception/HABITS_DE_FETE_2026-12-28.md).
 * Table livrée : data/programme/habits.json ; conditions : le vocabulaire `Quand` du programme, évalué par `vaut()`.
 * L'habit se calcule à partir du jour liturgique ; il ne change ni la journée, ni les textes, ni les réglages : il pose
 * `data-fete` et les variables de la fête sur <html>, et lib/design/habits.css ne redéfinit que des jetons `--hs-*` et des ornements.
 */
import { get, writable } from 'svelte/store';
import type { Arc } from './design/habits/cadre.ts';
import type { Quand } from './programme/types.ts';
import { vaut, type JourDuProgramme } from './programme/quand.ts';

/** Habits dessinés dans l'app (design/habits/dessins.ts), dans l'ordre de la table. */
export const DESSINS = [
	'immaculee',
	'noel',
	'circoncision',
	'nomdejesus',
	'epiphanie',
	'purification',
	'joseph',
	'paques',
	'ascension',
	'pentecote',
	'fetedieu',
	'sacrecoeur',
	'apotres',
	'transfiguration',
	'assomption',
	'nativite',
	'rosaire',
	'toussaint'
] as const;
export type Dessin = (typeof DESSINS)[number];

export interface Habit {
	id: string;
	nom: string;
	quand: Quand;
	/** Jours où l'habit est gardé après la fête : ceux dont l'office est celui de l'octave. */
	octave?: Quand;
	/** Sans dessin, la fête garde l'ornement gradué de sa solennité. */
	dessin?: Dessin;
}
export interface DonneesHabits {
	habits: Habit[];
}

/** La fête de la table que ce jour célèbre, sinon celle dont il garde l'octave ; la première qui vaut. */
export const feteDuJour = (d: DonneesHabits, j: JourDuProgramme): Habit | undefined =>
	d.habits.find((h) => vaut(h.quand, j)) ?? d.habits.find((h) => h.octave !== undefined && vaut(h.octave, j));

/** L'habit que le jour porte : celui de sa fête, s'il est dessiné ; rien si l'utilisateur a désactivé les habits. */
export function habitDuJour(d: DonneesHabits, j: JourDuProgramme, actif = true): Dessin | null {
	if (!actif) return null;
	const dessin = feteDuJour(d, j)?.dessin;
	return dessin && DESSINS.includes(dessin) ? dessin : null;
}

let donnees: Promise<DonneesHabits | null> | undefined;
export function chargerHabits(fetchFn: typeof fetch = fetch): Promise<DonneesHabits | null> {
	donnees ??= fetchFn('/data/programme/habits.json')
		.then((r) => (r.ok ? (r.json() as Promise<DonneesHabits>) : null))
		.catch(() => null)
		.then((d) => {
			if (!d) donnees = undefined;
			return d;
		});
	return donnees;
}

/** Réglage « Habit des grandes fêtes » : allumé d'office ; éteint, l'app garde son habit de tous les jours. */
export const habitsActifs = writable(true);
const CLE_REGLAGE = 'hs-habits';
/** À appeler une fois au démarrage : relit le réglage, puis habille l'app à chaque changement d'habit. */
export function initialiserHabits() {
	try {
		habitsActifs.set(localStorage.getItem(CLE_REGLAGE) !== 'non');
	} catch {
		/* stockage indisponible */
	}
	return habit.subscribe(habiller);
}
export function reglerHabits(actif: boolean) {
	habitsActifs.set(actif);
	try {
		localStorage.setItem(CLE_REGLAGE, actif ? 'oui' : 'non');
	} catch {
		/* rien à garder */
	}
}

/** L'habit demandé pour l'app en ce moment. */
export const habit = writable<Dessin | null>(null);
/** Ce que l'habit porté donne à dessiner (parement, fleuron, cadre) ; rien tant que son module n'est pas là. */
export interface Parure {
	id: Dessin;
	parement: { l: number; axe: number; svg: string };
	fleuron: string;
	embleme: string;
	cadre: (l: number, h: number, b: number, arc?: Arc) => string;
}
export const parure = writable<Parure | null>(null);

let posees: string[] = [];
async function habiller(h: Dessin | null) {
	const pieces = h && (await import('./design/habits/pieces.ts').catch(() => null));
	// un autre jour a pu être demandé entre-temps
	if (get(habit) !== h) return;
	const html = document.documentElement;
	for (const v of posees) html.style.removeProperty(v);
	posees = [];
	if (!h || !pieces) {
		delete html.dataset.fete;
		return parure.set(null);
	}
	const variables = pieces.variables(h);
	posees = Object.keys(variables);
	for (const [k, v] of Object.entries(variables)) html.style.setProperty(k, v);
	html.dataset.fete = h;
	parure.set({
		id: h,
		parement: pieces.parement(h),
		fleuron: pieces.fleuron(h),
		embleme: pieces.emblemeSeul(h),
		cadre: (l, haut, b, arc) => pieces.cadre(h, l, haut, b, arc)
	});
}

const APERCU = 'hs-habit-apercu';
/**
 * Aperçu : « ?habit=noel » (ou un autre nom de DESSINS) habille l'app jusqu'à la fermeture de l'onglet, « ?habit=aucun » ôte
 * tout habit, « ?habit=jour » rend la main au calendrier.
 */
export function apercuDemande(url: { searchParams: Pick<URLSearchParams, 'get'> }): Dessin | 'aucun' | null {
	let v: string | null = url.searchParams.get('habit');
	try {
		if (v) sessionStorage.setItem(APERCU, v);
		else v = sessionStorage.getItem(APERCU);
	} catch {
		/* stockage indisponible : l'aperçu ne tient que sur cette page */
	}
	return v === 'aucun' || (DESSINS as readonly string[]).includes(v ?? '') ? (v as Dessin | 'aucun') : null;
}
