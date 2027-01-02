/**
 * Compte et synchronisation entre appareils.
 *
 * Principe : chaque appareil garde toutes ses données en local (IndexedDB) et fonctionne hors ligne et sans compte.
 * Chaque écriture de l'utilisateur est notée, avec sa date, dans une file d'envoi (« sortie »), connecté ou non. Une
 * synchronisation :
 *   1. reçoit ce qui a changé sur le serveur depuis la dernière fois ;
 *   2. envoie la file d'envoi.
 * Conflits : le plus récent l'emporte, le serveur gardant toujours la dernière version ; sans écriture en attente ici,
 * c'est donc lui qui a raison. Les suppressions se propagent. La version perdante d'un texte va dans l'historique ; deux
 * versions d'une note libre s'ajoutent (notes-libres.ts) ; deux listes se réunissent. Pour distinguer un conflit d'une simple
 * suite, chaque attente retient les versions que le serveur peut avoir et dont elle descend (`connues`).
 *
 * Seul part au serveur ce que l'utilisateur a changé ou créé : les textes livrés jamais touchés n'y vont pas, et une
 * vieille copie revenue du compte ne remplace pas une livraison plus récente (sync-fusion.ts).
 *
 * Le carnet d'examen n'est pas dans la file : il reste sur l'appareil (sync-carnet, plus bas).
 *
 * Première connexion d'un appareil : la base vient peut-être d'être livrée, à l'instant ; elle ne gagne jamais contre le
 * compte. Ce que l'utilisateur y a fait avant de se connecter se fond avec le compte, sans perte.
 */
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import Dexie, { type Table, type Transaction } from 'dexie';
import { get, writable } from 'svelte/store';
import { direction, eglise, lireDirection, reglerBascule, revoirTheme, theme, type Theme } from './apparence.ts';
import { iso } from './calendrier.ts';
import { SUPABASE_CLE, SUPABASE_URL } from './config.ts';
import { contenu, db, mettreALaCorbeille, pareil, sansEnvoi, textesDe, versions } from './db.ts';
import { mettreIntentionDeCote, poserIntentionEnAttente, reprendreBrouillons, reprendreIntentionDeCote } from './brouillons.ts';
import { lireIntentions } from './intentions.ts';
import { habitsActifs } from './habits.ts';
import { franceActive } from './propre-de-france.ts';
import { siegeVacant } from './siege-vacant.ts';
import { reunirCombats } from './examen/carnet.ts';
import * as intime from './intime.ts';
import { fondre, noteLibre } from './notes-libres.ts';
import { META_ARCHIVE, META_BASCULE } from './programme/bascule.ts';
import { planifier as planifierRappels, REGLAGES_DEFAUT } from './rappels.ts';
import { amorcer, DEPART, livrerLaSuite, textesEnRoute, toutEstLa } from './seed.ts';
import { adopter, dateDe, estDepart, fetesEnDouble, fusionner, instant, livre, touche, type Ligne } from './sync-fusion.ts';
import { commenceParLEssentiel, poserDepart } from './seuil.ts';
import { fusionnerMarques, META_MARQUES, type MarquesLivres } from './marques-livres.ts';
import { fusionnerReponses, META_JARDIN, META_REPONSES, REPONSES_REUNIES, type ProfilReponses } from './reponses.ts';
import { LOCAL_DU_COMPTE, META_DU_COMPTE, META_LISTES, META_PERSONNE, lireLocal, poserLocal, propreALAppareil } from './sync-reglages.ts';
import { TABLES } from './types.ts';

export const COLLECTIONS = [
	'textes',
	'pratiques',
	'liste',
	'programme',
	'recueils',
	'meditations',
	'fetes',
	'notes',
	'coches',
	'faits',
	'versions'
] as const;
export type Collection = (typeof COLLECTIONS)[number];
/** Réglages gardés hors des tables (sync-reglages.ts) : documents « meta:<clé> » et « local:<clé> », { valeur }. */
export const REGLAGES = 'reglages';

/** Journaux à clé numérique locale : leur identité commune entre appareils est une clé naturelle. */
const NATURELLES: Partial<Record<string, (o: Ligne) => string>> = {
	coches: (o) => `${o.date}|${o.elementId}|${o.rang}`,
	faits: (o) => `${o.pratiqueId}|${o.date}`,
	versions: (o) => `${o.table}|${o.objetId}|${o.date}`
};
const cle = (c: string, o: Ligne) => NATURELLES[c]?.(o) ?? String(o.id);
const table = (c: Collection) => db[c] as unknown as Table<Ligne, string | number>;
const lireMeta = async <T>(k: string): Promise<T | undefined> => (await db.meta.get(k))?.valeur as T | undefined;

interface Attente {
	cle: string;
	collection: string;
	id: string;
	efface: boolean;
	contenu: unknown;
	/** Date du changement ; absente des entrées notées par les versions d'avant le 26 déc. 2026. */
	quand?: string;
	/**
	 * Versions dont celle-ci descend. La première est celle d'avant, commune au compte (null : créé ici) ; les suivantes sont
	 * parties sans réponse du serveur. Absentes : on ne sait pas.
	 */
	connues?: unknown[];
}
const entree = (collection: string, id: string, contenu: unknown, quand: string, efface = false, connues?: unknown[]): Attente => ({
	cle: `${collection}:${id}`,
	collection,
	id,
	efface,
	contenu: efface ? null : contenu,
	quand,
	...(connues && { connues })
});
const dateAttente = (a: Attente) => a.quand ?? (a.efface ? new Date().toISOString() : dateDe(a.contenu as Ligne));

/** Contenu d'un journal sans la clé numérique locale. */
function nettoyer(c: string, o: Ligne): Ligne {
	if (!NATURELLES[c]) return o;
	const { id: _id, ...reste } = o;
	return reste;
}

/** Valeur d'une clé de `meta` telle que le compte la garde. */
function valeurDuCompte(k: string, valeur: unknown): unknown {
	if (k !== 'rappels') return valeur;
	const { actif: _a, ...reste } = (valeur ?? {}) as Ligne;
	return reste;
}
const vide = (k: string, v: unknown) =>
	v === undefined ||
	(Array.isArray(v) && !v.length) ||
	(k === META_BASCULE && !(v as { changements?: unknown[] }).changements?.length) ||
	(k === 'rappels' && !Object.keys(v as object).length);

// ------------------------------------------------------------------ file d'envoi (hooks Dexie)
/** Une livraison est en cours (changement de compte) : les objets livrés ne sont pas des écritures de l'utilisateur. */
let livraison = false;

/** Par transaction, l'état d'avant de chaque objet changé (undefined : créé). */
const changements = new WeakMap<Transaction, Map<string, { collection: string; id: string; avant?: Ligne; apres?: Ligne }>>();

function noter(collection: string, id: string, trans: Transaction, avant: Ligne | undefined, apres?: Ligne) {
	if (sansEnvoi.has(trans)) return;
	let suivis = changements.get(trans);
	if (!suivis) {
		changements.set(trans, (suivis = new Map()));
		const tous = suivis;
		// hors de la transaction, une fois qu'elle a réussi ; un échec ne laisse rien
		trans.on('complete', () => {
			const livree = livraison;
			const depart = generation;
			const cles = livree ? [] : [...tous.keys()];
			for (const k of cles) aNoter.set(k, (aNoter.get(k) ?? 0) + 1);
			garderANoter();
			const envol = Dexie.ignoreTransaction(() => mettreEnFile([...tous.values()], livree))
				.then(() => true)
				.catch((e) => (console.error(e), false))
				.then((mise) => {
					enVol.delete(envol);
					// la base est passée à un autre compte : ces clés n'y disent plus rien
					if (depart !== generation) return;
					for (const k of cles) {
						const n = aNoter.get(k)! - 1;
						if (n) aNoter.set(k, n);
						else aNoter.delete(k);
						if (!mise) manquees.set(k, new Date().toISOString());
					}
					garderANoter();
				});
			enVol.add(envol);
		});
	}
	const k = `${collection}:${id}`;
	const deja = suivis.get(k);
	if (deja) deja.apres = apres;
	else suivis.set(k, { collection, id, avant, apres });
}

