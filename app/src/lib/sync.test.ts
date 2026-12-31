/**
 * Synchronisation, de bout en bout : la vraie base (IndexedDB en mémoire, une par appareil), la vraie livraison (seed.ts)
 * et un faux serveur qui suit les règles de supabase/migrations (le plus récent gagne, collections permises, jsonb qui
 * ne garde pas l'ordre des champs, dates écrites « +00:00 »). Aucune requête ne sort.
 */
import * as seuil from './seuil.ts';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { get } from 'svelte/store';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decouper, textesCites } from '../../scripts/lots.mjs';
import type { FetePerso, NoteJour, Pratique, Texte } from './types.ts';

type Ligne = Record<string, unknown>;
interface Doc {
	user_id: string;
	collection: string;
	id: string;
	contenu: Ligne;
	modifie_le: string;
	efface: boolean;
	maj_serveur: string;
}

// ------------------------------------------------------------------ le serveur
/** Collections permises par la dernière migration du dépôt. */
const permises = (dossier = '../supabase/migrations') =>
	readdirSync(dossier)
		.sort()
		.map((f) => readFileSync(`${dossier}/${f}`, 'utf-8').match(/check \(collection in \(([^)]+)\)/)?.[1])
		.filter(Boolean)
		.at(-1)!
		.match(/[a-z]+/g)!;

const jsonb = (v: unknown): unknown =>
	Array.isArray(v)
		? v.map(jsonb)
		: v && typeof v === 'object'
			? Object.fromEntries(
					Object.entries(v)
						.filter(([, x]) => x !== undefined)
						.sort(([a], [b]) => a.length - b.length || (a < b ? -1 : 1))
						.map(([k, x]) => [k, jsonb(x)])
				)
			: v;
const enUtc = (d: string) => new Date(d).toISOString().replace('Z', '+00:00');

class Serveur {
	docs = new Map<string, Doc>();
	envois: Doc[] = [];
	collections: string[] = permises();
	/** Fait échouer la prochaine requête. */
	panne = false;
	private micro = 0;
	/** Heure de la transaction, à la microseconde. */
	heure() {
		return new Date().toISOString().replace('Z', `${String(++this.micro % 1000).padStart(3, '0')}+00:00`);
	}
	upsert(uid: string, lignes: Omit<Doc, 'maj_serveur'>[]) {
		if (this.panne) return ((this.panne = false), { error: { message: 'coupure' } });
		if (lignes.some((l) => !this.collections.includes(l.collection)))
			return { error: { code: '23514', message: 'documents_collection_check' } };
		expect(new Set(lignes.map((l) => `${l.collection}:${l.id}`)).size).toBe(lignes.length);
		const maj_serveur = this.heure();
		for (const l of lignes) {
			expect(l.user_id).toBe(uid);
			const d = { ...l, contenu: jsonb(l.contenu) as Ligne, modifie_le: enUtc(l.modifie_le), maj_serveur };
			this.envois.push(d);
			const k = `${uid}/${l.collection}:${l.id}`;
			const avant = this.docs.get(k);
			if (avant && Date.parse(d.modifie_le) < Date.parse(avant.modifie_le)) continue;
			this.docs.set(k, d);
		}
		return { error: null };
	}
	de(uid: string) {
		return [...this.docs.values()].filter((d) => d.user_id === uid);
	}
	doc(uid: string, cle: string) {
		return this.docs.get(`${uid}/${cle}`);
	}
	/** Une ligne laissée par une version d'avant de l'app. */
	poser(uid: string, collection: string, contenu: Ligne, modifie_le = String(contenu.modifieLe), efface = false) {
		this.docs.set(`${uid}/${collection}:${contenu.id}`, {
			user_id: uid,
			collection,
			id: String(contenu.id),
			contenu: jsonb(contenu) as Ligne,
			modifie_le: enUtc(modifie_le),
			efface,
			maj_serveur: this.heure()
		});
	}
	lire(uid: string, depuis: string, a: number, b: number) {
		if (this.panne) return ((this.panne = false), { data: null, error: { message: 'coupure' } });
		const data = this.de(uid)
			.filter((d) => (depuis.includes('+') ? d.maj_serveur >= depuis : Date.parse(d.maj_serveur) >= Date.parse(depuis)))
			.sort((x, y) => (x.maj_serveur + x.collection + x.id < y.maj_serveur + y.collection + y.id ? -1 : 1))
			.slice(a, b + 1);
		return { data: structuredClone(data), error: null };
	}
}

// ------------------------------------------------------------------ les appareils
const DEPART = '2000-01-01T00:00:00.000Z';
const SOURCE = { ouvrage: 'Essai', edition: '', page: '', url: '' };
const piece = (id: string, corps: string, revision = 0) => ({
	id,
	titre: `Titre ${id}`,
	partie: 'essai',
	categorie: 'essai',
	corps,
	latin: '',
	usage: '',
	indulgence: '',
	source: SOURCE,
	...(revision ? { revision } : {})
});
/** Une version de l'app : ce qu'elle livre. */
interface App {
	pieces: ReturnType<typeof piece>[];
	roues?: Ligne[];
	reels?: boolean;
	/** Le réseau tombe avant la suite des textes. */
	coupee?: () => boolean;
	/** Le serveur refuse ce fichier (503). */
	refuse?: (u: string) => boolean;
	/** Ce fichier est coupé en route. */
	coupe?: (u: string) => boolean;
}
const APP: App = { pieces: ['a', 'b', 'c', 'd'].map((x) => piece(x, `Corps de ${x}.`)) };

const nomDuLot = (u: string) => u.split('/').pop()!.replace('.json', '');
let reelsLus: ReturnType<typeof decouper> | undefined;
const lotsReels = () =>
	(reelsLus ??= decouper(JSON.parse(readFileSync('../data/prieres/sources.json', 'utf-8')).pieces, textesCites('..')));
