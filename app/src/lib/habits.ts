/**
 * Habit propre des grandes fêtes (docs/conception/HABITS_DE_FETE_2026-12-28.md) — MAQUETTE, non activée.
 * Table livrée : data/programme/habits.json ; conditions : le vocabulaire `Quand` du programme, évalué par `vaut()`.
 * L'habit se calcule à partir du jour liturgique ; il ne change ni la journée, ni les textes, ni les réglages : il pose
 * `data-fete` sur <html>, et lib/design/habits.css ne redéfinit que des jetons `--hs-*` et des ornements.
 */
import { writable } from 'svelte/store';
import type { Quand } from './programme/types.ts';
import { vaut, type JourDuProgramme } from './programme/quand.ts';

/** Habits dessinés dans l'app (habits.css, Ornement.svelte). */
export const DESSINS = ['noel', 'paques', 'assomption'] as const;
export type Dessin = (typeof DESSINS)[number];

export interface Habit {
	id: string;
	nom: string;
	quand: Quand;
	/** Jours où l'habit est gardé après la fête (octave). */
	octave?: Quand;
	/** Sans dessin, la fête garde l'ornement gradué de sa solennité. */
	dessin?: Dessin;
}
export interface DonneesHabits {
	habits: Habit[];
}

/** La fête de la table que ce jour célèbre (ou dont il garde l'octave) ; la première qui vaut. */
export const feteDuJour = (d: DonneesHabits, j: JourDuProgramme): Habit | undefined =>
	d.habits.find((h) => vaut(h.quand, j) || (h.octave !== undefined && vaut(h.octave, j)));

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

/** L'habit porté par l'app en ce moment (lu par le bandeau du haut et les ornements). */
export const habit = writable<Dessin | null>(null);
habit.subscribe((h) => {
	if (typeof document === 'undefined') return;
	if (h) document.documentElement.dataset.fete = h;
	else delete document.documentElement.dataset.fete;
});

const APERCU = 'hs-habit-apercu';
/**
 * Aperçu des maquettes : « ?habit=noel » (ou paques, assomption) habille l'app jusqu'à la fermeture de l'onglet ;
 * « ?habit=jour » applique la table au jour montré ; « ?habit=aucun » l'ôte. Sans ce paramètre, rien ne change.
 */
export function apercuDemande(url: URL): Dessin | 'jour' | null {
	let v: string | null = url.searchParams.get('habit');
	try {
		if (v) sessionStorage.setItem(APERCU, v);
		else v = sessionStorage.getItem(APERCU);
	} catch {
		/* stockage indisponible : l'aperçu ne tient que sur cette page */
	}
	if (v === 'jour') return 'jour';
	return (DESSINS as readonly string[]).includes(v ?? '') ? (v as Dessin) : null;
}