/**
 * Écritures faites et pas encore dans la file d'envoi : une app fermée à cet instant, ou une mémoire pleine, les laisserait sur
 * l'appareil sans que le compte le sache. Leurs clés attendent dans `localStorage`, et sont reprises (rattraper).
 */
const A_NOTER = 'sync-a-noter';
const aNoter = new Map<string, number>();
/** Mises en file commencées et pas finies. */
const enVol = new Set<Promise<unknown>>();
/** Change avec le compte dont la base garde les données. */
let generation = 0;
/** Clé, et l'heure de l'écriture. */
const manquees = new Map<string, string>();
function garderANoter() {
	const ici = new Date().toISOString();
	const cles = [...[...aNoter.keys()].map((k) => [k, ici]), ...manquees];
	try {
		if (cles.length) localStorage.setItem(A_NOTER, JSON.stringify(Object.fromEntries(cles)));
		else localStorage.removeItem(A_NOTER);
	} catch {
		/* stockage indisponible : elles restent en mémoire */
	}
}
function relireANoter() {
	try {
		for (const [k, d] of Object.entries(JSON.parse(localStorage.getItem(A_NOTER) ?? '{}') as Record<string, string>)) manquees.set(k, d);
	} catch {
		/* rien de gardé */
	}
}

/** Met en file, dans son état d'aujourd'hui, ce qui n'avait pas pu y entrer. */
async function rattraper() {
	const cles = [...manquees];
	if (!cles.length) return;
	await enSilence(async () => {
		const enRoute = await textesEnRoute();
		for (const [k, ecrite] of cles) {
			const deja = (await db.sortie.get(k)) as Attente | undefined;
			// à l'heure où elle a été écrite, et non à celle de la réouverture : ce qu'un autre appareil a fait depuis reste plus récent
			const quand = deja && instant(dateAttente(deja)) > instant(ecrite) ? dateAttente(deja) : ecrite;
			const i = k.indexOf(':');
			const [c, id] = [k.slice(0, i), k.slice(i + 1)];
			if (c === REGLAGES) {
				const m = id.slice('meta:'.length);
				const v = await lireMeta<unknown>(m);
				await db.sortie.put(entree(c, id, { valeur: valeurDuCompte(m, v) }, quand, v === undefined, deja?.connues));
				continue;
			}
			if (!(COLLECTIONS as readonly string[]).includes(c)) continue;
			const o = NATURELLES[c] ? (await semblables(c as Collection, id))[0] : await table(c as Collection).get(id);
			// pas encore livré ici : ce n'est pas l'utilisateur qui l'a ôté
			if (!o && c === 'textes' && enRoute.has(id)) continue;
			if (!o || touche(c, o)) await db.sortie.put(entree(c, id, o, quand, !o, deja?.connues));
		}
	});
	for (const [k, d] of cles) if (manquees.get(k) === d) manquees.delete(k);
	garderANoter();
}

async function mettreEnFile(suivis: { collection: string; id: string; avant?: Ligne; apres?: Ligne }[], livree: boolean) {
	const file: Attente[] = [];
	for (const { collection: c, id, avant, apres } of suivis) {
		// l'état après l'écriture se relit : les changements annoncés par Dexie sont des chemins partiels
		let o: Ligne | undefined;
		if (c === REGLAGES) {
			const k = id.slice('meta:'.length);
			const v = await lireMeta<unknown>(k);
			if (v !== undefined) o = { valeur: valeurDuCompte(k, v) };
			// posé par l'app à la livraison (bascule sans ancienne liste)
			if (o && !avant && vide(k, o.valeur)) continue;
		} else o = NATURELLES[c] ? apres : await table(c as Collection).get(id);
		if (!o) {
			if (avant)
				file.push(entree(c, id, null, new Date(Math.max(Date.now(), instant(dateDe(avant)))).toISOString(), true, [nettoyer(c, avant)]));
			continue;
		}
		if (avant && pareil(nettoyer(c, avant), nettoyer(c, o))) continue;
		if (c !== REGLAGES && !touche(c, o) && (livree || (avant && !touche(c, avant)))) continue;
		file.push(entree(c, id, o, date(o, avant), false, [avant ? nettoyer(c, avant) : null]));
	}
	if (!file.length) return;
	await db.transaction('rw', db.sortie, async () => {
		const deja = (await db.sortie.bulkGet(file.map((a) => a.cle))) as (Attente | undefined)[];
		// l'attente précédente n'est pas partie : la nouvelle descend des mêmes versions
		await db.sortie.bulkPut(file.map((a, k) => (deja[k] ? { ...a, connues: deja[k].connues } : a)));
	});
	planifier();
}

/**
 * Date d'un changement : celle que l'objet vient de recevoir ou, s'il n'en a pas de fraîche (favori, corbeille, sauvegarde
 * restaurée), maintenant ; jamais avant la version que l'on remplace (horloges décalées entre appareils).
 */
function date(o: Ligne, avant?: Ligne): string {
	const ici = Date.now();
	const d = instant(dateDe(o));
	const x = Math.abs(ici - d) < 1000 ? d : ici;
	return new Date(Math.max(x, avant ? instant(dateDe(avant)) : 0)).toISOString();
}

let hooksInstalles = false;
export function installerSuivi() {
	if (hooksInstalles) return;
	hooksInstalles = true;
	for (const c of COLLECTIONS) {
		const t = table(c);
		t.hook('creating', (_k, obj, trans) => noter(c, cle(c, obj), trans, undefined, obj));
		t.hook('updating', (_mods, _k, obj, trans) => noter(c, cle(c, obj), trans, obj));
		t.hook('deleting', (_k, obj, trans) => {
			if (obj) noter(c, cle(c, obj), trans, obj);
		});
	}
	const gardee = (k: unknown) => (META_DU_COMPTE as readonly unknown[]).includes(k);
	const avant = (m: { cle: string; valeur: unknown }) => ({ valeur: valeurDuCompte(m.cle, m.valeur) });
	db.meta.hook('creating', (_k, m, trans) => {
		if (gardee(m.cle)) noter(REGLAGES, `meta:${m.cle}`, trans, undefined);
	});
	db.meta.hook('updating', (_mods, _k, m, trans) => {
		if (gardee(m.cle)) noter(REGLAGES, `meta:${m.cle}`, trans, avant(m));
	});
	db.meta.hook('deleting', (_k, m, trans) => {
		if (m && gardee(m.cle)) noter(REGLAGES, `meta:${m.cle}`, trans, avant(m));
	});
}

/** Transaction sur toute la base, dont les écritures ne repartent pas au serveur. */
function enSilence<T>(f: () => Promise<T>): Promise<T> {
	// « async » compte : Dexie ne suit les attentes natives, et ne garde la transaction ouverte, que d'une fonction async
	return db.transaction('rw', db.tables, async (trans) => {
		sansEnvoi.add(trans);
		return await f();
	}) as Promise<T>;
}

// ------------------------------------------------------------------ réglages gardés dans localStorage
const LOCAUX = 'sync-locaux';
type Locaux = Record<string, string | null>;

/** Note dans la file d'envoi les réglages de `localStorage` changés depuis le dernier passage. */
export async function releverLocaux(): Promise<void> {
	const aujourdhui = iso(new Date());
	const change = await enSilence(async () => {
		const connus = await lireMeta<Locaux>(LOCAUX);
		const releve: Locaux = {};
		const file: Attente[] = [];
		// au premier relevé, un réglage trouvé là a une date inconnue : il cède devant celui du compte
		const quand = connus ? new Date().toISOString() : DEPART;
		for (const [k, defaut] of Object.entries(LOCAL_DU_COMPTE)) {
			const avant = connus?.[k] ?? defaut;
			const v = lireLocal(k, aujourdhui);
			// les rangs d'hier ne s'effacent pas : un nouveau jour n'est pas un choix
			releve[k] = k === 'seuil' && v === null ? avant : v;
			if (releve[k] === avant) continue;
			const deja = (await db.sortie.get(`${REGLAGES}:local:${k}`)) as Attente | undefined;
			const descend = deja ? deja.connues : connus && [{ valeur: avant }];
			file.push(entree(REGLAGES, `local:${k}`, { valeur: v }, quand, false, descend));
		}
		if (connus && !file.length) return false;
		await db.meta.put({ cle: LOCAUX, valeur: releve });
		await db.sortie.bulkPut(file);
		return file.length > 0;
	});
	if (change) planifier();
}