const livrer = (app: App) => async (u: string) => {
	const rep = (x: unknown) => ({ ok: x !== undefined, json: async () => structuredClone(x) });
	if (app.coupe?.(u)) throw new TypeError('Failed to fetch');
	if (app.refuse?.(u)) return { ok: false, status: 503, json: async () => ({}) };
	if (app.reels) {
		const reels = u.includes('/prieres/') && lotsReels();
		if (reels && u.endsWith('sources-manifeste.json')) return rep(reels.manifeste);
		if (reels && u.includes('/textes/')) return rep({ pieces: reels.lots[nomDuLot(u)] });
		const f = `../data${u.replace('/data', '')}`;
		return rep(existsSync(f) ? JSON.parse(readFileSync(f, 'utf-8')) : undefined);
	}
	if (u.endsWith('jardin.json')) return rep({ pieces: [] });
	if (app.coupee?.() && u.includes('suite-')) throw new TypeError('Failed to fetch');
	// « a » et « b » avant le premier écran, le reste ensuite
	const { manifeste, lots } = decouper(app.pieces, new Set(['a', 'b']));
	if (u.endsWith('sources-manifeste.json')) return rep(manifeste);
	if (u.includes('/textes/')) return rep({ pieces: lots[nomDuLot(u)] });
	if (u.endsWith('roues.json')) return rep({ roues: app.roues ?? [] });
	return rep(undefined);
};

class Stockage {
	m = new Map<string, string>();
	getItem(k: string) {
		return this.m.get(k) ?? null;
	}
	setItem(k: string, v: string) {
		this.m.set(k, v);
		Object.assign(this, { [k]: v });
	}
	removeItem(k: string) {
		this.m.delete(k);
		delete (this as Record<string, unknown>)[k];
	}
}

const actuel = vi.hoisted(() => ({ appareil: null as unknown }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => (actuel.appareil as Appareil).client }));

let serveur: Serveur;
const ouverts: Appareil[] = [];
class Appareil {
	usine = new IDBFactory();
	stockage = new Stockage();
	uid: string | null = null;
	rappel: (evt: string, s: unknown) => void = () => undefined;
	db!: typeof import('./db.ts').db;
	base!: typeof import('./db.ts');
	sync!: typeof import('./sync.ts');
	suite!: () => Promise<void>;
	session = () => (this.uid ? { user: { id: this.uid, email: `${this.uid}@exemple.invalid` } } : null);
	client = {
		auth: {
			onAuthStateChange: (f: (evt: string, s: unknown) => void) => {
				this.rappel = f;
				f('INITIAL_SESSION', this.session());
			},
			signOut: async () => {
				this.uid = null;
				this.rappel('SIGNED_OUT', null);
				return { error: null };
			}
		},
		from: () => {
			let depuis = '';
			const q = {
				select: () => q,
				order: () => q,
				gte: (_c: string, v: string) => ((depuis = v), q),
				range: async (a: number, b: number) => serveur.lire(this.uid!, depuis, a, b),
				upsert: async (l: Doc[]) => serveur.upsert(this.uid!, l),
				delete: () => ({
					eq: async (_c: string, uid: string) => {
						for (const d of serveur.de(uid)) serveur.docs.delete(`${uid}/${d.collection}:${d.id}`);
						return { error: null };
					}
				})
			};
			return q;
		}
	};
	/** Lance l'app : modules neufs, livraison, puis compte, comme +layout.svelte. */
	async ouvrir(app = APP) {
		this.poser();
		vi.stubGlobal('fetch', livrer(app));
		vi.resetModules();
		Dexie.dependencies.indexedDB = this.usine as never;
		Dexie.dependencies.IDBKeyRange = IDBKeyRange as never;
		this.base = await import('./db.ts');
		this.db = this.base.db;
		const { amorcer, livrerLaSuite } = await import('./seed.ts');
		this.suite = () => livrerLaSuite();
		this.sync = await import('./sync.ts');
		await amorcer();
		await this.sync.initialiserCompte();
		await this.suite().catch(() => undefined);
		await this.fini();
		return this;
	}
	poser() {
		actuel.appareil = this;
		vi.stubGlobal('localStorage', this.stockage);
		if (!ouverts.includes(this)) ouverts.push(this);
		return this;
	}
	/** Laisse la file d'envoi se remplir, puis synchronise ; deux fois, pour ce qui serait né de la première. */
	async fini(fois = 2) {
		this.poser();
		for (let i = 0; i < fois; i++) {
			await new Promise((ok) => setTimeout(ok, 25));
			await this.sync.synchroniser();
		}
		await new Promise((ok) => setTimeout(ok, 25));
	}
	async connecter(uid: string) {
		this.poser();
		this.uid = uid;
		this.rappel('SIGNED_IN', this.session());
		await this.fini();
		return this;
	}
	etat = () => get(this.sync.etatSync);
	texte = (id: string) => this.db.textes.get(id) as Promise<Texte>;
	attente = async () => (await this.db.sortie.toArray()).map((x) => x.cle);
	fete = (id: string, o: Partial<FetePerso> = {}) =>
		this.base.creer<FetePerso>('fetes', {
			id,
			origine: 'personnel',
			titre: 'Anniversaire',
			genre: 'anniversaire',
			mois: 3,
			jour: 19,
			annee: 2001,
			rappelVeille: true,
			notes: '',
			profil: 'bapteme',
			...o
		});
	note = (id: string, corps: string) => this.base.creer<NoteJour>('notes', { id: `note:${id}`, origine: 'personnel', date: id, corps });
	async cocher(elementId: string, date = '2027-01-10') {
		await this.db.coches.add({ date, elementId, rang: 0, horodatage: new Date().toISOString() });
	}
}
const neuf = (app?: App) => new Appareil().ouvrir(app);
/** Le temps passe : deux changements n'ont pas la même date. */
const plusTard = () => new Promise((ok) => setTimeout(ok, 5));

