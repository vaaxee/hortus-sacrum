/**
 * La grande bibliothèque (docs/conception/GRANDE_BIBLIOTHEQUE.md) : des livres spirituels anciens, lus en entier, à part de la
 * liste du jour. Données `data/livres` : un index léger (`index.json`, toujours sur l'appareil) et un fichier par livre, pris
 * seulement quand l'utilisateur le demande, puis lisible sans réseau (cache `hortus-donnees` du service worker).
 *
 * Marque-page : meta « marque-livres » = { livre: { cle, le } }, dernier chapitre ouvert de chaque livre. « Un passage par jour »
 * (facultatif) : meta « passage-livre » = { livre, depuis } ; les passages se suivent de jour en jour, sans rien compter.
 */
import { db } from './db.ts';

export interface EntreeChapitre {
	cle: string;
	titre: string;
	/** Numéro imprimé du chapitre dans sa partie ; absent pour une prière ou un avis sans numéro. */
	numero?: number;
}
export interface Partie {
	titre: string;
	sousTitre?: string;
	chapitres: EntreeChapitre[];
}
export interface SourceLivre {
	ouvrage: string;
	edition: string;
	url: string;
	approbation?: string;
	relecture: string;
}
export interface FicheLivre {
	id: string;
	titre: string;
	auteur: string;
	traducteur?: string;
	/** Ce que le téléchargement pèse, compressé, en kilo-octets. */
	ko: number;
	source: SourceLivre;
	parties: Partie[];
}
export interface IndexLivres {
	note: string;
	livres: FicheLivre[];
}
export interface Chapitre {
	cle: string;
	corps: string;
	/** Réflexion jointe par l'édition, avec son auteur tel qu'il est imprimé. */
	reflexion?: string;
	pages: [number, number];
}
export interface Livre {
	id: string;
	revision: number;
	chapitres: Chapitre[];
}
export interface MarqueLivre {
	cle: string;
	/** Instant de la dernière ouverture (ISO). */
	le: string;
}
export type MarquesLivres = Record<string, MarqueLivre>;
export interface PassageChoisi {
	livre: string;
	/** Premier jour (AAAA-MM-JJ) : il reçoit le premier passage. */
	depuis: string;
}
export interface Passage {
	cle: string;
	corps: string;
}

export const META_MARQUES = 'marque-livres';
export const META_PASSAGE = 'passage-livre';
/** Le même cache que le service worker (service-worker.ts). */
const DONNEES = 'hortus-donnees';
const chemin = (id: string) => `/data/livres/${id}.json`;

let index: Promise<IndexLivres | null> | undefined;
export const chargerIndexLivres = (): Promise<IndexLivres | null> =>
	(index ??= fetch(chemin('index'))
		.then((r) => (r.ok ? (r.json() as Promise<IndexLivres>) : null))
		.catch(() => null)
		.then((x) => (x || (index = undefined), x)));

const ouvrirCache = async () => (typeof caches === 'undefined' ? null : await caches.open(DONNEES));

/** Livres déjà sur l'appareil. */
export async function livresGardes(ids: string[]): Promise<string[]> {
	const c = await ouvrirCache();
	if (!c) return [];
	const la = await Promise.all(ids.map((id) => c.match(chemin(id))));
	return ids.filter((_, i) => la[i]);
}

const lus = new Map<string, Livre>();
/** Le livre, s'il est sur l'appareil ; sinon null : rien ne se télécharge sans qu'on l'ait demandé. */
export async function ouvrirLivre(id: string): Promise<Livre | null> {
	const c = await ouvrirCache();
	if (c && !(await c.match(chemin(id)))) return null;
	if (!lus.has(id)) {
		const rep = c ? await fetch(chemin(id)).catch(() => null) : null;
		if (!rep?.ok) return null;
		lus.set(id, (await rep.json()) as Livre);
	}
	return lus.get(id)!;
}

/** « Télécharger » : le livre est gardé sur l'appareil. Faux si le réseau ou la place manque. */
export async function telecharger(id: string): Promise<boolean> {
	try {
		const rep = await fetch(chemin(id));
		if (!rep.ok) return false;
		await (await ouvrirCache())?.put(chemin(id), rep.clone());
		lus.set(id, (await rep.json()) as Livre);
		return true;
	} catch {
		return false;
	}
}

