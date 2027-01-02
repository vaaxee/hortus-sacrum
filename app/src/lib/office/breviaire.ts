/**
 * Bréviaire romain, heures complètes, rubriques d'avant 1955 (REFONTE § 5, lot 9), latin seul.
 * Données produites par engine/office/breviaire.py, qui exécute hors ligne le moteur de Divinum Officium :
 * data/office/breviaire/<AAAA-AAAA>/communs.json (paragraphes communs à plusieurs jours) et MM-JJ.json (plan du jour et
 * paragraphes propres). Les jours sont chargés à la demande (puis gardés par le service worker) ; ce module recompose
 * le texte d'un jour avec un titre de niveau 2 par heure, pour le composant Office (une heure à la fois).
 */

import { get } from 'svelte/store';
import { dansLAnnee } from '../calendrier.ts';
import { memoiresDeFrance, officeAVenir } from '../propre-de-france.ts';
import { chargerMemoires, poserMemoires, type MemoireDeFrance } from './breviaire-france.ts';
import { sansVersetDuPape, siegeVacant } from '../siege-vacant.ts';

export interface CommunsBreviaire {
	titre: string;
	source: { depot: string; commit: string; version: string; langue: string; note: string };
	heures: { cle: string; nom: string; latin: string }[];
	jours: { debut: string; fin: string };
	paragraphes: string[];
}

export interface FichierJour {
	date: string;
	office: string;
	/** Huit heures ; réf. >= 0 : paragraphe commun ; réf. < 0 : propres[-réf - 1]. */
	heures: number[][];
	propres: string[];
}

export interface JourBreviaire {
	date: string;
	/** L'office du jour selon Divinum Officium (« Dominica I Adventus »). */
	office: string;
	/** « ## Matines · Ad Matutinum », puis chaque heure. */
	corps: string;
	/** Mémoires du propre de France ajoutées à ces heures, avec leur livre. */
	deFrance?: MemoireDeFrance[];
}

/** Années liturgiques calculées (année du premier dimanche de l'Avent). */
export const ANNEES_CALCULEES = [2026];

export function paragraphe(c: CommunsBreviaire, j: FichierJour, ref: number): string {
	const p = ref >= 0 ? c.paragraphes[ref] : j.propres[-ref - 1];
	if (p === undefined) throw new Error(`Bréviaire ${j.date} : paragraphe ${ref} introuvable`);
	return p;
}

const heuresDuJour = (c: CommunsBreviaire, j: FichierJour) => c.heures.map((_, i) => (j.heures[i] ?? []).map((r) => paragraphe(c, j, r)));
/** Les huit heures d'un jour ; le Siège tenu pour vacant, sans le verset pour le pape (siege-vacant.ts). */
export function jourDuBreviaire(
	c: CommunsBreviaire,
	j: FichierJour,
	vacant = get(siegeVacant),
	heures = heuresDuJour(c, j)
): JourBreviaire {
	const corps = c.heures.map((h, i) => `## ${h.nom} · ${h.latin}\n\n${heures[i].join('\n\n')}`).join('\n\n');
	return { date: j.date, office: j.office, corps: vacant ? sansVersetDuPape(corps) : corps };
}