beforeEach(() => {
	serveur = new Serveur();
	vi.stubGlobal('window', new EventTarget());
	vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }));
	vi.stubGlobal('navigator', { onLine: true });
});
afterEach(async () => {
	for (const a of ouverts.splice(0)) {
		await a.db.delete();
		a.uid = null;
	}
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

const U = 'marthe';

describe('réinstallation', () => {
	it('tout revient, et rien de livré n’écrase ce que l’utilisateur a changé, supprimé ou créé', async () => {
		const a = await neuf();
		await a.connecter(U);
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'Ma version.' });
		await a.db.textes.update('b', { favori: true });
		await a.base.mettreALaCorbeille('textes', 'c');
		await a.base.supprimerDefinitivement('textes', 'd');
		await a.fete('f');
		await a.note('2027-01-10', 'Une note.');
		await a.cocher('prog:angelus');
		await a.db.faits.add({ pratiqueId: 'p', date: '2027-01-10', horodatage: new Date().toISOString() });
		await a.db.programme.put({ id: 'angelus', heures: ['06:30'], modifieLe: new Date().toISOString() });
		await a.db.examens.put({ id: 'x', modifieLe: new Date().toISOString() } as never);
		await a.base.creer('recueils', { id: 'r', origine: 'personnel', titre: 'Recueil' } as never);
		await a.base.creer('meditations', { id: 'm', origine: 'personnel', recueilId: 'r', rang: 0 } as never);
		await a.db.meta.bulkPut([
			{ cle: 'rappels', valeur: { actif: true, matin: '05:45' } },
			{ cle: 'couronnes-vues', valeur: ['k1'] },
			{ cle: 'communion-intentions', valeur: ['Une intention'] },
			{ cle: 'recueils-masques', valeur: ['z'] },
			{ cle: 'marque-somme', valeur: { ref: 'I, 1', date: '2027-01-10' } }
		]);
		a.stockage.setItem('hs-theme', 'nuit');
		a.stockage.setItem('hs-da', 'grecque');
		const bascule = {
			'hs-theme-heure': 'non',
			'hs-theme-soir': '19:30',
			'hs-theme-matin': '06:15',
			'hs-theme-choisi': '2027-01-10T18:00:00.000Z'
		};
		for (const [k, v] of Object.entries(bascule)) a.stockage.setItem(k, v);
		a.stockage.setItem('chapelet-grains', '{"n":12}');
		await a.fini();
		expect(await a.attente()).toEqual([]);
		expect(a.etat().genre).toBe('a_jour');

		await plusTard();
		const b = await neuf();
		expect((await b.texte('a')).corps).toBe('Corps de a.');
		await b.connecter(U);
		expect((await b.texte('a')).corps).toBe('Ma version.');
		expect((await b.texte('b')).favori).toBe(true);
		expect((await b.texte('c')).supprimeLe).toBeTruthy();
		expect(await b.texte('d')).toBeUndefined();
		for (const t of ['fetes', 'notes', 'coches', 'faits', 'programme', 'examens', 'recueils', 'meditations', 'versions'] as const)
			expect(
				(await b.db.table(t).toArray()).map((o) => ({ ...o, ...(typeof o.id === 'number' ? { id: 0 } : {}) })),
				t
			).toEqual((await a.db.table(t).toArray()).map((o) => ({ ...o, ...(typeof o.id === 'number' ? { id: 0 } : {}) })));
		// les rappels sont à réactiver sur cet appareil, avec les mêmes heures
		expect((await b.db.meta.get('rappels'))?.valeur).toEqual({ matin: '05:45' });
		for (const k of ['couronnes-vues', 'communion-intentions', 'recueils-masques', 'marque-somme'])
			expect(await b.db.meta.get(k)).toEqual(await a.db.meta.get(k));
		expect(b.stockage.getItem('hs-theme')).toBe('nuit');
		expect(b.stockage.getItem('hs-da')).toBe('grecque');
		for (const [k, v] of Object.entries(bascule)) expect(b.stockage.getItem(k), k).toBe(v);
		expect(b.stockage.getItem('chapelet-grains')).toBe('{"n":12}');
		expect(await b.attente()).toEqual([]);

		// et rien n'a changé au serveur, ni au lancement suivant
		const avant = serveur.envois.length;
		await b.ouvrir();
		await b.fini();
		expect(serveur.envois.slice(avant).map((d) => `${d.collection}:${d.id}`)).toEqual([]);
		expect(await b.texte('d')).toBeUndefined();
		expect((await b.texte('c')).supprimeLe).toBeTruthy();
	});

	it('une connexion coupée au milieu reprend sans rien perdre', async () => {
		const a = await (await neuf()).connecter(U);
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'Ma version.' });
		await a.fini();
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const b = await neuf();
		serveur.panne = true;
		b.uid = U;
		const etats: string[] = [];
		b.sync.etatSync.subscribe((e) => etats.push(e.genre));
		b.rappel('SIGNED_IN', b.session());
		await vi.waitFor(() => expect(etats).toContain('erreur'));
		await b.fini();
		expect(b.etat().genre).toBe('a_jour');
		expect((await b.texte('a')).corps).toBe('Ma version.');
		expect(serveur.doc(U, 'textes:a')?.contenu.corps).toBe('Ma version.');
	});

	it('l’appareil neuf n’envoie rien de ce qui est livré, même avec toutes les données réelles', async () => {
		const a = await neuf({ pieces: [], reels: true });
		expect(await a.db.textes.count()).toBeGreaterThan(900);
		expect(await a.db.pratiques.count()).toBeGreaterThan(50);
		await a.connecter(U);
		expect(a.etat().genre).toBe('a_jour');
		expect(serveur.envois).toEqual([]);
		await a.db.textes.update('paroissien:litanies-saint-nom', { favori: true });
		await a.fini();
		expect(serveur.envois.map((d) => d.id)).toEqual(['paroissien:litanies-saint-nom']);
	}, 60_000);
});