/** Pose ici un réglage local venu du compte. Le relevé suit : il ne repart pas au serveur. */
async function recevoirLocal(k: string, valeur: string | null) {
	poserLocal(k, valeur);
	await db.meta.put({ cle: LOCAUX, valeur: { ...(await lireMeta<Locaux>(LOCAUX)), [k]: valeur } });
	refleter(k, valeur);
}

/** L'écran suit un réglage local qui vient d'être posé (compte, sauvegarde). */
function refleter(k: string, valeur: string | null) {
	if (k === 'hs-theme') theme.set((valeur as Theme) ?? 'auto');
	else if (k === 'hs-theme-heure') reglerBascule({ actif: valeur !== 'non' });
	else if (k === 'hs-theme-soir') reglerBascule({ soir: valeur ?? '' });
	else if (k === 'hs-theme-matin') reglerBascule({ matin: valeur ?? '' });
	else if (k === 'hs-theme-choisi') revoirTheme();
	else if (k === 'hs-da') direction.set(lireDirection(valeur));
	else if (k === 'hs-eglise') eglise.set(valeur === 'oui');
	else if (k === 'hs-habits') habitsActifs.set(valeur !== 'non');
	else if (k === 'calendrier-france') franceActive.set(valeur !== 'non');
	else if (k === 'siege-vacant') siegeVacant.set(valeur !== 'non');
}

/** L'écran suit tous les réglages locaux qu'une sauvegarde vient de poser. */
export function refleterTout() {
	// tout lire d'abord : refléter une heure récrit les autres dans le stockage
	const poses = Object.keys(LOCAL_DU_COMPTE).map((k) => [k, lireLocal(k, '')] as const);
	for (const [k, v] of poses) if (!k.startsWith('seuil')) refleter(k, v);
}

// ------------------------------------------------------------------ session
let client: SupabaseClient | undefined;
export function supabase(): SupabaseClient {
	client ??= createClient(SUPABASE_URL, SUPABASE_CLE, {
		auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
	});
	return client;
}

export type EtatSync =
	| { genre: 'deconnecte' }
	/** Connecté, mais le serveur n'a pas encore répondu depuis l'ouverture (hors ligne). */
	| { genre: 'attente'; courriel: string; quand?: string }
	| { genre: 'en_cours'; courriel: string; quand?: string }
	| { genre: 'a_jour'; courriel: string; quand: string }
	| { genre: 'erreur'; courriel: string; message: string; quand?: string }
	/** L'appareil garde les données d'un autre compte : à l'utilisateur de dire s'il les emporte (choisir). */
	| { genre: 'choix'; courriel: string };

export const etatSync = writable<EtatSync>({ genre: 'deconnecte' });
/** Vrai quand on arrive par le lien « mot de passe oublié » d'un courriel : il reste à choisir le nouveau. */
export const recuperation = writable(false);
let session: Session | null = null;

const QUAND = 'sync-quand';
const PROPRIETAIRE = 'sync-proprietaire';
const DEJA = 'sync-compte:';
const CURSEUR = 'sync-curseur:';
const DE_COTE = 'sync-attente:';
/** Les réglages que l'app connaissait à la dernière lecture du compte (« sync-cles:<id> »). */
const CLES = 'sync-cles:';
const REGLAGES_CONNUS: string[] = [...META_DU_COMPTE, ...Object.keys(LOCAL_DU_COMPTE)];

/** Courriel de la session gardée sur l'appareil : hors ligne, Supabase ne peut pas toujours la rendre. */
function courrielGarde(): string | undefined {
	try {
		const s = localStorage.getItem(`sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`);
		return s ? (JSON.parse(s) as { user?: { email?: string } }).user?.email : undefined;
	} catch {
		return undefined;
	}
}
async function enAttente(courriel: string) {
	const quand = await lireMeta<string>(QUAND);
	etatSync.update((e) => (e.genre === 'deconnecte' ? { genre: 'attente', courriel, quand } : e));
}

export async function initialiserCompte() {
	installerSuivi();
	relireANoter();
	// le carnet d'abord : ce qui n'a pas pu entrer dans la file dit encore qu'il a changé ici
	preparerCarnet()
		.catch((e) => console.error(e))
		.then(rattraper)
		.catch((e) => console.error(e));
	releverLocaux().catch((e) => console.error(e));
	const garde = courrielGarde();
	if (garde) await enAttente(garde);
	const sb = supabase();
	window.addEventListener('online', () => synchroniser());
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') synchroniser();
		else releverLocaux().catch((e) => console.error(e));
	});
	sb.auth.onAuthStateChange((evt, s) => {
		const avant = session?.user.id;
		session = s;
		if (evt === 'PASSWORD_RECOVERY') recuperation.set(true);
		if (s) {
			// jamais d'appel à Supabase dans ce rappel : il garde le verrou de session, et la synchronisation
			// l'attendrait sans fin. On la lance juste après.
			if (avant !== s.user.id) setTimeout(() => synchroniser(), 0);
		} else if (evt === 'SIGNED_OUT' || !courrielGarde()) {
			etatSync.set({ genre: 'deconnecte' });
			// à la prochaine connexion, tout le compte est relu
			if (avant) db.meta.delete(CURSEUR + avant).catch((e) => console.error(e));
		}
	});
}

/** Ferme la session de cet appareil seulement ; ce qui attendait part d'abord, si le réseau le permet. Les données restent. */
export async function deconnecter() {
	const uid = session?.user.id;
	if (uid) await synchroniser().catch(() => undefined);
	await supabase().auth.signOut({ scope: 'local' });
	session = null;
	if (uid) await db.meta.delete(CURSEUR + uid);
	etatSync.set({ genre: 'deconnecte' });
}

/**
 * Efface du serveur toutes les données du compte et ferme toutes ses sessions. L'adresse du compte y reste : la supprimer
 * demande un droit que l'app n'a pas. Rien n'est effacé sur l'appareil. Renvoie un message d'erreur, ou null.
 */
export async function effacerDuServeur(): Promise<string | null> {
	const uid = session?.user.id;
	if (!uid) return 'Connectez-vous d’abord.';
	await enCours;
	const { error } = await supabase().from('documents').delete().eq('user_id', uid);
	if (error) return error.message;
	// si l'on se reconnecte un jour, tout ce qui est ici repartira
	await db.meta.bulkDelete([DEJA + uid, CURSEUR + uid, QUAND]);
	await supabase().auth.signOut({ scope: 'global' });
	session = null;
	etatSync.set({ genre: 'deconnecte' });
	return null;
}

// ------------------------------------------------------------------ synchronisation
let minuterie: ReturnType<typeof setTimeout> | undefined;
/** Regroupe les écritures rapprochées : une synchronisation deux secondes après la dernière. */
function planifier() {
	if (!session) return;
	clearTimeout(minuterie);
	minuterie = setTimeout(() => synchroniser(), 2000);
}

let enCours: Promise<void> | undefined;
export function synchroniser(): Promise<void> {
	if (!session) return Promise.resolve();
	// sans réseau, rien à faire : l'événement « online » relancera la synchronisation
	if (typeof navigator !== 'undefined' && navigator.onLine === false) return enAttente(session.user.email ?? '');
	clearTimeout(minuterie);
	enCours ??= executer(session).finally(() => (enCours = undefined));
	return enCours;
}

