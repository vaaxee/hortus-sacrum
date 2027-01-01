/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : ce que l'utilisateur dit porter ou vouloir, gardé dans
 * `meta['profil-reponses']` (collection « reglages » du compte) et fourni à `journee()` par `Contexte.reponses`, pour
 * les conditions `Quand.reponses`. Une réponse ne vaut qu'à partir du jour où elle est donnée : les jours d'avant se
 * recalculent sans elle (Historique). Effacer une réponse n'écrit rien d'autre : la journée redevient celle de tous.
 */
import { iso } from './calendrier.ts';
import { CLE_TEMPS, ECARTES, estUnChoix, niveauDe, rangDuNiveau, type Reponses } from './choix.ts';
import { db } from './db.ts';
import { ORDRE_RANG } from './rangs.ts';
import { commenceParLEssentiel, departDesQuatre, seuilDuJourSeul, seuilHabituel, seuilSansChoixDuJour } from './seuil.ts';
import type { Rang } from './types.ts';

export const META_REPONSES = 'profil-reponses';

export interface Reponse {
	/** Valeur : impose, porte, oui, non, inconnu… */
	v: string;
	/** Instant de la réponse (ISO) : départage deux appareils, et borne les jours où elle vaut. */
	le: string;
	/** Cases et temps (choix.ts) : ce qui valait avant, du plus récent au plus ancien. Un jour passé garde ainsi sa liste. */
	avant?: { v: string; le: string }[];
}

export interface ProfilReponses {
	/** Dernière écriture (synchronisation : le plus récent l'emporte). */
	date: string;
	/** Le parcours de première ouverture a été commencé, fini ou remis à plus tard, sur cet appareil ou un autre du compte. */
	vu?: boolean;
	/** Nombre de questions passées (répondues ou non) : le parcours se reprend à la suivante. */
	etape?: number;
	reponses: Record<string, Reponse>;
}

/** Les réponses qui valent un jour donné (AAAA-MM-JJ) : celles données ce jour-là ou avant. Rien si aucune ne vaut. */
export function reponsesDu(p: ProfilReponses | undefined | null, date: string): Record<string, string> | undefined {
	const out: Record<string, string> = {};
	for (const [k, r] of Object.entries(p?.reponses ?? {})) {
		const v = r && [r, ...(r.avant ?? [])].find((x) => jourDe(x.le) <= date)?.v;
		if (v) out[k] = v;
	}
	return Object.keys(out).length ? out : undefined;
}

/**
 * Qui a passé le questionnaire sur une app neuve commence par les quatre, jusqu'au jour où il choisit son temps (seuil.ts) :
 * les jours d'avant ce choix restent ceux des quatre.
 */
export function duDepart(p: ProfilReponses | undefined | null, date: string): Reponses {
	if (!departDesQuatre() || niveauDe(reponsesDu(p, date))) return {};
	return p?.reponses?.[CLE_TEMPS] || seuilHabituel() === null ? ECARTES.essentiel : {};
}

/** Les réponses qui valent un jour donné, celles du départ comprises : ce que reçoit `journee()`. */
export function reponsesDuJour(p: ProfilReponses | undefined | null, date: string): Reponses | undefined {
	const r = { ...duDepart(p, date), ...reponsesDu(p, date) };
	return Object.keys(r).length ? r : undefined;
}

/**
 * Le rang qui valait un jour passé, pour l'Historique : le temps choisi alors, jamais celui d'après. Un jour allégé reste allégé ;
 * « Tout afficher », lui, n'engage à rien.
 */
export function seuilVecu(p: ProfilReponses | undefined | null, date: string): Rang {
	const n = niveauDe(reponsesDu(p, date));
	const avantLeTemps = (): Rang => (commenceParLEssentiel() ? 'praecipua' : 'supererogatoria');
	const habituel = n ? rangDuNiveau(n) : p?.reponses?.[CLE_TEMPS] ? avantLeTemps() : seuilSansChoixDuJour();
	const duJour = seuilDuJourSeul(date);
	return duJour && ORDRE_RANG[duJour] < ORDRE_RANG[habituel] ? duJour : habituel;
}

/** Jour civil, à l'heure de l'appareil, d'un instant ISO ; une date illisible vaut depuis toujours. */
function jourDe(le: string): string {
	const d = new Date(le);
	return Number.isNaN(d.getTime()) ? '' : iso(d);
}