describe('deux appareils', () => {
	it('chaque changement passe de l’un à l’autre ; le plus récent l’emporte', async () => {
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		await a.poser().fete('f');
		await a.fini();
		await b.fini();
		expect(await b.db.fetes.get('f')).toMatchObject({ jour: 19 });

		await b.base.enregistrer('fetes', { ...(await b.db.fetes.get('f'))!, jour: 20 });
		await plusTard();
		await a.base.enregistrer('fetes', { ...(await a.db.fetes.get('f'))!, jour: 21 });
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect((await x.db.fetes.get('f'))?.jour).toBe(21);

		await b.base.supprimerDefinitivement('fetes', 'f');
		await b.fini();
		await a.fini();
		expect(await a.db.fetes.get('f')).toBeUndefined();
	});
	it('coche mise puis ôtée, corbeille et retour, original restauré', async () => {
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		await a.cocher('x');
		await a.base.mettreALaCorbeille('textes', 'b');
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'Ma version.' });
		await a.fini();
		await b.fini();
		expect(await b.db.coches.count()).toBe(1);
		await b.db.coches.clear();
		await b.base.sortirDeLaCorbeille('textes', 'b');
		await b.base.restaurerOriginal('textes', 'a');
		await b.fini();
		await a.fini();
		expect(await a.db.coches.count()).toBe(0);
		expect((await a.texte('b')).supprimeLe).toBeUndefined();
		expect((await a.texte('a')).corps).toBe('Corps de a.');
		expect(a.base.estModifie(await a.texte('a'))).toBe(false);
	});
	it('un champ imbriqué part entier', async () => {
		const a = await (await neuf()).connecter(U);
		await a.base.enregistrer('textes', { ...(await a.texte('a')), source: { ...SOURCE, page: '12' } });
		await a.fini();
		expect(serveur.doc(U, 'textes:a')?.contenu).toMatchObject({ source: { ouvrage: 'Essai', page: '12' } });
		expect(serveur.doc(U, 'textes:a')?.contenu).not.toHaveProperty(['source.page']);
	});
	it('l’heure des rappels passe, leur activation non', async () => {
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		await b.db.meta.put({ cle: 'rappels', valeur: { actif: false, soir: '21:00' } });
		await b.fini();
		await plusTard();
		await a.db.meta.put({ cle: 'rappels', valeur: { actif: true, soir: '20:15' } });
		await a.fini();
		await b.fini();
		expect((await b.db.meta.get('rappels'))?.valeur).toEqual({ actif: false, soir: '20:15' });
	});
	it('sauvegarde restaurée : elle gagne, et les textes livrés ne partent pas', async () => {
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await a.fini();
		const s = structuredClone(await a.base.exporter());
		expect((s.tables.meta as { cle: string }[]).some((m) => m.cle.startsWith('sync-'))).toBe(false);
		await a.base.supprimerDefinitivement('fetes', 'f');
		await a.fete('g', { profil: 'patron' });
		await a.fini();
		const n = serveur.envois.length;
		await new Promise((ok) => setTimeout(ok, 1100)); // la sauvegarde n'est pas de l'instant
		await a.base.importer(s, 'remplacer');
		await a.fini();
		expect(serveur.envois.slice(n).map((d) => [d.collection, d.id, d.efface])).toEqual([
			['fetes', 'f', false],
			['fetes', 'g', true]
		]);
		const b = await (await neuf()).connecter(U);
		expect((await b.db.fetes.toArray()).map((f) => f.id)).toEqual(['f']);
	});
});