/** Le compte dont cet appareil garde les données, s'il en garde. */
async function proprietaire(uid: string): Promise<string | undefined> {
	const p = await lireMeta<string>(PROPRIETAIRE);
	if (p) return p;
	// avant le 26 déc. 2026, seul « sync-compte:<id> » disait qu'un compte était passé par là
	const passes = (await db.meta.where('cle').startsWith(DEJA).primaryKeys()).map((k) => String(k).slice(DEJA.length));
	return passes.includes(uid) ? uid : passes[0];
}

/** Réponse à l'état « choix » : emporter dans ce compte ce que garde l'appareil, ou n'ouvrir que ce compte. */
export async function choisir(quoi: 'emporter' | 'ouvrir'): Promise<void> {
	const uid = session?.user.id;
	if (!uid) return;
	try {
		if (quoi === 'ouvrir') await changerDeCompte(uid);
		else {
			const ancien = await proprietaire(uid);
			await preparerCarnet();
			await enSilence(async () => {
				// le reste est emporté ; le carnet, lui, n'appartient qu'au compte qui l'a écrit
				if (ancien && ancien !== uid) await mettreCarnetDeCote(ancien);
				await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
			});
		}
	} catch (e) {
		return echouer(e, session!.user.email ?? '');
	}
	await synchroniser();
}

/**
 * Vide la base des données de l'ancien compte et la livre à neuf. Ce qui n'avait pas pu partir est mis de côté, et
 * reviendra quand ce compte se reconnectera ici.
 */
async function changerDeCompte(uid: string) {
	const ancien = await proprietaire(uid);
	// ce qui n'est pas encore en file y entre, pour être mis de côté avec le reste ; ensuite, l'absence d'un objet dans la base neuve
	// ne doit pas passer pour un effacement
	await reprendreBrouillons();
	await Promise.all(enVol);
	await preparerCarnet();
	await rattraper();
	generation++;
	aNoter.clear();
	manquees.clear();
	garderANoter();
	await enSilence(async () => {
		const file = await db.sortie.toArray();
		if (ancien) await mettreCarnetDeCote(ancien);
		const gardees = (await db.meta.toArray()).filter(
			(m) =>
				propreALAppareil(m.cle) &&
				!META_PERSONNE.includes(m.cle) &&
				![DEJA, CURSEUR].some((p) => m.cle.startsWith(p)) &&
				![QUAND, LOCAUX, CARNET_RECU].includes(m.cle)
		);
		const actif = (await lireMeta<{ actif?: boolean }>('rappels'))?.actif;
		for (const t of db.tables) await t.clear();
		await db.meta.bulkPut(gardees);
		if (actif !== undefined) await db.meta.put({ cle: 'rappels', valeur: { actif } });
		if (ancien && file.length) await db.meta.put({ cle: DE_COTE + ancien, valeur: file });
		if (ancien) await mettreIntentionDeCote(ancien);
		await db.meta.put({ cle: CARNET_RECU, valeur: {} });
		await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
	});
	poserIntentionEnAttente('');
	for (const [k, v] of Object.entries(LOCAL_DU_COMPTE)) await recevoirLocal(k, v);
	livraison = true;
	try {
		await amorcer();
	} finally {
		livraison = false;
	}
	await textesLivres();
}

/** Remet en place ce qui avait été mis de côté pour ce compte. */
async function reprendreDeCote(uid: string) {
	await reprendreIntentionDeCote(uid);
	await reprendreCarnet(uid);
	const file = await lireMeta<Attente[]>(DE_COTE + uid);
	if (!file) return;
	await enSilence(async () => {
		for (const a of file) {
			// carnet mis de côté par une version d'avant, quand il passait par la file
			if (a.collection === CARNET) {
				if (!a.efface) await reunirAuCarnet(a.contenu as Ligne);
				continue;
			}
			await db.sortie.put(a);
			if (a.collection === REGLAGES) await poserReglage(a.id, a.efface ? undefined : (a.contenu as { valeur: unknown }).valeur);
			else await poserObjet(a.collection as Collection, a.id, a.efface ? null : (a.contenu as Ligne));
		}
		await db.meta.delete(DE_COTE + uid);
	});
}

function echouer(e: unknown, courriel: string, quand?: string) {
	console.error(e);
	etatSync.set({ genre: 'erreur', courriel, message: e instanceof Error ? e.message : String(e), quand });
}

/**
 * Le compte ne rencontre que des textes livrés : une vieille copie n'y prend pas la place d'un texte en route. Faux : il manque des
 * nouveautés à un appareil qui a déjà eu toutes les prières ; tout le reste peut partir et arriver (voir recevoir).
 */
async function textesLivres(): Promise<boolean> {
	try {
		await livrerLaSuite();
		return true;
	} catch (e) {
		console.error('textes', e);
		if (await toutEstLa()) return false;
		throw new Error(
			'Une partie des prières n’est pas encore arrivée sur cet appareil. Ce que vous avez noté est gardé ici, et partira dès qu’elles seront là.'
		);
	}
}

async function executer(s: Session) {
	const uid = s.user.id;
	const courriel = s.user.email ?? '';
	let quand: string | undefined;
	try {
		await preparerCarnet();
		await rattraper();
		const p = await proprietaire(uid);
		if (p && p !== uid) {
			// ne passe jamais à un autre compte, quel que soit le choix
			intime.mettreDeCote(p);
			return etatSync.set({ genre: 'choix', courriel });
		}
		quand = await lireMeta<string>(QUAND);
		etatSync.set({ genre: 'en_cours', courriel, quand });
		const entiers = await textesLivres();
		await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
		await reprendreDeCote(uid);
		intime.rendre(uid);
		await ecarterLivraisons();
		await releverLocaux();
		const premiere = !(await lireMeta(DEJA + uid));
		const complete = !(await lireMeta(CURSEUR + uid));
		// ce qui a été fait ici avant de se connecter attend, avec sa date, la rencontre avec le compte
		if (premiere) await completer();
		const rappelsAvant = JSON.stringify(await lireMeta('rappels'));
		const servait = premiere && (await dejaServi());
		const avaitDepart = commenceParLEssentiel();
		const vus = await recevoir(uid, premiere, entiers);
		if (premiere) {
			compteServait = vus.size > 0;
			await accorderLeDepart(vus, servait && !avaitDepart);
		}
		// tout le compte a été lu : ce que l'utilisateur a ici et que le compte n'a pas doit y aller
		if (complete) {
			await completer(vus);
			await reprendreAncienneListe(vus);
		}
		if (premiere) for (const id of fetesEnDouble((await db.fetes.toArray()) as unknown as Ligne[])) await mettreALaCorbeille('fetes', id);
		// refusé : un autre appareil a écrit plus récent entre la lecture et l'envoi ; il rend sa
		// version, on l'accorde avec celle d'ici, et on renvoie
		let refus = await envoyer(uid);
		for (let essai = 0; refus.length && essai < 3; essai++) {
			await rendreOrphelins(await appliquer(refus, false));
			refus = await envoyer(uid);
		}
		if (refus.length) throw new Error('Un autre appareil écrit en même temps : l’envoi reprendra.');
		quand = new Date().toISOString();
		await db.meta.bulkPut([
			{ cle: DEJA + uid, valeur: true },
			{ cle: QUAND, valeur: quand }
		]);
		if (session?.user.id !== uid) return;
		etatSync.set({ genre: 'a_jour', courriel, quand });
		if (rappelsAvant !== JSON.stringify(await lireMeta('rappels')) && (await lireMeta<{ actif?: boolean }>('rappels'))?.actif)
			planifierRappels().catch((e) => console.error('rappels', e));
	} catch (e) {
		echouer(e, courriel, quand);
	}
}

/** Le compte ouvert ici pour la première fois contenait-il déjà quelque chose ? (parcours de première ouverture) */
let compteServait = false;
export const compteDejaServi = () => compteServait;

