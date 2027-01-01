/**
 * Compte et synchronisation entre appareils.
 *
 * Principe : chaque appareil garde toutes ses données en local (IndexedDB) et fonctionne hors ligne et sans compte.
 * Chaque écriture de l'utilisateur est notée, avec sa date, dans une file d'envoi (« sortie »), connecté ou non. Une
 * synchronisation :
 *   1. reçoit ce qui a changé sur le serveur depuis la dernière fois ;
 *   2. envoie la file d'envoi.
 * Conflits : le plus récent l'emporte, le serveur gardant toujours la dernière version ; sans écriture en attente ici,
 * c'est donc lui qui a raison. Les suppressions se propagent.
 *
 * Seul part au serveur ce que l'utilisateur a changé ou créé : les textes livrés jamais touchés n'y vont pas, et une
 * vieille copie revenue du compte ne remplace pas une livraison plus récente (sync-fusion.ts).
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
import { db, mettreALaCorbeille, pareil } from './db.ts';
import { habitsActifs } from './habits.ts';
import { META_ARCHIVE, META_BASCULE } from './programme/bascule.ts';
import { planifier as planifierRappels, REGLAGES_DEFAUT } from './rappels.ts';
import { amorcer, DEPART } from './seed.ts';
import { adopter, dateDe, estDepart, fetesEnDouble, fusionner, instant, livre, touche, type Ligne } from './sync-fusion.ts';
import { commenceParLEssentiel, poserDepart } from './seuil.ts';
import { META_JARDIN } from './jardin.ts';
import { fusionnerReponses, META_REPONSES, type ProfilReponses } from './reponses.ts';
import { LOCAL_DU_COMPTE, META_DU_COMPTE, META_LISTES, lireLocal, poserLocal, propreALAppareil } from './sync-reglages.ts';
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
	'versions',
	'examens'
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
}
const entree = (collection: string, id: string, contenu: unknown, quand: string, efface = false): Attente => ({
	cle: `${collection}:${id}`,
	collection,
	id,
	efface,
	contenu: efface ? null : contenu,
	quand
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
/** Transactions de la synchronisation : ce qu'elles écrivent vient du compte, ou est mis en file par elles-mêmes. */
const siennes = new WeakSet<Transaction>();
/** Une livraison est en cours (changement de compte) : les objets livrés ne sont pas des écritures de l'utilisateur. */
let livraison = false;

/** Par transaction, l'état d'avant de chaque objet changé (undefined : créé). */
const changements = new WeakMap<Transaction, Map<string, { collection: string; id: string; avant?: Ligne; apres?: Ligne }>>();

function noter(collection: string, id: string, trans: Transaction, avant: Ligne | undefined, apres?: Ligne) {
	if (siennes.has(trans)) return;
	let suivis = changements.get(trans);
	if (!suivis) {
		changements.set(trans, (suivis = new Map()));
		const tous = suivis;
		// hors de la transaction, une fois qu'elle a réussi ; un échec ne laisse rien
		trans.on(
			'complete',
			() => void Dexie.ignoreTransaction(() => mettreEnFile([...tous.values()], livraison)).catch((e) => console.error(e))
		);
	}
	const k = `${collection}:${id}`;
	const deja = suivis.get(k);
	if (deja) deja.apres = apres;
	else suivis.set(k, { collection, id, avant, apres });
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
			if (avant) file.push(entree(c, id, null, new Date(Math.max(Date.now(), instant(dateDe(avant)))).toISOString(), true));
			continue;
		}
		if (avant && pareil(nettoyer(c, avant), nettoyer(c, o))) continue;
		if (c !== REGLAGES && !touche(c, o) && (livree || (avant && !touche(c, avant)))) continue;
		file.push(entree(c, id, o, date(o, avant)));
	}
	if (!file.length) return;
	await db.sortie.bulkPut(file);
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
		siennes.add(trans);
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
			if (releve[k] !== avant) file.push(entree(REGLAGES, `local:${k}`, { valeur: v }, quand));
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
	if (k === 'hs-theme') theme.set((valeur as Theme) ?? 'auto');
	else if (k === 'hs-theme-heure') reglerBascule({ actif: valeur !== 'non' });
	else if (k === 'hs-theme-soir') reglerBascule({ soir: valeur ?? '' });
	else if (k === 'hs-theme-matin') reglerBascule({ matin: valeur ?? '' });
	else if (k === 'hs-theme-choisi') revoirTheme();
	else if (k === 'hs-da') direction.set(lireDirection(valeur));
	else if (k === 'hs-eglise') eglise.set(valeur === 'oui');
	else if (k === 'hs-habits') habitsActifs.set(valeur !== 'non');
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
		else await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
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
	await enSilence(async () => {
		const file = await db.sortie.toArray();
		const gardees = (await db.meta.toArray()).filter(
			(m) => propreALAppareil(m.cle) && ![DEJA, CURSEUR].some((p) => m.cle.startsWith(p)) && ![QUAND, LOCAUX].includes(m.cle)
		);
		const actif = (await lireMeta<{ actif?: boolean }>('rappels'))?.actif;
		for (const t of db.tables) await t.clear();
		await db.meta.bulkPut(gardees);
		if (actif !== undefined) await db.meta.put({ cle: 'rappels', valeur: { actif } });
		if (ancien && file.length) await db.meta.put({ cle: DE_COTE + ancien, valeur: file });
		await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
	});
	for (const [k, v] of Object.entries(LOCAL_DU_COMPTE)) await recevoirLocal(k, v);
	livraison = true;
	try {
		await amorcer();
	} finally {
		livraison = false;
	}
}