describe('données faites avant de se connecter', () => {
	it('partent toutes au premier compte', async () => {
		const a = await neuf();
		await a.fete('f');
		await a.cocher('x');
		a.stockage.setItem('hs-theme', 'nuit');
		await a.db.textes.update('b', { favori: true });
		await a.ouvrir();
		await a.connecter(U);
		expect(serveur.de(U).map((d) => `${d.collection}:${d.id}`)).toEqual(
			['fetes:f', 'coches:2027-01-10|x|0', 'textes:b', 'reglages:local:hs-theme'].sort(
				(x, y) =>
					serveur.de(U).findIndex((d) => `${d.collection}:${d.id}` === x) - serveur.de(U).findIndex((d) => `${d.collection}:${d.id}` === y)
			)
		);
		expect(serveur.de(U)).toHaveLength(4);
	});
	it('se fondent avec un compte existant sans l’écraser', async () => {
		const a = await (await neuf()).connecter(U);
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'Ma version.' });
		await a.base.enregistrer('textes', { ...(await a.texte('c')), corps: 'C, au compte.' });
		await a.base.mettreALaCorbeille('textes', 'd');
		await a.fete('f1', { jour: 1 });
		await a.fete('s1', { profil: 'patron', titre: 'Saint Joseph', annee: undefined });
		await a.note('2027-01-10', 'Du compte.');
		await a.cocher('x');
		await a.db.programme.put({ id: 'angelus', heures: ['06:30'], modifieLe: new Date().toISOString() });
		await a.db.meta.bulkPut([
			{ cle: 'communion-intentions', valeur: ['Au compte'] },
			{ cle: 'rappels', valeur: { actif: true, matin: '05:45', soir: '21:00' } }
		]);
		await a.fini();

		await plusTard();
		const b = await neuf();
		await b.db.textes.update('a', { favori: true }); // favori posé sur le texte livré, plus récent que la réécriture
		await b.base.enregistrer('textes', { ...(await b.texte('c')), corps: 'C, d’ici.' });
		await b.fete('f2', { jour: 2 });
		await b.fete('s2', { profil: 'patron', titre: 'Saint Joseph', annee: undefined });
		await b.note('2027-01-10', 'D’ici.');
		await b.cocher('x');
		await b.cocher('y');
		await b.db.programme.put({ id: 'angelus', actif: false, modifieLe: new Date().toISOString() });
		await b.db.meta.bulkPut([
			{ cle: 'communion-intentions', valeur: ['Ici'] },
			{ cle: 'rappels', valeur: { ...(await import('./rappels.ts')).REGLAGES_DEFAUT, actif: true, soir: '20:00' } }
		]);
		await b.connecter(U);
		await b.fini();
		await a.fini();
		for (const x of [b, a]) {
			expect(await x.texte('a')).toMatchObject({ corps: 'Ma version.', favori: true });
			expect((await x.texte('c')).corps).toBe('C, d’ici.');
			// la version perdante est dans l'historique
			expect((await x.base.versions('textes', 'c')).map((v) => JSON.parse(v.contenu).corps)).toContain('C, au compte.');
			expect((await x.texte('d')).supprimeLe).toBeTruthy();
			const fetes = (await x.db.fetes.toArray()).filter((f) => !f.supprimeLe);
			expect(fetes.filter((f) => f.profil === 'bapteme').map((f) => f.jour)).toEqual([2]);
			expect(fetes.filter((f) => f.profil === 'patron')).toHaveLength(1);
			expect((await x.db.notes.get('note:2027-01-10'))?.corps).toBe('Du compte.\n\nD’ici.');
			expect((await x.db.coches.toArray()).map((c) => c.elementId).sort()).toEqual(['x', 'y']);
			expect(await x.db.programme.get('angelus')).toMatchObject({ heures: ['06:30'], actif: false });
			expect((await x.db.meta.get('communion-intentions'))?.valeur).toEqual(['Au compte', 'Ici']);
			expect((await x.db.meta.get('rappels'))?.valeur).toMatchObject({ matin: '05:45', soir: '20:00' });
		}
	});
	it('les réponses du profil se réunissent une à une, la plus récente l’emporte', async () => {
		const rep = (reponses: Record<string, [string, string]>) => {
			const r = Object.fromEntries(Object.entries(reponses).map(([k, [v, le]]) => [k, { v, le }]));
			return {
				cle: 'profil-reponses',
				valeur: {
					date: Object.values(r)
						.map((x) => x.le)
						.sort()
						.at(-1)!,
					reponses: r
				}
			};
		};
		const lire = async (x: Appareil) =>
			Object.fromEntries(
				Object.entries(((await x.db.meta.get('profil-reponses'))?.valeur as { reponses: Record<string, { v: string }> }).reponses).map(
					([k, r]) => [k, r.v]
				)
			);
		const a = await (await neuf()).connecter(U);
		await a.db.meta.put(rep({ cordon: ['non', '2026-01-02T10:00:00.000Z'], medaille: ['oui', '2026-01-02T10:00:00.000Z'] }));
		await a.fini();
		// une app réinstallée où l'on n'a répondu qu'à deux questions, avant de retrouver son compte
		const b = await neuf();
		await b.db.meta.put(rep({ cordon: ['oui', '2026-01-05T10:00:00.000Z'], carmel: ['porte', '2026-01-05T10:00:00.000Z'] }));
		await b.connecter(U);
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect(await lire(x)).toEqual({ cordon: 'oui', medaille: 'oui', carmel: 'porte' });
		// plus tard, chacun répond à une question avant de synchroniser : aucune des deux réponses ne se perd
		const maintenant = () => new Date().toISOString();
		const garde = (await a.db.meta.get('profil-reponses'))!.valeur as { reponses: Record<string, unknown> };
		await a.db.meta.put({
			cle: 'profil-reponses',
			valeur: { date: maintenant(), reponses: { ...garde.reponses, michel: { v: 'oui', le: maintenant() } } }
		});
		await plusTard();
		await b.db.meta.put({
			cle: 'profil-reponses',
			valeur: { date: maintenant(), reponses: { ...garde.reponses, medaille: { v: 'non', le: maintenant() } } }
		});
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect(await lire(x)).toEqual({ cordon: 'oui', medaille: 'non', carmel: 'porte', michel: 'oui' });
	});
});

describe('« l’essentiel d’abord », pour les seules installations nouvelles', () => {
	const DEPART_CLE = 'seuil-depart';
	const vu = (a: Appareil) => {
		a.poser();
		return seuil.seuilDu('2027-01-10');
	};
	const nouveau = async () => {
		const a = await neuf();
		a.stockage.setItem(DEPART_CLE, 'praecipua');
		return a;
	};
	it('un compte neuf le garde, et le rend au second appareil neuf', async () => {
		const a = await (await nouveau()).connecter(U);
		expect(vu(a)).toBe('praecipua');
		const b = await (await neuf()).connecter(U);
		expect(vu(b)).toBe('praecipua');
	});
	it('un compte qui servait déjà ne le reçoit pas : l’appareil neuf y renonce, l’ancien ne change pas', async () => {
		const a = await (await neuf()).connecter(U);
		await a.cocher('prog:angelus');
		await a.fini();
		const b = await (await nouveau()).connecter(U);
		await a.fini();
		expect([vu(a), vu(b)]).toEqual(['supererogatoria', 'supererogatoria']);
		expect([...b.stockage.m.keys()]).not.toContain(DEPART_CLE);
	});
	it('un appareil qui servait déjà, sans compte, garde sa liste entière ; aucun appareil neuf ne le ramène', async () => {
		const a = await (await nouveau()).connecter(U);
		const b = await neuf();
		await b.cocher('prog:angelus');
		await b.connecter(U);
		expect(vu(b)).toBe('supererogatoria');
		const c = await (await nouveau()).connecter(U);
		await a.fini();
		expect([vu(a), vu(b), vu(c)]).toEqual(['supererogatoria', 'supererogatoria', 'supererogatoria']);
	});
	it('« Tout » choisi reste « Tout », par le compte et par la sauvegarde', async () => {
		const a = await (await nouveau()).connecter(U);
		a.stockage.setItem('seuil-habituel', 'supererogatoria');
		await a.fini();
		const b = await (await nouveau()).connecter(U);
		expect(vu(b)).toBe('supererogatoria');
		a.poser();
		const s = structuredClone(await a.base.exporter());
		const c = await nouveau();
		await c.base.importer(s, 'fusionner');
		expect(vu(c)).toBe('supererogatoria');
	});
	it('sauvegarde d’avant, sans le temps : la liste de son auteur reste entière, et un « Tout » d’ici n’est pas effacé', async () => {
		const a = await neuf();
		const { temps: _t, ...s } = structuredClone(await a.base.exporter());
		const b = await nouveau();
		await b.base.importer(s, 'remplacer');
		expect(vu(b)).toBe('supererogatoria');
		const c = await nouveau();
		c.stockage.setItem('seuil-habituel', 'supererogatoria');
		await c.base.importer(s, 'remplacer');
		expect(vu(c)).toBe('supererogatoria');
	});
});