type Dite = { v: string; le: string };
const AVANT = 12;
/** Une réponse et celles d'avant elle : une par jour (la dernière du jour), sans répétition, douze au plus. */
function enFile(dites: Dite[]): Reponse {
	const [tete, ...reste] = [...dites].sort((a, b) => instant(b.le) - instant(a.le)).map(({ v, le }) => ({ v, le }));
	const avant: Dite[] = [];
	let jour = jourDe(tete.le);
	for (const x of reste) {
		if (jourDe(x.le) === jour) continue;
		jour = jourDe(x.le);
		const dernier = avant.at(-1);
		if (dernier?.v === x.v) dernier.le = x.le;
		else avant.push(x);
	}
	return { ...tete, ...(avant.length && { avant: avant.slice(0, AVANT) }) };
}

/**
 * Deux jeux de réponses (cet appareil et le compte) réunis réponse par réponse : la plus récente l'emporte. Une réponse
 * effacée garde sa date avec une valeur vide, pour l'emporter sur une plus ancienne.
 */
export function fusionnerReponses(a: ProfilReponses | undefined, b: ProfilReponses | undefined): ProfilReponses | undefined {
	if (!a || !b) return a ?? b;
	const reponses: Record<string, Reponse> = { ...a.reponses };
	for (const [k, r] of Object.entries(b.reponses ?? {})) {
		const ici = reponses[k];
		if (ici && estUnChoix(k)) reponses[k] = enFile([ici, r, ...(ici.avant ?? []), ...(r.avant ?? [])]);
		else if (!ici || instant(r.le) > instant(ici.le)) reponses[k] = r;
	}
	const recent = instant(a.date) >= instant(b.date) ? a : b;
	const etape = Math.max(a.etape ?? 0, b.etape ?? 0);
	return { date: recent.date, ...((a.vu || b.vu) && { vu: true }), ...(etape && { etape }), reponses };
}
const instant = (d: string) => new Date(d).getTime() || 0;

export async function lireReponses(): Promise<ProfilReponses | undefined> {
	return (await db.meta.get(META_REPONSES))?.valeur as ProfilReponses | undefined;
}

/** Enregistre une réponse aussitôt ; `null` l'efface (« non renseigné »). Les écritures se suivent, sans s'écraser. */
let file: Promise<unknown> = Promise.resolve();
export const repondre = (cle: string, v: string | null, maintenant = new Date()): Promise<void> =>
	repondreTout({ [cle]: v }, false, maintenant);
/**
 * Plusieurs réponses en une écriture ; ce qui ne change pas garde sa date, sauf `redire` : un choix entier, redit en bloc,
 * doit l'emporter partout sur celui d'un autre appareil.
 */
export function repondreTout(dites: Record<string, string | null>, redire = false, maintenant = new Date()): Promise<void> {
	const suite = file.then(async () => {
		const p = await lireReponses();
		const le = maintenant.toISOString();
		const neuves = Object.entries(dites).filter(([k, v]) => redire || (p?.reponses?.[k]?.v ?? '') !== (v ?? ''));
		if (!neuves.length) return;
		const neuve = (k: string, x: Dite) => {
			const avant = p?.reponses?.[k];
			return avant && estUnChoix(k) ? enFile([x, avant, ...(avant.avant ?? [])]) : x;
		};
		const reponses = { ...p?.reponses, ...Object.fromEntries(neuves.map(([k, v]) => [k, neuve(k, { v: v ?? '', le })])) };
		await db.meta.put({ cle: META_REPONSES, valeur: { ...p, date: le, reponses } });
	});
	file = suite.catch(() => {});
	return suite;
}

/** Note où en est le parcours de première ouverture, sans toucher aux réponses : « Passer » n'en écrit aucune. */
export function noterParcours(ou: { vu?: true; etape?: number }, maintenant = new Date()): Promise<void> {
	const suite = file.then(async () => {
		const p = await lireReponses();
		const etape = Math.max(p?.etape ?? 0, ou.etape ?? 0);
		if ((!ou.vu || p?.vu) && etape === (p?.etape ?? 0)) return;
		await db.meta.put({
			cle: META_REPONSES,
			valeur: {
				...p,
				date: maintenant.toISOString(),
				...((ou.vu || p?.vu) && { vu: true }),
				...(etape && { etape }),
				reponses: { ...p?.reponses }
			}
		});
	});
	file = suite.catch(() => {});
	return suite;
}