/** Cet appareil a déjà servi : quelque chose y a été noté, coché ou répondu. */
async function dejaServi(): Promise<boolean> {
	return !!(
		(await db.fetes.count()) ||
		(await db.coches.count()) ||
		(await db.notes.count()) ||
		(await lireIntentions()).length ||
		(await db.meta.get(META_REPONSES)) ||
		(await db.meta.get(META_JARDIN))
	);
}

const DEPART_ESSENTIEL = 'local:seuil-depart';
/**
 * Première rencontre d'un appareil et d'un compte : « l'essentiel d'abord » (seuil.ts) ne vaut que si les deux sont nouveaux.
 * Le compte servait sans lui : l'appareil l'abandonne. L'appareil servait sans lui : le compte l'abandonne. La liste de qui
 * utilisait déjà l'app ne change donc pas.
 */
async function accorderLeDepart(vus: Set<string>, appareilSansLui: boolean) {
	if (vus.size && !vus.has(`${REGLAGES}:${DEPART_ESSENTIEL}`)) {
		await recevoirLocal('seuil-depart', null);
		await db.sortie.delete(`${REGLAGES}:${DEPART_ESSENTIEL}`);
	} else if (appareilSansLui && commenceParLEssentiel()) {
		poserDepart(false);
		await releverLocaux();
	}
}

/** Met en file ce que l'utilisateur a changé ou créé et qui n'y est pas, sauf ce que le compte a déjà (`vus`). */
async function completer(vus?: Set<string>) {
	await enSilence(async () => {
		const deja = new Set([...(await db.sortie.toCollection().primaryKeys()), ...(vus ?? [])]);
		const file: Attente[] = [];
		const ajouter = (a: Attente) => {
			if (!deja.has(a.cle)) file.push(a);
		};
		for (const c of COLLECTIONS) for (const o of await table(c).toArray()) if (touche(c, o)) ajouter(entree(c, cle(c, o), o, dateDe(o)));
		for (const k of META_DU_COMPTE) {
			const v = await lireMeta<unknown>(k);
			const valeur = v === undefined ? v : valeurDuCompte(k, v);
			if (!vide(k, valeur)) ajouter(entree(REGLAGES, `meta:${k}`, { valeur }, (v as { date?: string }).date ?? DEPART));
		}
		await db.sortie.bulkPut(file);
	});
}

/**
 * Compte d'avant le programme unique (nov. 2026), jamais rouvert depuis : son ancienne liste arrive sur une base qui a
 * déjà fait la bascule à vide. La bascule est refaite avec elle.
 */
async function reprendreAncienneListe(vus: Set<string>) {
	const dejaBasculee = [...vus].some((k) => k.startsWith('programme:') || k === `${REGLAGES}:meta:${META_BASCULE}`);
	if (dejaBasculee || (await db.programme.count()) || !(await db.liste.count())) return;
	if (await db.meta.get(META_ARCHIVE)) return;
	await enSilence(() => db.meta.delete(META_BASCULE));
	await amorcer();
}

/** Une version d'avant mettait en file, à la connexion, tout ce qui est livré : ce qui n'a jamais été touché en sort. */
async function ecarterLivraisons() {
	await db.sortie.filter((a) => !a.quand && !a.efface && !touche(a.collection, a.contenu as Ligne)).delete();
}

const LOT = 200;
/** Envoie la file ; renvoie les versions que le serveur a gardées, plus récentes que les nôtres, qui restent alors en file. */
async function envoyer(user_id: string): Promise<Distant[]> {
	const file = (await db.sortie.toArray()) as Attente[];
	const refus = await envoyerLots(
		user_id,
		file.filter((a) => a.collection !== REGLAGES)
	);
	try {
		refus.push(
			...(await envoyerLots(
				user_id,
				file.filter((a) => a.collection === REGLAGES)
			))
		);
	} catch (e) {
		// serveur qui n'accepte pas encore cette collection (migration du 26 déc. 2026) : les réglages attendent en file,
		// sans retenir le reste
		if ((e as { code?: string }).code !== '23514') throw e;
	}
	return refus;
}

const memeEnvoi = (a: Attente | undefined, b: Attente) =>
	!!a && a.quand === b.quand && a.efface === b.efface && pareil(a.contenu, b.contenu);

async function envoyerLots(user_id: string, file: Attente[]): Promise<Distant[]> {
	const refus: Distant[] = [];
	for (let i = 0; i < file.length; i += LOT) {
		const lot = file.slice(i, i + LOT);
		const lignes = lot.map((a) => ({
			user_id,
			collection: a.collection,
			id: a.id,
			contenu: a.efface ? {} : nettoyer(a.collection, a.contenu as Ligne),
			modifie_le: dateAttente(a),
			efface: a.efface
		}));
		// noté avant de partir : si la réponse se perd, on saura que cette version, sur le serveur, vient d'ici
		await db.transaction('rw', db.sortie, async () => {
			const actuels = (await db.sortie.bulkGet(lot.map((a) => a.cle))) as (Attente | undefined)[];
			const notes = lot.flatMap((a, k) => {
				const [x, envoi] = [actuels[k], lignes[k].contenu];
				if (!x?.connues || a.efface || pareil(x.connues.at(-1), envoi)) return [];
				return [{ ...x, connues: [x.connues[0], ...x.connues.slice(1).slice(-4), envoi] }];
			});
			await db.sortie.bulkPut(notes);
		});
		const { data, error } = await supabase()
			.from('documents')
			.upsert(lignes, { onConflict: 'user_id,collection,id' })
			.select('collection,id,contenu,modifie_le,efface,maj_serveur');
		if (error) throw Object.assign(new Error(error.message), { code: error.code });
		const la = new Map(((data ?? []) as Distant[]).map((r) => [`${r.collection}:${r.id}`, r]));
		const refuse = (a: Attente, k: number) => instant(la.get(a.cle)?.modifie_le) > instant(lignes[k].modifie_le);
		const pris = lot.filter((a, k) => !refuse(a, k));
		refus.push(...lot.filter(refuse).map((a) => la.get(a.cle)!));
		// on ne retire de la file que ce qui n'a pas été réécrit entre-temps
		await db.transaction('rw', db.sortie, async () => {
			const actuels = (await db.sortie.bulkGet(pris.map((a) => a.cle))) as (Attente | undefined)[];
			await db.sortie.bulkDelete(pris.filter((a, k) => memeEnvoi(actuels[k], a)).map((a) => a.cle));
			// récrit pendant l'envoi : la nouvelle version descend de celle que le serveur vient de prendre
			await db.sortie.bulkPut(
				pris.flatMap((a, k) =>
					actuels[k] && !memeEnvoi(actuels[k], a)
						? [{ ...actuels[k], connues: [a.efface ? null : nettoyer(a.collection, a.contenu as Ligne)] }]
						: []
				)
			);
		});
	}
	return refus;
}

interface Distant {
	collection: string;
	id: string;
	contenu: Ligne;
	modifie_le: string;
	efface: boolean;
	maj_serveur: string;
}

const PAGE = 500;
/**
 * Un envoi porte l'heure de son début : achevé après une lecture, il peut dater d'avant le curseur. On relit donc un peu
 * en arrière ; recevoir deux fois la même version ne change rien.
 */
const RECUL = 60_000;

/**
 * Reçoit ce qui a changé depuis le curseur de ce compte, et l'applique. Renvoie les clés vues. Textes pas `entiers` : ce que le
 * compte dit d'un texte encore en route est laissé, et le curseur n'avance pas ; tout sera relu quand il sera là.
 *
 * Une version d'avant ignore les réglages qu'elle ne connaît pas, mais son curseur les dépasse. Quand l'app mise à jour en connaît de
 * nouveaux, le compte est donc relu depuis le début, une fois, avant le premier envoi : sans cela, la première écriture ici
 * remplacerait ce qu'un autre appareil y a mis.
 */