describe('vieux compte', () => {
	const livreJadis = (id: string, corps: string, plus: Ligne = {}): Ligne => {
		const o = { ...piece(id, corps), origine: 'officielle', ordre: 900, creeLe: DEPART, modifieLe: DEPART } as Ligne;
		const { creeLe: _c, modifieLe: _m, ...original } = o;
		return { ...o, original: JSON.stringify(original), ...plus };
	};
	const CORRIGEE: App = { pieces: [piece('a', 'Corrigé.', 2), piece('b', 'Corrigé.', 2), piece('c', 'Corrigé.', 2), piece('d', 'D.')] };

	it('ses copies livrées, jamais touchées ou seulement classées, ne ramènent pas l’ancien texte', async () => {
		serveur.poser(U, 'textes', livreJadis('a', 'Fautif.'));
		serveur.poser(U, 'textes', livreJadis('b', 'Fautif.', { favori: true, dimensions: { fin: ['louange'] } }));
		serveur.poser(
			U,
			'textes',
			livreJadis('c', 'Fautif, repris par moi.', { original: livreJadis('c', 'Fautif.').original, modifieLe: '2026-11-20T10:00:00.000Z' })
		);
		serveur.poser(U, 'textes', livreJadis('d', 'D.', { supprimeLe: '2026-11-20T10:00:00.000Z' }));
		const a = await (await neuf(CORRIGEE)).connecter(U);
		expect((await a.texte('a')).corps).toBe('Corrigé.');
		expect(await a.texte('b')).toMatchObject({ corps: 'Corrigé.', favori: true, dimensions: { fin: ['louange'] } });
		expect((await a.texte('c')).corps).toBe('Fautif, repris par moi.');
		expect((await a.texte('d')).supprimeLe).toBeTruthy();
		// et une correction suivante atteint encore ce qui n'a pas été réécrit
		await a.ouvrir({ pieces: CORRIGEE.pieces.map((p) => ({ ...p, corps: 'Encore corrigé.', revision: 3 })) });
		expect((await a.texte('a')).corps).toBe('Encore corrigé.');
		expect(await a.texte('b')).toMatchObject({ corps: 'Encore corrigé.', favori: true });
		expect((await a.texte('c')).corps).toBe('Fautif, repris par moi.');
	});
	it('un texte que l’app ne livre plus revient si une pratique le cite, une page retirée non', async () => {
		serveur.poser(U, 'textes', livreJadis('vieux', 'Texte.'));
		serveur.poser(U, 'textes', livreJadis('cite', 'Texte.'));
		serveur.poser(U, 'textes', livreJadis('hortus:chapelet-joyeux', 'Page.'));
		serveur.poser(U, 'pratiques', { id: 'p', origine: 'personnel', titre: 'P', textes: ['cite'], modifieLe: '2026-11-20T10:00:00.000Z' });
		const a = await (await neuf()).connecter(U);
		expect((await a.db.textes.toCollection().primaryKeys()).sort()).toEqual(['a', 'b', 'c', 'cite', 'd']);
	});
	it('une roue réécrite reçoit les passages livrés depuis, sans rendre ceux qu’on a retirés', async () => {
		const elements = [{ fr: 'Un' }, { fr: 'Deux', texte: 'b' }, { fr: 'Trois' }];
		const roue = { id: 'roue:r', origine: 'officielle', titre: 'R', type: 'roue', textes: ['b'], elements };
		serveur.poser(U, 'pratiques', {
			...roue,
			original: JSON.stringify(roue),
			titre: 'Ma roue',
			elements: [{ fr: 'Un' }, { fr: 'Deux' }, { fr: 'Trois' }],
			textes: [],
			modifieLe: '2026-11-20T10:00:00.000Z'
		});
		const livree = { id: 'r', nombre: 3, titre: 'R', source: SOURCE, actif: true, unite: 'jour' };
		const app = {
			...APP,
			roues: [
				{
					...livree,
					elements: [
						{ fr: 'Un', texte: 'a' },
						{ fr: 'Deux', texte: 'b' },
						{ fr: 'Trois', lecture: 'Mt 5' }
					]
				}
			]
		};
		const a = await (await neuf(app)).connecter(U);
		const p = (await a.db.pratiques.get('roue:r')) as Pratique;
		expect(p.titre).toBe('Ma roue');
		expect(p.elements).toEqual([{ fr: 'Un', texte: 'a' }, { fr: 'Deux' }, { fr: 'Trois', lecture: 'Mt 5' }]);
	});
	it('ancienne liste du jour jamais basculée : ses réglages passent au programme', async () => {
		serveur.poser(U, 'liste', {
			id: 'perso-1',
			origine: 'personnel',
			titre: 'Ma prière',
			moment: 'matin',
			ordre: 1,
			jours: Array(7).fill(true),
			rappels: [],
			textes: ['a'],
			actif: true,
			modifieLe: '2026-11-14T10:00:00.000Z'
		});
		const a = await (await neuf({ pieces: [], reels: true })).connecter(U);
		expect(await a.db.programme.get('perso:perso-1')).toMatchObject({ entree: { titre: 'Ma prière' } });
		await a.fini();
		expect(serveur.doc(U, 'programme:perso:perso-1')).toBeTruthy();
	}, 60_000);
	it('file d’envoi laissée par la version d’avant : les livraisons jamais touchées sont écartées', async () => {
		serveur.poser(U, 'textes', livreJadis('a', 'Corps de a.', { supprimeLe: '2026-11-20T10:00:00.000Z' }));
		const a = await neuf();
		const o = await a.texte('a');
		await a.db.sortie.put({ cle: 'textes:a', collection: 'textes', id: 'a', efface: false, contenu: o });
		await a.connecter(U);
		expect((await a.texte('a')).supprimeLe).toBeTruthy();
		expect(serveur.doc(U, 'textes:a')?.contenu.supprimeLe).toBeTruthy();
	});
});

