/**
 * Règles de rencontre entre ce que l'app livre, ce que l'utilisateur a changé et ce que garde son compte (sync.ts).
 *   - Un objet livré et jamais touché n'est pas une donnée de l'utilisateur : il ne part pas au serveur, et une vieille
 *     copie revenue du compte ne remplace pas la livraison, qui peut être plus récente.
 *   - Un objet livré dont seuls le favori, le classement ou la corbeille ont changé garde le texte livré ici, et prend ces
 *     seuls champs.
 *   - Un objet modifié ou créé par l'utilisateur est repris tel quel.
 * Fonctions pures.
 */
import { CLES_DES_SACREMENTS } from './dates-profil.ts';
import { estModifie, fidele, pareil } from './db.ts';
import { reunirCombats } from './examen/carnet.ts';
import { fondre, noteLibre } from './notes-libres.ts';
import { DEPART, RETIRES } from './seed.ts';
import type { Base, ElementRoue, Pratique } from './types.ts';

export type Ligne = Record<string, unknown>;

/** Champs que l'utilisateur règle sans modifier le texte livré. */
const HORS_TEXTE = ['favori', 'etiquettes', 'dimensions', 'supprimeLe'] as const;
const LIVRABLES = ['textes', 'pratiques', 'liste'];

/** Objet venu d'une livraison de l'app (livret, sources, plan, roues). */
export const livre = (collection: string, o: Ligne): boolean =>
	LIVRABLES.includes(collection) && o.origine !== 'personnel' && typeof o.original === 'string';

const sansFavori = (o: Ligne) => {
	const { favori: _f, ...reste } = o;
	return reste;
};
/** Le contenu livré a été réécrit (le favori et le rang dans la liste ne comptent pas). */
export function reecrit(o: Ligne): boolean {
	if (!estModifie(o as unknown as Base)) return false;
	// le favori peut figurer dans l'original : une correction livrée l'y a recopié
	const original = JSON.stringify(sansFavori(JSON.parse(o.original as string)));
	return estModifie({ ...sansFavori(o), original } as unknown as Base);
}

/** L'utilisateur y a mis la main : à garder dans son compte. */
export function touche(collection: string, o: Ligne): boolean {
	if (!livre(collection, o)) return true;
	if (collection === 'liste' ? !fidele(o as unknown as Base) : reecrit(o)) return true;
	return HORS_TEXTE.some((k) => o[k] !== undefined && !(k === 'supprimeLe' && RETIRES.has(String(o.id))));
}

/** Instant d'une date ISO, quelle que soit son écriture (« Z » ici, « +00:00 » au serveur) ; 0 si elle manque. */
export const instant = (d: unknown): number => Date.parse(String(d)) || 0;
export const estDepart = (d: unknown): boolean => instant(d) <= instant(DEPART);

/** Dernière date que l'objet porte lui-même. */
export function dateDe(o: Ligne): string {
	const d = String(o.modifieLe ?? o.horodatage ?? o.date ?? '');
	const c = o.supprimeLe as string | undefined;
	const x = c && instant(c) > instant(d) ? c : d;
	return instant(x) ? new Date(instant(x)).toISOString() : DEPART;
}

/** Les réglages hors texte de `source` posés sur `base` ; `seulementPresents` : ceux qu'elle n'a pas restent. */
function poser(base: Ligne, source: Ligne, seulementPresents = false): Ligne {
	const x = { ...base };
	for (const k of HORS_TEXTE) {
		if (source[k] !== undefined) x[k] = source[k];
		else if (!seulementPresents) delete x[k];
	}
	return x;
}

/** Une roue réécrite avant la livraison d'une lecture ou d'une prière sur ses éléments les reçoit ; un lien retiré, non. */
function completerRoue(distant: Ligne, local: Ligne | undefined): Ligne {
	const [d, l] = [distant, local] as unknown as (Pratique | undefined)[];
	if (!d?.elements || !l?.elements) return distant;
	const avant = (JSON.parse(d.original ?? '{}') as Partial<Pratique>).elements;
	const elements = d.elements.map((e, k) => {
		const x: ElementRoue = { ...e };
		for (const c of ['lecture', 'texte'] as const)
			if (!x[c] && l.elements![k]?.fr === x.fr && l.elements![k][c] && !avant?.[k]?.[c]) x[c] = l.elements![k][c];
		return x;
	});
	return { ...distant, elements, textes: [...new Set([...d.textes, ...elements.flatMap((e) => e.texte ?? [])])] };
}

/** Ce que la base doit contenir quand le compte apporte `distant` et que rien n'attend ici ; null : ne rien changer. */
export function adopter(collection: string, local: Ligne | undefined, distant: Ligne, modifieLe: string): Ligne | null {
	if (!livre(collection, distant) || collection === 'liste') return distant;
	if (reecrit(distant)) return completerRoue(distant, local);
	const ancienne = estDepart(modifieLe) && !touche(collection, distant);
	if (!local) return RETIRES.has(String(distant.id)) && (ancienne || distant.supprimeLe) ? null : distant;
	if (ancienne) return null;
	// l'original a été restauré sur un autre appareil : les réécritures d'ici s'effacent
	if (reecrit(local)) return distant;
	return poser(local, distant);
}

/**
 * Première rencontre d'un compte avec des données faites ici avant de se connecter. Rien ne se perd : `garde` est ce qui
 * reste, `ecarte` la version perdante, à mettre dans l'historique.
 */
export function fusionner(collection: string, local: Ligne, distant: Ligne, localPlusRecent: boolean): { garde: Ligne; ecarte?: Ligne } {
	const [recent, ancien] = localPlusRecent ? [local, distant] : [distant, local];
	if (collection === 'examens') return { garde: reunirCombats(recent as never, ancien as never) as never };
	if (collection === 'programme') return { garde: { ...ancien, ...recent } };
	if (livre(collection, distant) && livre(collection, local) && collection !== 'liste') {
		const [l, d] = [reecrit(local), reecrit(distant)];
		// touché ici en dernier : il sort de la corbeille du compte, et garde son texte d'ici
		if (!d) return { garde: poser(local, { ...distant, supprimeLe: undefined, ...local }, true) };
		if (!l) return { garde: poser(completerRoue(distant, local), local, true) };
	}
	if (collection === 'notes' && noteLibre(local.id)) {
		const corps = fondre(String(distant.corps ?? ''), String(local.corps ?? ''));
		return { garde: corps === String(distant.corps ?? '').trim() ? distant : { ...recent, corps } };
	}
	return pareil(local, distant) ? { garde: distant } : { garde: recent, ecarte: ancien };
}

/** Fêtes en double après une première connexion : une seule ligne par sacrement (la plus récente), une seule par saint ou date identiques. */
export function fetesEnDouble(fetes: Ligne[]): string[] {
	const vues = new Set<string>();
	const doubles: string[] = [];
	for (const f of fetes.filter((x) => !x.supprimeLe).sort((a, b) => instant(b.modifieLe) - instant(a.modifieLe))) {
		const cle = CLES_DES_SACREMENTS.includes(String(f.profil))
			? String(f.profil)
			: JSON.stringify([f.profil, f.genre, String(f.titre).trim().toLowerCase(), f.mois, f.jour, f.annee]);
		if (vues.has(cle)) doubles.push(String(f.id));
		else vues.add(cle);
	}
	return doubles;
}