export interface LeconsDeMatines {
	nombre: number;
	/** Le livre et le passage de la première, tels que le bréviaire les annonce (« De Isaía Prophéta, Isa 42:1-4 »). */
	premiere: string;
}
/** Les leçons de Matines d'un jour : leur nombre, et l'annonce de la première. */
export function leconsDeMatines(j: JourBreviaire): LeconsDeMatines | null {
	const matines = j.corps.slice(0, j.corps.indexOf('\n## '));
	const lecons = matines.split(/^### /m).filter((s) => /^Lectio \d+/.test(s));
	if (!lecons.length) return null;
	const [, annonce = '', suite = ''] = lecons[0].split('\n').filter((l) => l.trim());
	const passage = /^\[r\](.+)\[\/r\]$/;
	const premiere = passage.test(suite) ? `${annonce}, ${passage.exec(suite)![1]}` : (passage.exec(annonce)?.[1] ?? '');
	return { nombre: lecons.length, premiere };
}

/**
 * L'oraison du jour, telle que Laudes la donne (paragraphe « ### Oratio », après « Orémus. »), conclusion comprise ; sans
 * les versets « Dómine, exáudi » ni les commémoraisons. Un jour de fête d'un saint, c'est la collecte de sa messe : les
 * rubriques font dire à l'office l'oraison de la messe du jour (noms des communs déjà remplis par Divinum Officium).
 */
export function oraisonDe(c: CommunsBreviaire, j: FichierJour): string | null {
	const laudes = j.heures[1] ?? [];
	for (const r of laudes) {
		const p = paragraphe(c, j, r);
		if (!p.startsWith('### Oratio')) continue;
		const lignes = p.split('\n');
		const i = lignes.findIndex((l) => /^Or[ée]mus\.?$/u.test(l.trim()));
		const corps = lignes.slice(i >= 0 ? i + 1 : 1).filter((l) => l.trim() && !/omittitur/u.test(l));
		return corps.length ? corps.join('\n') : null;
	}
	return null;
}

const dossier = (annee: number) => `/data/office/breviaire/${annee}-${annee + 1}`;
const communs = new Map<number, Promise<CommunsBreviaire | null>>();
const lire = <T>(url: string, fetchFn: typeof fetch) =>
	fetchFn(url)
		.then((r) => (r.ok ? (r.json() as Promise<T>) : null))
		.catch(() => null);

export function chargerCommuns(annee: number, fetchFn: typeof fetch = fetch): Promise<CommunsBreviaire | null> {
	if (!communs.has(annee)) {
		const p = lire<CommunsBreviaire>(`${dossier(annee)}/communs.json`, fetchFn);
		communs.set(annee, p);
		// un échec passager (hors ligne) n'est pas gardé : la prochaine demande réessaie
		void p.then((c) => {
			if (!c) communs.delete(annee);
		});
	}
	return communs.get(annee)!;
}

const lendemain = (date: string) => new Date(Date.parse(date + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
/** Les heures livrées suivent le calendrier universel : elles se taisent le jour où la France fait un autre office. */
const enAttente = async (date: string, fetchFn: typeof fetch) => officeAVenir(await dansLAnnee(date, fetchFn));

/** L'office d'un jour (AAAA-MM-JJ), ou null hors des années calculées et quand celui de la France manque encore. */
export async function breviaireDuJour(date: string, fetchFn: typeof fetch = fetch): Promise<JourBreviaire | null> {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (await enAttente(date, fetchFn))) return null;
	for (const annee of ANNEES_CALCULEES) {
		const c = await chargerCommuns(annee, fetchFn);
		if (!c || date < c.jours.debut || date > c.jours.fin) continue;
		const j = await lire<FichierJour>(`${dossier(annee)}/${date.slice(5)}.json`, fetchFn);
		if (!j) return null;
		const [jour, demain] = await Promise.all([dansLAnnee(date, fetchFn), dansLAnnee(lendemain(date), fetchFn)]);
		if (!memoiresDeFrance(jour).length && !memoiresDeFrance(demain).length) return jourDuBreviaire(c, j);
		const { heures, memoires } = poserMemoires(heuresDuJour(c, j), jour, demain, await chargerMemoires(fetchFn));
		return { ...jourDuBreviaire(c, j, undefined, heures), deFrance: memoires };
	}
	return null;
}

/**
 * `breviaireDuJour` n'a rien rendu : est-ce que le jour n'est pas calculé (vrai), ou que son fichier n'a pas pu être lu
 * (faux) ? Le premier dimanche de l'Avent tombe du 27 novembre au 3 décembre.
 */
export async function horsDuBreviaire(date: string, fetchFn: typeof fetch = fetch): Promise<boolean> {
	for (const annee of ANNEES_CALCULEES) {
		if (date < `${annee}-11-27` || date > `${annee + 1}-12-03`) continue;
		const c = await chargerCommuns(annee, fetchFn);
		if (!c || (date >= c.jours.debut && date <= c.jours.fin)) return false;
	}
	return true;
}

/** L'oraison du jour (AAAA-MM-JJ) prise à Laudes, ou null hors des années calculées. */
export async function oraisonDuJour(date: string, fetchFn: typeof fetch = fetch): Promise<string | null> {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (await enAttente(date, fetchFn))) return null;
	for (const annee of ANNEES_CALCULEES) {
		const c = await chargerCommuns(annee, fetchFn);
		if (!c || date < c.jours.debut || date > c.jours.fin) continue;
		const j = await lire<FichierJour>(`${dossier(annee)}/${date.slice(5)}.json`, fetchFn);
		return j ? oraisonDe(c, j) : null;
	}
	return null;
}

/** Précharge les jours qui suivent (le service worker les garde pour la lecture hors ligne). */
export function prechargerSemaine(date: string, jours = 7, fetchFn: typeof fetch = fetch): void {
	const d = new Date(date + 'T12:00:00');
	for (let i = 1; i <= jours; i++) {
		const x = new Date(d.getTime() + i * 864e5).toISOString().slice(0, 10);
		void breviaireDuJour(x, fetchFn);
	}
}
