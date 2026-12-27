/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : ce que l'utilisateur dit porter ou vouloir, gardé dans
 * `meta['profil-reponses']` (collection « reglages » du compte) et fourni à `journee()` par `Contexte.reponses`, pour
 * les conditions `Quand.reponses`. Une réponse ne vaut qu'à partir du jour où elle est donnée : les jours d'avant se
 * recalculent sans elle (Historique). Effacer une réponse n'écrit rien d'autre : la journée redevient celle de tous.
 */
import { iso } from './calendrier.ts';
import { db } from './db.ts';

export const META_REPONSES = 'profil-reponses';

export interface Reponse {
	/** Valeur : impose, porte, oui, non, inconnu… */
	v: string;
	/** Instant de la réponse (ISO) : départage deux appareils, et borne les jours où elle vaut. */
	le: string;
}

export interface ProfilReponses {
	/** Dernière écriture (synchronisation : le plus récent l'emporte). */
	date: string;
	/** Le questionnaire a été vu jusqu'au bout, ou remis à plus tard. */
	vu?: boolean;
	/** Question où le questionnaire s'est arrêté. */
	etape?: number;
	reponses: Record<string, Reponse>;
}

/** Les réponses qui valent un jour donné (AAAA-MM-JJ) : celles données ce jour-là ou avant. Rien si aucune ne vaut. */
export function reponsesDu(p: ProfilReponses | undefined | null, date: string): Record<string, string> | undefined {
	const out: Record<string, string> = {};
	for (const [k, r] of Object.entries(p?.reponses ?? {})) if (r?.v && jourDe(r.le) <= date) out[k] = r.v;
	return Object.keys(out).length ? out : undefined;
}

/** Jour civil, à l'heure de l'appareil, d'un instant ISO ; une date illisible vaut depuis toujours. */
function jourDe(le: string): string {
	const d = new Date(le);
	return Number.isNaN(d.getTime()) ? '' : iso(d);
}

/**
 * Deux jeux de réponses (cet appareil et le compte) réunis réponse par réponse : la plus récente l'emporte. Une réponse
 * effacée garde sa date avec une valeur vide, pour l'emporter sur une plus ancienne.
 */
export function fusionnerReponses(a: ProfilReponses | undefined, b: ProfilReponses | undefined): ProfilReponses | undefined {
	if (!a || !b) return a ?? b;
	const reponses: Record<string, Reponse> = { ...a.reponses };
	for (const [k, r] of Object.entries(b.reponses ?? {})) if (!reponses[k] || instant(r.le) > instant(reponses[k].le)) reponses[k] = r;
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
export function repondre(cle: string, v: string | null, maintenant = new Date()): Promise<void> {
	const suite = file.then(async () => {
		const p = await lireReponses();
		const le = maintenant.toISOString();
		await db.meta.put({ cle: META_REPONSES, valeur: { ...p, date: le, reponses: { ...p?.reponses, [cle]: { v: v ?? '', le } } } });
	});
	file = suite.catch(() => {});
	return suite;
}