/** Remet en place ce qui avait été mis de côté pour ce compte. */
async function reprendreDeCote(uid: string) {
	const file = await lireMeta<Attente[]>(DE_COTE + uid);
	if (!file) return;
	await enSilence(async () => {
		for (const a of file) {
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

async function executer(s: Session) {
	const uid = s.user.id;
	const courriel = s.user.email ?? '';
	let quand: string | undefined;
	try {
		const p = await proprietaire(uid);
		if (p && p !== uid) return etatSync.set({ genre: 'choix', courriel });
		quand = await lireMeta<string>(QUAND);
		etatSync.set({ genre: 'en_cours', courriel, quand });
		await db.meta.put({ cle: PROPRIETAIRE, valeur: uid });
		await reprendreDeCote(uid);
		await ecarterLivraisons();
		await releverLocaux();
		const premiere = !(await lireMeta(DEJA + uid));
		const complete = !(await lireMeta(CURSEUR + uid));
		// ce qui a été fait ici avant de se connecter attend, avec sa date, la rencontre avec le compte
		if (premiere) await completer();
		const rappelsAvant = JSON.stringify(await lireMeta('rappels'));
		const servait = premiere && (await dejaServi());
		const avaitDepart = commenceParLEssentiel();
		const vus = await recevoir(uid, premiere);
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
		await envoyer(uid);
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
async function envoyer(user_id: string) {
	const file = (await db.sortie.toArray()) as Attente[];
	await envoyerLots(
		user_id,
		file.filter((a) => a.collection !== REGLAGES)
	);
	try {
		await envoyerLots(
			user_id,
			file.filter((a) => a.collection === REGLAGES)
		);
	} catch (e) {
		// serveur qui n'accepte pas encore cette collection (migration du 26 déc. 2026) : les réglages attendent en file,
		// sans retenir le reste
		if ((e as { code?: string }).code !== '23514') throw e;
	}
}

async function envoyerLots(user_id: string, file: Attente[]) {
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
		const { error } = await supabase().from('documents').upsert(lignes, { onConflict: 'user_id,collection,id' });
		if (error) throw Object.assign(new Error(error.message), { code: error.code });
		// on ne retire de la file que ce qui n'a pas été réécrit entre-temps
		await db.transaction('rw', db.sortie, async () => {
			const actuels = await db.sortie.bulkGet(lot.map((a) => a.cle));
			await db.sortie.bulkDelete(lot.filter((a, k) => JSON.stringify(actuels[k]) === JSON.stringify(a)).map((a) => a.cle));
		});
	}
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

/** Reçoit ce qui a changé depuis le curseur de ce compte, et l'applique. Renvoie les clés vues. */
async function recevoir(uid: string, premiere: boolean): Promise<Set<string>> {
	const vus = new Set<string>();
	const curseur = await lireMeta<string>(CURSEUR + uid);
	let depuis = new Date(Math.max(0, instant(curseur) - RECUL)).toISOString();
	// pages successives : chacune repart du dernier instant lu, en passant les documents de cet instant déjà reçus ;
	// un document réécrit pendant la lecture n'en décale donc pas d'autres
	let passes = 0;
	const orphelins: Distant[] = [];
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
		orphelins.push(...(await appliquer(lignes, premiere)));
		const fin = lignes[lignes.length - 1].maj_serveur;
		const deLaFin = lignes.filter((r) => r.maj_serveur === fin).length;
		passes = fin === depuis ? passes + deLaFin : deLaFin;
		depuis = fin;
		if (lignes.length < PAGE) break;
	}
	await rendreOrphelins(orphelins);
	// le curseur n'avance qu'une fois tout reçu
	if (vus.size) await db.meta.put({ cle: CURSEUR + uid, valeur: depuis });
	else if (!curseur) await db.meta.put({ cle: CURSEUR + uid, valeur: DEPART });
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

/** Réglages réunis clé par clé (fusionnerReponses), à chaque rencontre. */
const REUNIS: readonly string[] = [META_REPONSES, META_JARDIN];

/** Un réglage du compte et celui fait ici avant de se connecter. */
function fusionnerReglage(id: string, local: unknown, distant: unknown, localPlusRecent: boolean): unknown {
	const k = id.slice('meta:'.length);
	if (id.startsWith('meta:') && META_LISTES.includes(k)) return [...new Set([...(distant as unknown[]), ...(local as unknown[])])];
	// seules les heures changées ici comptent : accepter les rappels sur une app neuve pose les heures d'usage
	if (k === 'rappels')
		return {
			...(distant as object),
			...Object.fromEntries(Object.entries(local as object).filter(([c, v]) => v !== REGLAGES_DEFAUT[c as keyof typeof REGLAGES_DEFAUT]))
		};
	// un compte qui a déjà renoncé à « l'essentiel d'abord » ne le reprend pas d'un appareil neuf
	if (id === DEPART_ESSENTIEL) return distant;
	if (REUNIS.includes(k)) return fusionnerReponses(local as ProfilReponses, distant as ProfilReponses);
	return localPlusRecent ? local : distant;
}

/** Applique une page. Renvoie les vieux textes livrés que la base n'a pas (rendreOrphelins). */
function appliquer(lignes: Distant[], premiere: boolean): Promise<Distant[]> {
	return enSilence(async () => {
		const orphelins: Distant[] = [];
		for (const r of lignes) {
			const k = `${r.collection}:${r.id}`;
			const a = (await db.sortie.get(k)) as Attente | undefined;
			const plusRecent = !!a && instant(dateAttente(a)) > instant(r.modifie_le);
			const renvoyer = (contenu: unknown) => db.sortie.put(entree(r.collection, r.id, contenu, new Date().toISOString()));

			if (r.collection === REGLAGES) {
				const distant = r.efface ? undefined : r.contenu.valeur;
				// les réponses du profil et les gestes du jardin se réunissent toujours un à un : deux appareils répondent chacun à leur question
				if ((premiere || REUNIS.some((x) => r.id === `meta:${x}`)) && a && !a.efface && distant !== undefined) {
					const v = fusionnerReglage(r.id, (a.contenu as Ligne).valeur, distant, plusRecent);
					await poserReglage(r.id, v);
					if (pareil(v, distant)) await db.sortie.delete(k);
					else await renvoyer({ valeur: v });
				} else if (!plusRecent) {
					await poserReglage(r.id, distant);
					if (a) await db.sortie.delete(k);
				}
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
			if (plusRecent) continue;
			// changé ici sans que la file le dise (envoi manqué par une version d'avant) : ne pas l'écraser
			if (!a && local && instant(local.modifieLe) > instant(r.modifie_le) && touche(c, local) && !pareil(local, distant)) {
				await db.sortie.put(entree(c, r.id, local, dateDe(local)));
				continue;
			}
			if (a) await db.sortie.delete(k);
			if (!local && c === 'textes' && estDepart(r.modifie_le) && livre(c, distant) && !touche(c, distant)) {
				orphelins.push(r);
				continue;
			}
			const o = adopter(c, local, distant, r.modifie_le);
			if (o) await table(c).put(o);
		}
		return orphelins;
	});
}

/** La version perdante d'une première rencontre reste dans l'historique de l'objet, ici et dans le compte. */
async function garderVersion(c: Collection, perdante: Ligne) {
	const { original: _o, creeLe: _c, modifieLe: _m, supprimeLe: _s, ...contenu } = perdante;
	const v = { table: c, objetId: String(perdante.id), date: dateDe(perdante), contenu: JSON.stringify(contenu) };
	if ((await semblables('versions', cle('versions', v))).length) return;
	await db.versions.add(v as never);
	await db.sortie.put(entree('versions', cle('versions', v), v, new Date().toISOString()));
}

/** Une donnée de l'utilisateur est-elle déjà ici ? Sert à proposer « Retrouver mes données » sur une app neuve. */
export async function appNeuve(): Promise<boolean> {
	if (get(etatSync).genre !== 'deconnecte' || (await lireMeta(PROPRIETAIRE))) return false;
	return !(await db.fetes.count()) && !(await db.coches.count()) && !(await db.notes.count());
}