describe('curseur', () => {
	it('plus de documents qu’une page, au même instant du serveur : tous reçus une fois', async () => {
		const maj = serveur.heure();
		for (let i = 0; i < 1203; i++)
			serveur.poser(
				U,
				'coches',
				{ id: `2027-01-10|e${i}|0`, date: '2027-01-10', elementId: `e${i}`, rang: 0, horodatage: '2027-01-10T08:00:00Z' },
				'2027-01-10T08:00:00Z'
			);
		for (const d of serveur.docs.values()) {
			d.maj_serveur = maj;
			delete d.contenu.id;
		}
		const a = await (await neuf()).connecter(U);
		expect(await a.db.coches.count()).toBe(1203);
		await a.fini();
		expect(await a.db.coches.count()).toBe(1203);
	}, 60_000);
	it('n’avance pas quand la lecture échoue, et rattrape un envoi achevé en retard', async () => {
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await a.fini();
		await a.fini();
		const cle = `sync-curseur:${U}`;
		const avant = (await a.db.meta.get(cle))!.valeur as string;
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		serveur.panne = true;
		await a.fini(1);
		expect((await a.db.meta.get(cle))!.valeur).toBe(avant);
		// envoi d'un autre appareil, commencé dix secondes plus tôt et visible seulement maintenant
		serveur.poser(U, 'fetes', { id: 'tard', origine: 'personnel', modifieLe: new Date().toISOString() });
		serveur.doc(U, 'fetes:tard')!.maj_serveur = enUtc(new Date(Date.parse(avant) - 10_000).toISOString());
		await a.fini();
		expect(await a.db.fetes.get('tard')).toBeTruthy();
	});
	it('ce que l’on fait pendant la réception part aussi', async () => {
		for (let i = 0; i < 400; i++) serveur.poser(U, 'notes', { id: `note:${i}`, corps: '', modifieLe: '2026-12-01T00:00:00Z' });
		const a = await neuf();
		a.uid = U;
		a.rappel('SIGNED_IN', a.session());
		await new Promise((ok) => setTimeout(ok, 10));
		const course = a.sync.synchroniser();
		await a.cocher('pendant');
		await course;
		await a.fini();
		expect(serveur.doc(U, 'coches:2027-01-10|pendant|0')).toBeTruthy();
	});
});

describe('déconnexion et autre compte', () => {
	it('se déconnecter garde tout sur l’appareil, et envoie ce qui attendait', async () => {
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await new Promise((ok) => setTimeout(ok, 15));
		await a.sync.deconnecter();
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
		expect(await a.db.fetes.count()).toBe(1);
		expect(a.etat().genre).toBe('deconnecte');
		await a.fete('g', { profil: 'patron' });
		await a.connecter(U);
		expect(serveur.doc(U, 'fetes:g')).toBeTruthy();
	});
	const deuxComptes = async () => {
		serveur.poser('marie', 'fetes', { id: 'm', origine: 'personnel', profil: 'patron', titre: 'M', modifieLe: '2026-12-01T00:00:00Z' });
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'De Marthe.' });
		await a.fini();
		await a.sync.deconnecter();
		await a.note('2027-01-11', 'Après la déconnexion.');
		a.stockage.setItem('hs-theme', 'nuit');
		await a.connecter('marie');
		return a;
	};
	it('rien ne passe d’un compte à l’autre avant le choix', async () => {
		const a = await deuxComptes();
		expect(a.etat().genre).toBe('choix');
		expect(serveur.de('marie')).toHaveLength(1);
		expect(await a.db.fetes.get('m')).toBeUndefined();
	});
	it('ouvrir seulement ce compte : l’autre reste entier, et retrouve ce qui n’était pas parti', async () => {
		const a = await deuxComptes();
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect((await a.db.fetes.toArray()).map((f) => f.id)).toEqual(['m']);
		expect((await a.texte('a')).corps).toBe('Corps de a.');
		expect(a.stockage.getItem('hs-theme')).not.toBe('nuit');
		expect(serveur.de('marie').map((d) => d.id)).toEqual(['m']);
		expect(serveur.de(U).every((d) => !d.efface)).toBe(true);
		await a.sync.deconnecter();
		await a.connecter(U);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect((await a.db.fetes.toArray()).map((f) => f.id)).toEqual(['f']);
		expect((await a.texte('a')).corps).toBe('De Marthe.');
		expect((await a.db.notes.toArray()).map((n) => n.corps)).toEqual(['Après la déconnexion.']);
		expect(serveur.doc(U, 'notes:note:2027-01-11')).toBeTruthy();
		expect(serveur.de('marie').map((d) => d.id)).toEqual(['m']);
	});
	it('emporter ces données dans le nouveau compte', async () => {
		const a = await deuxComptes();
		await a.sync.choisir('emporter');
		await a.fini();
		expect((await a.db.fetes.toArray()).map((f) => f.id).sort()).toEqual(['f', 'm']);
		expect(serveur.doc('marie', 'fetes:f')).toBeTruthy();
		expect(serveur.doc('marie', 'textes:a')?.contenu.corps).toBe('De Marthe.');
	});
	it('effacer du serveur : tout reste ici, et repart si l’on se reconnecte', async () => {
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await a.fini();
		expect(await a.sync.effacerDuServeur()).toBeNull();
		expect(serveur.de(U)).toEqual([]);
		expect(await a.db.fetes.count()).toBe(1);
		await a.connecter(U);
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
	});
});