/** Le livre quitte l'appareil ; son marque-page reste. */
export async function retirer(id: string): Promise<void> {
	lus.delete(id);
	await (await ouvrirCache())?.delete(chemin(id));
}

export const chapitresDe = (f: FicheLivre): EntreeChapitre[] => f.parties.flatMap((p) => p.chapitres);

export function voisinsDe(f: FicheLivre, cle: string): { avant?: EntreeChapitre; apres?: EntreeChapitre } {
	const c = chapitresDe(f);
	const i = c.findIndex((x) => x.cle === cle);
	return i < 0 ? {} : { avant: c[i - 1], apres: c[i + 1] };
}

export const ROMAINS = (n: number): string => {
	let r = '';
	for (const [v, s] of [
		[100, 'C'],
		[90, 'XC'],
		[50, 'L'],
		[40, 'XL'],
		[10, 'X'],
		[9, 'IX'],
		[5, 'V'],
		[4, 'IV'],
		[1, 'I']
	] as const)
		for (; n >= v; n -= v) r += s;
	return r;
};
/** « Livre premier, chapitre IV » : où l'on en est, en clair. */
export function enClairChapitre(f: FicheLivre, cle: string): string {
	for (const p of f.parties) {
		const c = p.chapitres.find((x) => x.cle === cle);
		if (c) return `${p.titre}, ${c.numero ? `chapitre ${ROMAINS(c.numero)}` : c.titre.charAt(0).toLowerCase() + c.titre.slice(1)}`;
	}
	return '';
}

export async function lireMarques(): Promise<MarquesLivres> {
	return ((await db.meta.get(META_MARQUES))?.valeur as MarquesLivres | undefined) ?? {};
}
export async function marquerPage(livre: string, cle: string, le = new Date()): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		const m = ((await db.meta.get(META_MARQUES))?.valeur as MarquesLivres | undefined) ?? {};
		if (m[livre]?.cle === cle) return;
		await db.meta.put({ cle: META_MARQUES, valeur: { ...m, [livre]: { cle, le: le.toISOString() } } });
	});
}
/** Deux appareils ont chacun leur lecture : pour chaque livre, la page ouverte en dernier l'emporte. */
export function fusionnerMarques(a: MarquesLivres, b: MarquesLivres): MarquesLivres {
	const r = { ...a };
	for (const [k, v] of Object.entries(b)) if (!r[k] || r[k].le < v.le) r[k] = v;
	return r;
}

/** Les passages d'un livre, dans l'ordre : chaque chapitre se coupe aux numéros imprimés (« 2. … »), jamais ailleurs ; un intertitre
 *  placé juste avant un numéro ouvre le passage avec lui. */
export function passagesDe(l: Livre): Passage[] {
	return l.chapitres.flatMap(({ cle, corps }) => {
		const r: Passage[] = [];
		const alineas = corps.split(/\n{2,}/);
		const numero = (p = '') => /^\d+\. /.test(p);
		alineas.forEach((p, i) => {
			const ouvre = numero(p) ? !alineas[i - 1]?.startsWith('### ') : p.startsWith('### ') && numero(alineas[i + 1]);
			if (!r.length || ouvre) r.push({ cle, corps: p });
			else r[r.length - 1].corps += `\n\n${p}`;
		});
		return r;
	});
}
/** Rang du passage d'une date : un par jour depuis le choix ; le livre fini, il recommence. */
export function rangDuPassage(depuis: string, date: string, total: number): number {
	const jours = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${depuis}T12:00:00Z`)) / 86_400_000);
	return ((jours % total) + total) % total;
}
export async function lirePassage(): Promise<PassageChoisi | undefined> {
	return (await db.meta.get(META_PASSAGE))?.valeur as PassageChoisi | undefined;
}
export async function choisirPassage(livre: string | null, date: string): Promise<void> {
	if (livre) await db.meta.put({ cle: META_PASSAGE, valeur: { livre, depuis: date } satisfies PassageChoisi });
	else await db.meta.delete(META_PASSAGE);
}