async function recevoir(uid: string, premiere: boolean, entiers: boolean): Promise<Set<string>> {
	const vus = new Set<string>();
	const curseur = await lireMeta<string>(CURSEUR + uid);
	const sues = await lireMeta<string[]>(CLES + uid);
	const nouvelles = REGLAGES_CONNUS.some((k) => !sues?.includes(k));
	let depuis = new Date(nouvelles ? 0 : Math.max(0, instant(curseur) - RECUL)).toISOString();
	// pages successives : chacune repart du dernier instant lu, en passant les documents de cet instant déjà reçus ;
	// un document réécrit pendant la lecture n'en décale donc pas d'autres
	let passes = 0;
	const orphelins: Distant[] = [];
	const enRoute = entiers ? new Set<string>() : await textesEnRoute();
	for (;;) {
		const { data, error } = await supabase()
			.from('documents')
			.select('collection,id,contenu,modifie_le,efface,maj_serveur')
			.gte('maj_serveur', depuis)
			.order('maj_serveur', { ascending: true })
			.order('collection', { ascending: true })
			.order('id', { ascending: true })
			.range(passes, passes + PAGE - 1);
		if (error) throw new Error(error.message);
		const lignes = (data ?? []) as Distant[];
		if (!lignes.length) break;
		for (const r of lignes) vus.add(`${r.collection}:${r.id}`);
		orphelins.push(
			...(await appliquer(
				lignes.filter((r) => r.collection !== 'textes' || !enRoute.has(r.id)),
				premiere
			))
		);
		const fin = lignes[lignes.length - 1].maj_serveur;
		const deLaFin = lignes.filter((r) => r.maj_serveur === fin).length;
		passes = fin === depuis ? passes + deLaFin : deLaFin;
		depuis = fin;
		if (lignes.length < PAGE) break;
	}
	await rendreOrphelins(orphelins);
	// le curseur n'avance qu'une fois tout reçu
	if (!entiers) return vus;
	if (vus.size) await db.meta.put({ cle: CURSEUR + uid, valeur: depuis });
	else if (!curseur) await db.meta.put({ cle: CURSEUR + uid, valeur: DEPART });
	if (nouvelles) await db.meta.put({ cle: CLES + uid, valeur: REGLAGES_CONNUS });
	return vus;
}

/** Textes livrés jadis et que l'app ne livre plus : rendus seulement si une pratique ou un réglage de l'utilisateur les cite. */
async function rendreOrphelins(orphelins: Distant[]) {
	if (!orphelins.length) return;
	const cites = JSON.stringify([await db.pratiques.toArray(), await db.programme.toArray()]);
	await enSilence(async () => {
		for (const r of orphelins) if (cites.includes(JSON.stringify(r.id))) await db.textes.put({ ...r.contenu, id: r.id } as never);
	});
}

async function poserObjet(c: Collection, id: string, o: Ligne | null): Promise<void> {
	const naturelle = NATURELLES[c];
	if (!naturelle) return void (o ? await table(c).put({ ...o, id }) : await table(c).delete(id));
	const locales = await semblables(c, id);
	if (!o) await table(c).bulkDelete(locales.map((x) => x.id as number));
	else if (!locales.length) await table(c).add(nettoyer(c, o));
}

/** Lignes locales d'un journal portant cette clé naturelle. */
async function semblables(c: Collection, id: string): Promise<Ligne[]> {
	const [a, b] = id.split('|');
	const t = table(c);
	const proches =
		c === 'coches'
			? t.where('date').equals(a)
			: c === 'faits'
				? t.where('pratiqueId').equals(a)
				: t.where('[table+objetId]').equals([a, b]);
	return (await proches.toArray()).filter((o) => NATURELLES[c]!(o) === id);
}

async function poserReglage(id: string, valeur: unknown): Promise<void> {
	const [genre, k] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
	// un réglage gardé par une version plus récente de l'app, que celle-ci ne connaît pas
	if (genre === 'local')
		return void (k in LOCAL_DU_COMPTE && (await recevoirLocal(k, (valeur as string | null | undefined) ?? LOCAL_DU_COMPTE[k])));
	if (!(META_DU_COMPTE as readonly string[]).includes(k)) return;
	if (k === 'rappels') {
		const actif = (await lireMeta<{ actif?: boolean }>(k))?.actif;
		await db.meta.put({ cle: k, valeur: { ...(valeur as object), ...(actif === undefined ? {} : { actif }) } });
	} else if (valeur === undefined) await db.meta.delete(k);
	else await db.meta.put({ cle: k, valeur });
}

const estListe = (id: string) => id.startsWith('meta:') && META_LISTES.includes(id.slice('meta:'.length));
/** Deux listes changées chacune de son côté depuis `base` : ce que l'une ou l'autre a ôté reste ôté, ce qu'elles ont ajouté reste. */
function reunir(distant: unknown[], local: unknown[], base: unknown[]): unknown[] {
	const reste = distant.filter((x) => local.includes(x) || !base.includes(x));
	return [...new Set([...reste, ...local.filter((x) => !base.includes(x))])];
}

/**
 * La version commune la plus récente. La première est sûre ; une suivante, partie sans réponse, l'est si le compte a tout ce
 * qu'elle portait : l'autre appareil l'avait donc recue avant d'écrire.
 */
function baseDe(collection: string, id: string, connues: unknown[], distant: Ligne): Ligne | undefined {
	const portee = (o: Ligne): unknown[] | null =>
		collection === 'notes'
			? String(o.corps ?? '').split('\n')
			: collection === REGLAGES && estListe(id) && Array.isArray(o.valeur)
				? o.valeur
				: null;
	const la = portee(distant);
	const recue = (x: unknown) => !!x && !!la && !!portee(x as Ligne)?.every((l) => la.some((m) => pareil(l, m)));
	return (connues.slice(1).reverse().find(recue) ?? connues[0] ?? undefined) as Ligne | undefined;
}

/** Un réglage du compte et celui fait ici avant de se connecter. */
function fusionnerReglage(id: string, local: unknown, distant: unknown, localPlusRecent: boolean): unknown {
	const k = id.slice('meta:'.length);
	if (estListe(id)) return [...new Set([...(distant as unknown[]), ...(local as unknown[])])];
	// seules les heures changées ici comptent : accepter les rappels sur une app neuve pose les heures d'usage
	if (k === 'rappels')
		return {
			...(distant as object),
			...Object.fromEntries(Object.entries(local as object).filter(([c, v]) => v !== REGLAGES_DEFAUT[c as keyof typeof REGLAGES_DEFAUT]))
		};
	// un compte qui a déjà renoncé à « l'essentiel d'abord » ne le reprend pas d'un appareil neuf
	// et qui avait commencé avant les quatre prières seules garde sa liste (seuil.ts)
	if (id === DEPART_ESSENTIEL) return distant && local === 'praecipua' ? local : distant;
	if (REPONSES_REUNIES.includes(k)) return fusionnerReponses(local as ProfilReponses, distant as ProfilReponses);
	if (k === META_MARQUES) return fusionnerMarques(distant as MarquesLivres, local as MarquesLivres);
	return localPlusRecent ? local : distant;
}

/**
 * Applique une page. Renvoie les vieux textes livrés que la base n'a pas (rendreOrphelins).
 *
 * Une écriture finie met un instant à entrer dans la file d'envoi. Jusque-là rien ne dit qu'un objet vient de changer ici, et la
 * version reçue prendrait sa place sans que personne le sache : on attend donc que la file dise tout de cette page.
 */
async function appliquer(lignes: Distant[], premiere: boolean): Promise<Distant[]> {
	for (;;) {
		const orphelins = await appliquerSiNote(lignes, premiere);
		if (orphelins) return orphelins;
		await Promise.all(enVol);
		await rattraper();
	}
}