describe('livraison en deux temps (seed.ts)', () => {
	it('les textes gardent l’ordre du fichier, et rien de livré ne part au compte', async () => {
		const app: App = { pieces: ['c', 'a', 'd', 'b'].map((x) => piece(x, `Corps de ${x}.`)) };
		const a = await neuf(app);
		const lus = (await a.db.textes.orderBy('ordre').toArray()) as Texte[];
		expect(lus.map((t) => t.id)).toEqual(['c', 'a', 'd', 'b']);
		expect(await a.db.meta.get('sources-rangs')).toBeUndefined();
		expect((await a.attente()).filter((k) => !k.startsWith('reglages:'))).toEqual([]);
		await a.connecter(U);
		expect(serveur.de(U).filter((d) => d.collection === 'textes')).toEqual([]);
	});
	it('réseau coupé avant la suite : le compte attend, ce qui est noté reste, et tout reprend au retour', async () => {
		const b = await (await neuf()).connecter(U);
		await b.base.enregistrer('textes', { ...(await b.texte('c')), corps: 'Ma version de c.' });
		await b.fini();
		let coupe = true;
		const a = new Appareil();
		a.uid = U;
		await a.ouvrir({ ...APP, coupee: () => coupe });
		expect((await a.db.textes.toArray()).map((t) => t.id).sort()).toEqual(['a', 'b']);
		expect(a.etat().genre).toBe('erreur');
		await a.fete('f');
		await a.fini();
		expect(await a.attente()).toContain('fetes:f');
		coupe = false;
		await a.fini();
		expect(a.etat().genre).toBe('a_jour');
		expect((await a.db.textes.orderBy('ordre').toArray()).map((t) => t.id)).toEqual(['a', 'b', 'c', 'd']);
		expect((await a.texte('c')).corps).toBe('Ma version de c.');
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
	});
	it('un texte supprimé n’est pas remis, un texte modifié n’est pas corrigé', async () => {
		const a = await neuf();
		await a.base.supprimerDefinitivement('textes', 'c');
		await a.base.enregistrer('textes', { ...(await a.texte('d')), corps: 'À moi.' });
		await a.ouvrir({ pieces: ['a', 'b', 'c', 'd'].map((x) => piece(x, `Corrigé ${x}.`, 1)) });
		expect(await a.texte('c')).toBeUndefined();
		expect((await a.texte('d')).corps).toBe('À moi.');
		expect((await a.texte('a')).corps).toBe('Corrigé a.');
	});
	it.each(['suite-3', 'sources-manifeste', 'jour'])(
		'« %s » refusé par le serveur : l’échec est dit, ce qui est arrivé reste, et tout reprend',
		async (nom) => {
			let refuse = true;
			const reels: App = { pieces: [], reels: true };
			const temoin = await neuf(reels);
			const a = await neuf({ ...reels, refuse: (u) => refuse && u.endsWith(`${nom}.json`) });
			const partiel = await a.db.textes.count();
			expect(partiel).toBeGreaterThan(0);
			expect(partiel).toBeLessThan(await temoin.db.textes.count());
			a.poser();
			await expect(a.suite()).rejects.toThrow('503');
			refuse = false;
			await a.suite();
			const ids = async (x: Appareil) => (await x.db.textes.toArray()).map((t) => t.id).sort();
			expect(await ids(a)).toEqual(await ids(temoin));
			const rangs = (await a.db.textes.toArray()).map((t) => t.ordre);
			expect(new Set(rangs).size).toBe(rangs.length);
		}
	);
	it('livret coupé au premier lancement : la suite attend le livret, et la liste garde son ordre', async () => {
		const reels: App = { pieces: [], reels: true };
		const temoin = await neuf(reels);
		const a = new Appareil();
		await expect(a.ouvrir({ ...reels, coupe: (u) => u.endsWith('jardin.json') })).rejects.toThrow('Failed to fetch');
		await expect(a.suite()).rejects.toThrow('livret');
		expect(await a.db.textes.count()).toBe(0);
		await a.ouvrir(reels);
		const liste = async (x: Appareil) => (await x.db.textes.orderBy('ordre').toArray()).map((t) => `${t.ordre} ${t.id}`);
		expect(await liste(a)).toEqual(await liste(temoin));
	});
});

describe('compatibilité', () => {
	it('serveur sans la collection « reglages » : le reste passe, les réglages attendent', async () => {
		serveur.collections = serveur.collections.filter((c) => c !== 'reglages');
		const a = await (await neuf()).connecter(U);
		await a.fete('f');
		await a.db.meta.put({ cle: 'couronnes-vues', valeur: ['k'] });
		await a.fini();
		expect(a.etat().genre).toBe('a_jour');
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
		expect(await a.attente()).toEqual(['reglages:meta:couronnes-vues']);
		serveur.collections.push('reglages');
		await a.fini();
		expect(await a.attente()).toEqual([]);
	});
	it('hors ligne avec une session : « connecté », pas « déconnecté »', async () => {
		const a = await (await neuf()).connecter(U);
		vi.stubGlobal('navigator', { onLine: false });
		await a.ouvrir();
		expect(a.etat()).toMatchObject({ genre: 'attente', quand: expect.any(String) });
		await a.fete('f');
		await a.fini();
		expect(await a.attente()).toEqual(['fetes:f']);
	});
	it('appareil déjà connecté avant les réglages synchronisés : ils partent, une fois', async () => {
		const a = await neuf();
		await a.db.meta.bulkPut([
			{ cle: `sync-compte:${U}`, valeur: true },
			{ cle: 'sync-curseur', valeur: '2026-12-20T00:00:00Z' }
		]);
		a.stockage.setItem('hs-da', 'grecque');
		await a.db.meta.delete('sync-locaux');
		await a.connecter(U);
		expect(serveur.doc(U, 'reglages:local:hs-da')?.contenu).toEqual({ valeur: 'grecque' });
	});
});
