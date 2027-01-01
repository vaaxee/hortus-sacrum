/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : ce que l'utilisateur dit porter ou vouloir, gardé dans
 * `meta['profil-reponses']` (collection « reglages » du compte) et fourni à `journee()` par `Contexte.reponses`, pour
 * les conditions `Quand.reponses`. Une réponse ne vaut qu'à partir du jour où elle est donnée : les jours d'avant se
 * recalculent sans elle (Historique). Effacer une réponse n'écrit rien d'autre : la journée redevient celle de tous.
 */
import { iso } from './calendrier.ts';
import { CLE_TEMPS, ECARTES, estUnChoix, niveauDe, type Reponses } from './choix.ts';
import { db } from './db.ts';
import { avecRecollection, estDeLaRecollection } from './recollection.ts';
import { departDesQuatre, seuilHabituel } from './seuil.ts';

export const META_REPONSES = 'profil-reponses';
/** Carnet du jardin (jardin.ts), de la même forme. */
export const META_JARDIN = 'jardin';
/** Réglages réunis clé par clé (fusionnerReponses), à chaque rencontre de deux appareils ou d'une copie. */
export const REPONSES_REUNIES: readonly string[] = [META_REPONSES, META_JARDIN];

export interface Reponse {
	/** Valeur : impose, porte, oui, non, inconnu… */
	v: string;
	/** Instant de la réponse (ISO) : départage deux appareils, et borne les jours où elle vaut. */
	le: string;
	/** Cases, temps (choix.ts) et récollection : ce qui valait avant, du plus récent au plus ancien. Un jour passé garde ainsi les siens. */
	avant?: Dite[];
}
type Dite = { v: string; le: string };

export interface ProfilReponses {
	/** Dernière écriture (synchronisation : le plus récent l'emporte). */
	date: string;
	/** Le parcours de première ouverture a été commencé, fini ou remis à plus tard, sur cet appareil ou un autre du compte. */
	vu?: boolean;
	/** Nombre de questions passées (répondues ou non) : le parcours se reprend à la suivante. */
	etape?: number;
	reponses: Record<string, Reponse>;
}

/**
 * Les réponses qui valent un jour donné (AAAA-MM-JJ) : celles données ce jour-là ou avant, et la récollection qu'elles
 * mettent à ce jour (recollection.ts). Rien si aucune ne vaut.
 */
export function reponsesDu(p: ProfilReponses | undefined | null, date: string): Record<string, string> | undefined {
	const out: Record<string, string> = {};
	for (const [k, r] of Object.entries(p?.reponses ?? {})) {
		const v = r && [r, ...(r.avant ?? [])].find((x) => jourDe(x.le) <= date)?.v;
		if (v) out[k] = v;
	}
	return Object.keys(out).length ? avecRecollection(date, out) : undefined;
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

/** Jour civil, à l'heure de l'appareil, d'un instant ISO ; une date illisible vaut depuis toujours. */
function jourDe(le: string): string {
	const d = new Date(le);
	return Number.isNaN(d.getTime()) ? '' : iso(d);
}

/** Les réponses qui gardent ce qui valait avant elles : les autres ne valent que depuis leur date. */
const gardeAvant = (cle: string) => estUnChoix(cle) || estDeLaRecollection(cle);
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
		if (ici && gardeAvant(k)) reponses[k] = enFile([ici, r, ...(ici.avant ?? []), ...(r.avant ?? [])]);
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

/** Enregistre une réponse aussitôt ; `null` l'efface (« non renseigné ») ; inchangée, elle garde sa date. Les écritures se suivent, sans s'écraser. */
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
			return avant && gardeAvant(k) ? enFile([x, avant, ...(avant.avant ?? [])]) : x;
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