/** `null`, sans rien écrire : un objet de la page a changé ici et n'est pas encore dans la file. */
function appliquerSiNote(lignes: Distant[], premiere: boolean): Promise<Distant[] | null> {
	return enSilence(async () => {
		// la première lecture n'aboutit qu'une fois finies les écritures commencées avant cette transaction ; les suivantes attendent
		await db.sortie.count();
		if (lignes.some((r) => [aNoter, manquees].some((m) => m.has(`${r.collection}:${r.id}`)))) return null;
		const orphelins: Distant[] = [];
		for (const r of lignes) {
			const k = `${r.collection}:${r.id}`;
			const a = (await db.sortie.get(k)) as Attente | undefined;
			const plusRecent = !!a && instant(dateAttente(a)) > instant(r.modifie_le);
			const renvoyer = (contenu: unknown) =>
				db.sortie.put(entree(r.collection, r.id, contenu, new Date().toISOString(), false, [r.contenu]));
			// ce que l'on reçoit est la version dont l'attente descend : aucun conflit, l'attente reste, même si l'horloge retarde
			// (null : ici, l'objet n'existait plus ; c'est bien l'effacement que l'on reçoit)
			// À la première rencontre, un réglage d'ici ne descend que de celui d'office : fusionnerReglage tranche
			const rencontre = premiere && r.collection === REGLAGES;
			if (!rencontre && a?.connues?.some((x) => (r.efface ? x === null : pareil(x, r.contenu)))) {
				if (!plusRecent) await db.sortie.put({ ...a, quand: new Date(instant(r.modifie_le)).toISOString() });
				continue;
			}
			const conflit = !premiere && !!a && !a.efface && !r.efface;
			const base = a?.connues && baseDe(r.collection, r.id, a.connues, r.contenu);

			if (r.collection === REGLAGES) {
				const distant = r.efface ? undefined : r.contenu.valeur;
				// les réponses du profil et les gestes du jardin se réunissent toujours un à un (deux appareils répondent chacun à leur
				// question), et les marque-pages livre par livre
				if (
					(premiere || [...REPONSES_REUNIES, META_MARQUES].some((x) => r.id === `meta:${x}`)) &&
					a &&
					!a.efface &&
					distant !== undefined
				) {
					const v = fusionnerReglage(r.id, (a.contenu as Ligne).valeur, distant, plusRecent);
					await poserReglage(r.id, v);
					if (pareil(v, distant)) await db.sortie.delete(k);
					else await renvoyer({ valeur: v });
				} else if (conflit && estListe(r.id) && Array.isArray(distant) && (a.connues || !plusRecent)) {
					const v = reunir(distant, (a.contenu as { valeur: unknown[] }).valeur, (base?.valeur as unknown[] | undefined) ?? []);
					await poserReglage(r.id, v);
					if (pareil(v, distant)) await db.sortie.delete(k);
					else await renvoyer({ valeur: v });
				} else if (!plusRecent) {
					await poserReglage(r.id, distant);
					if (a) await db.sortie.delete(k);
				}
				continue;
			}
			if (r.collection === CARNET) {
				await recevoirExamen(r);
				continue;
			}
			if (!(COLLECTIONS as readonly string[]).includes(r.collection)) continue;
			const c = r.collection as Collection;
			if (r.efface || NATURELLES[c]) {
				// une écriture locale en attente plus récente l'emporte
				if (plusRecent) continue;
				await poserObjet(c, r.id, r.efface ? null : r.contenu);
				if (a) await db.sortie.delete(k);
				continue;
			}
			const distant: Ligne = { ...r.contenu, id: r.id };
			const local = await table(c).get(r.id);
			if (premiere && a && !a.efface && local) {
				const { garde, ecarte } = fusionner(c, local, distant, plusRecent);
				await table(c).put(garde);
				if (pareil(garde, distant)) await db.sortie.delete(k);
				else await renvoyer(garde);
				if (ecarte && (TABLES as readonly string[]).includes(c)) await garderVersion(c, ecarte);
				continue;
			}
			if (conflit && local && c === 'notes' && noteLibre(r.id)) {
				// écrite sans que l'on sache d'où elle descend (app fermée avant la file) : son historique le dit
				const avant = a.connues ? [] : textesDe(await versions('notes', r.id));
				if (avant.includes(String(distant.corps ?? '').trim())) {
					if (!plusRecent) await db.sortie.put({ ...a, quand: new Date(instant(r.modifie_le)).toISOString() });
					continue;
				}
				const corps = fondre(String(distant.corps ?? ''), String(local.corps ?? ''), String(base?.corps ?? avant[0] ?? ''));
				if (corps === distant.corps) {
					await table(c).put(distant);
					await db.sortie.delete(k);
				} else {
					const note = { ...distant, corps, modifieLe: new Date().toISOString() };
					await table(c).put(note);
					await renvoyer(note);
				}
				continue;
			}
			if (plusRecent) {
				if (conflit) await garderSiAutre(c, distant, local);
				continue;
			}
			// changé ici sans que la file le dise (envoi manqué par une version d'avant) : ne pas l'écraser
			if (!a && local && instant(local.modifieLe) > instant(r.modifie_le) && touche(c, local) && !pareil(local, distant)) {
				await garderSiAutre(c, distant, local);
				await db.sortie.put(entree(c, r.id, local, dateDe(local)));
				continue;
			}
			if (a) await db.sortie.delete(k);
			if (!local && c === 'textes' && estDepart(r.modifie_le) && livre(c, distant) && !touche(c, distant)) {
				orphelins.push(r);
				continue;
			}
			const o = adopter(c, local, distant, r.modifie_le);
			if (o) {
				await garderSiAutre(c, local, o);
				await table(c).put(o);
			}
		}
		return orphelins;
	});
}

/**
 * Avant qu'une version en remplace une autre : ce que l'utilisateur avait écrit et que la nouvelle n'a pas va dans l'historique.
 * Une simple suite n'y ajoute rien : l'appareil qui l'a écrite y a déjà mis la même version, à la même date (clé naturelle).
 */
async function garderSiAutre(c: Collection, perdante: Ligne | undefined, garde: Ligne | undefined) {
	if (!perdante || !garde || !(TABLES as readonly string[]).includes(c) || !touche(c, perdante)) return;
	const [p, g] = [perdante, garde].map((o) => JSON.parse(contenu(o as never)) as unknown);
	if (!pareil(p, g)) await garderVersion(c, perdante);
}

/** La version perdante d'une rencontre reste dans l'historique de l'objet, ici et dans le compte. */
async function garderVersion(c: Collection, perdante: Ligne) {
	const { original: _o, creeLe: _c, modifieLe: _m, supprimeLe: _s, ...contenu } = perdante;
	const v = { table: c, objetId: String(perdante.id), date: dateDe(perdante), contenu: JSON.stringify(contenu) };
	if ((await semblables('versions', cle('versions', v))).length) return;
	await db.versions.add(v as never);
	await db.sortie.put(entree('versions', cle('versions', v), v, new Date().toISOString()));
}

// ------------------------------------------------------------------ le carnet d'examen, sur l'appareil seulement
/**
 * Le carnet d'examen ne part plus au compte (décision de l'utilisateur, 1er janv. 2027). Ce que le compte en gardait se lit encore
 * et se réunit à celui d'ici ; la personne l'en retire quand elle le demande (retirerCarnetDuServeur), pour elle seule. Le retrait
 * est un vrai effacement, et non une marque « effacé » : celle-ci effacerait aussi le carnet des autres appareils.
 */
const CARNET = 'examens';
/** Ce que le compte a déjà donné, combat par combat : relu, il ne change rien ; changé, il dit ce qui est nouveau. */
const CARNET_RECU = 'sync-carnet-recu';
/** Un autre compte s'ouvre ici : le carnet du premier attend son retour, sans se voir. */
const CARNET_DE_COTE = 'sync-carnet:';
interface CarnetDeCote {
	combats: Ligne[];
	recus: Record<string, Ligne | null>;
}

const reunis = (a: Ligne, b: Ligne, base?: Ligne) => {
	const [recent, ancien] = instant(a.modifieLe) >= instant(b.modifieLe) ? [a, b] : [b, a];
	return reunirCombats(recent as never, ancien as never, base as never) as unknown as Ligne;
};
async function reunirAuCarnet(o: Ligne, base?: Ligne) {
	const ici = (await db.examens.get(String(o.id))) as unknown as Ligne | undefined;
	await db.examens.put((ici ? reunis(ici, o, base) : o) as never);
}

/** Une fois, en venant d'une version qui envoyait le carnet : il sort de la file, et l'on retient ce que le compte en a. */
async function preparerCarnet() {
	if (await db.meta.get(CARNET_RECU)) return;
	await enSilence(async () => {
		if (await db.meta.get(CARNET_RECU)) return;
		const recus: CarnetDeCote['recus'] = {};
		const file = ((await db.sortie.toArray()) as Attente[]).filter((a) => a.collection === CARNET);
		const quand = instant(await lireMeta<string>(QUAND));
		for (const o of (await db.examens.toArray()) as unknown as Ligne[]) {
			const k = `${CARNET}:${o.id}`;
			// le doute profite au carnet d'ici : sans version commune sûre, tout se réunit et rien ne s'efface
			if (!file.some((a) => a.cle === k) && !manquees.has(k) && instant(o.modifieLe) <= quand) recus[String(o.id)] = o;
		}
		for (const a of file) if (a.connues?.[0]) recus[a.id] = a.connues[0] as Ligne;
		await db.sortie.bulkDelete(file.map((a) => a.cle));
		await db.meta.put({ cle: CARNET_RECU, valeur: recus });
	});
}

/** Un combat venu du compte : réuni à celui d'ici, sans jamais repartir. */
async function recevoirExamen(r: Distant) {
	const recus = (await lireMeta<CarnetDeCote['recus']>(CARNET_RECU)) ?? {};
	const distant = r.efface ? null : { ...r.contenu, id: r.id };
	if (r.id in recus && pareil(recus[r.id], distant)) return;
	if (distant) await reunirAuCarnet(distant, recus[r.id] ?? undefined);
	else {
		const ici = await db.examens.get(r.id);
		if (ici && instant(ici.modifieLe) <= instant(r.modifie_le)) await db.examens.delete(r.id);
	}
	await db.meta.put({ cle: CARNET_RECU, valeur: { ...recus, [r.id]: distant } });
}

/** Dans la transaction de l'appelant : mis de côté et ôté d'ici ensemble, ou rien ne change. */
async function mettreCarnetDeCote(compte: string) {
	const combats = (await db.examens.toArray()) as unknown as Ligne[];
	const recus = (await lireMeta<CarnetDeCote['recus']>(CARNET_RECU)) ?? {};
	const deja = await lireMeta<CarnetDeCote>(CARNET_DE_COTE + compte);
	const ici = new Set(combats.map((o) => String(o.id)));
	const tous = [
		...combats.map((o) => {
			const la = deja?.combats.find((x) => x.id === o.id);
			return la ? reunis(o, la) : o;
		}),
		...(deja?.combats ?? []).filter((x) => !ici.has(String(x.id)))
	];
	if (tous.length) await db.meta.put({ cle: CARNET_DE_COTE + compte, valeur: { combats: tous, recus: { ...deja?.recus, ...recus } } });
	await db.examens.clear();
	await db.meta.put({ cle: CARNET_RECU, valeur: {} });
}

async function reprendreCarnet(uid: string) {
	const cote = await lireMeta<CarnetDeCote>(CARNET_DE_COTE + uid);
	if (!cote) return;
	await enSilence(async () => {
		for (const o of cote.combats) await reunirAuCarnet(o);
		await db.meta.bulkPut([{ cle: CARNET_RECU, valeur: { ...cote.recus, ...(await lireMeta<CarnetDeCote['recus']>(CARNET_RECU)) } }]);
		await db.meta.delete(CARNET_DE_COTE + uid);
	});
}

/** Combien de combats le compte garde encore ; 0 sans compte ouvert, ou sans réponse du serveur. */
export async function carnetAuServeur(): Promise<number> {
	const uid = session?.user.id;
	if (!uid || (await proprietaire(uid)) !== uid) return 0;
	const { data, error } = await supabase().from('documents').select('id').eq('user_id', uid).eq('collection', CARNET).limit(1000);
	return error ? 0 : (data ?? []).length;
}

/** Tout ce que `distant` dit est ici : chaque compte noté, ou un compte ôté ici depuis. */
function dejaIci(ici: Ligne | undefined, distant: Ligne): boolean {
	if (!ici) return false;
	const depuis = instant(ici.modifieLe) > instant(distant.modifieLe);
	const comptes = (o: Ligne) => (o.comptes ?? {}) as Record<string, Ligne>;
	return Object.entries(comptes(distant)).every(([jour, c]) =>
		['midi', 'soir'].every((m) => (c?.[m] ?? null) === null || depuis || (comptes(ici)[jour]?.[m] ?? null) !== null)
	);
}

/**
 * Retire du compte ouvert ici, et de lui seul, la copie du carnet. D'abord tout est lu et réuni ici, puis relu dans la base de
 * l'appareil ; s'il manque quoi que ce soit, rien n'est effacé. Chaque ligne ne s'efface que dans la version qui vient d'être lue :
 * ce qu'un autre appareil écrit entre-temps reste. Renvoie un message, ou null si le compte ne garde plus rien.
 */
export async function retirerCarnetDuServeur(): Promise<string | null> {
	const uid = session?.user.id;
	if (!uid) return 'Connectez-vous d’abord.';
	const rate = 'Le retrait n’a pas pu se finir. Rien n’est perdu. Réessayez, avec du réseau et un peu de place sur l’appareil.';
	try {
		await synchroniser();
		if (get(etatSync).genre !== 'a_jour' || (await proprietaire(uid)) !== uid || session?.user.id !== uid) return rate;
		const { data, error } = await supabase()
			.from('documents')
			.select('collection,id,contenu,modifie_le,efface,maj_serveur')
			.eq('user_id', uid)
			.eq('collection', CARNET)
			.limit(1000);
		if (error) return rate;
		const lus = (data ?? []) as Distant[];
		const pleins = lus.filter((r) => !r.efface).map((r) => ({ ...r.contenu, id: r.id }) as Ligne);
		await enSilence(async () => {
			for (const r of lus) await recevoirExamen(r);
			// ôté d'ici, ou remis plus ancien par une vieille sauvegarde, alors que cette copie était déjà reçue : elle se réunit
			// encore, sans version commune, plutôt que de se perdre
			for (const o of pleins) {
				const ici = (await db.examens.get(String(o.id))) as unknown as Ligne | undefined;
				if (!ici || instant(ici.modifieLe) < instant(o.modifieLe) || !dejaIci(ici, o)) await reunirAuCarnet(o);
			}
		});
		for (const o of pleins) if (!dejaIci((await db.examens.get(String(o.id))) as unknown as Ligne | undefined, o)) return rate;
		for (const r of lus) {
			if (session?.user.id !== uid) return rate;
			const e = await supabase()
				.from('documents')
				.delete()
				.eq('user_id', uid)
				.eq('collection', CARNET)
				.eq('id', r.id)
				.eq('maj_serveur', r.maj_serveur);
			if (e.error) return rate;
		}
		const reste = await supabase().from('documents').select('id').eq('user_id', uid).eq('collection', CARNET).limit(1);
		if (reste.error) return rate;
		if (reste.data?.length)
			return 'Un autre appareil vient d’écrire dans cette copie : elle est gardée. Mettez-y l’app à jour, puis recommencez.';
		return null;
	} catch (e) {
		console.error(e);
		return rate;
	}
}

/** Une donnée de l'utilisateur est-elle déjà ici ? Sert à proposer « Retrouver mes données » sur une app neuve. */
export async function appNeuve(): Promise<boolean> {
	if (get(etatSync).genre !== 'deconnecte' || (await lireMeta(PROPRIETAIRE))) return false;
	return !(await db.fetes.count()) && !(await db.coches.count()) && !(await db.notes.count()) && !(await lireIntentions()).length;
}
