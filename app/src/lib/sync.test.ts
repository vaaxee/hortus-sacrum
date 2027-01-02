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
import type { Sauvegarde } from './db.ts';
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
	retraits: string[] = [];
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
		return { data: lignes.map((l) => structuredClone(this.docs.get(`${uid}/${l.collection}:${l.id}`)!)), error: null };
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
	/** Une mise en ligne passe entre la lecture du manifeste et celle des lots : les lots, eux, sont de cette version. */
	lots?: ReturnType<typeof piece>[];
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
	const { manifeste } = decouper(app.pieces, new Set(['a', 'b', 'entre']));
	const { lots } = decouper(app.lots ?? app.pieces, new Set(['a', 'b', 'entre']));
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
	/** Ce que l'utilisateur fait quand le compte vient d'être lu, juste avant que l'app l'applique. */
	pendantLecture?: () => unknown;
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
				range: async (a: number, b: number) => {
					const lu = serveur.lire(this.uid!, depuis, a, b);
					await this.pendantLecture?.();
					return lu;
				},
				upsert: (l: Doc[]) => ({ select: async () => serveur.upsert(this.uid!, l) }),
				// comme la règle du serveur : jamais que ses propres lignes, quoi que demande l'app
				eq: (c: string, v: unknown) => filtrer([[c, v]]),
				delete: () => filtrer([], true)
			};
			const filtrer = (filtres: [string, unknown][], ote = false) => {
				const faire = async () => {
					if (serveur.panne) return ((serveur.panne = false), { data: null, error: { message: 'coupure' } });
					const data = serveur.de(this.uid!).filter((d) => filtres.every(([c, v]) => (d as never)[c] === v));
					if (ote) serveur.retraits.push(...data.map((d) => `${d.user_id}/${d.collection}:${d.id}`));
					if (ote) for (const d of data) serveur.docs.delete(`${d.user_id}/${d.collection}:${d.id}`);
					return { data: structuredClone(data), error: null };
				};
				return {
					eq: (c: string, v: unknown) => filtrer([...filtres, [c, v]], ote),
					limit: (n: number) => faire().then((r) => ({ ...r, data: r.data?.slice(0, n) ?? null })),
					then: (ok: (r: unknown) => unknown, non: (e: unknown) => unknown) => faire().then(ok, non)
				};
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
			{ cle: 'marque-somme', valeur: { ref: 'I, 1', date: '2027-01-10' } },
			{ cle: 'marque-livres', valeur: { imitation: { cle: 'I-2', le: '2027-01-10T08:00:00.000Z' } } },
			{ cle: 'passage-livre', valeur: { livre: 'imitation', depuis: '2027-01-10' } }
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
		for (const t of ['fetes', 'notes', 'coches', 'faits', 'programme', 'recueils', 'meditations', 'versions'] as const)
			expect(
				(await b.db.table(t).toArray()).map((o) => ({ ...o, ...(typeof o.id === 'number' ? { id: 0 } : {}) })),
				t
			).toEqual((await a.db.table(t).toArray()).map((o) => ({ ...o, ...(typeof o.id === 'number' ? { id: 0 } : {}) })));
		// le carnet d'examen, lui, n'est pas dans le compte
		expect(await b.db.examens.count()).toBe(0);
		// les rappels sont à réactiver sur cet appareil, avec les mêmes heures
		expect((await b.db.meta.get('rappels'))?.valeur).toEqual({ matin: '05:45' });
		for (const k of ['couronnes-vues', 'communion-intentions', 'recueils-masques', 'marque-somme', 'marque-livres', 'passage-livre'])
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
	it('les jours tenus pour les couronnes suivent le compte : coche venue d’ailleurs, ôtée, sauvegarde, autre compte', async () => {
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		const { memoireDesJours } = await import('./couronnes-memoire.ts');
		const lire = memoireDesJours(a.db.coches, (c) => c.elementId);
		const jours = async () => [...(await lire())].flatMap(([k, j]) => [...j.keys()].map((d) => `${k} ${d}`)).sort();
		await a.cocher('ici');
		expect(await jours()).toEqual(['ici 2027-01-10']);
		const fichier = await a.base.exporter();
		await b.cocher('ailleurs', '2027-01-11');
		await b.fini();
		await a.fini();
		expect(await jours()).toEqual(['ailleurs 2027-01-11', 'ici 2027-01-10']);
		await b.db.coches.clear();
		await b.fini();
		await a.fini();
		expect(await jours()).toEqual(['ici 2027-01-10']);
		await a.db.coches.clear();
		expect(await jours()).toEqual([]);
		await a.base.importer(fichier, 'fusionner');
		expect(await jours()).toEqual(['ici 2027-01-10']);
		await a.cocher('de trop', '2027-01-12');
		await a.base.importer(fichier, 'remplacer');
		expect(await jours()).toEqual(['ici 2027-01-10']);
		await a.fini();
		await a.sync.deconnecter();
		await a.connecter('marie');
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await jours()).toEqual([]);
		await a.sync.deconnecter();
		await a.connecter(U);
		if (a.etat().genre === 'choix') await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await jours()).toEqual(['ici 2027-01-10']);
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
	it.each(['profil-reponses', 'jardin'])('%s : se réunit clé par clé, la plus récente l’emporte', async (cle) => {
		const rep = (reponses: Record<string, [string, string]>) => {
			const r = Object.fromEntries(Object.entries(reponses).map(([k, [v, le]]) => [k, { v, le }]));
			return {
				cle,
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
				Object.entries(((await x.db.meta.get(cle))?.valeur as { reponses: Record<string, { v: string }> }).reponses).map(([k, r]) => [
					k,
					r.v
				])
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
		const garde = (await a.db.meta.get(cle))!.valeur as { reponses: Record<string, unknown> };
		await a.db.meta.put({
			cle,
			valeur: { date: maintenant(), reponses: { ...garde.reponses, michel: { v: 'oui', le: maintenant() } } }
		});
		await plusTard();
		await b.db.meta.put({
			cle,
			valeur: { date: maintenant(), reponses: { ...garde.reponses, medaille: { v: 'non', le: maintenant() } } }
		});
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect(await lire(x)).toEqual({ cordon: 'oui', medaille: 'non', carmel: 'porte', michel: 'oui' });
	});
	it('les marque-pages de la bibliothèque se réunissent livre par livre', async () => {
		const marque = (cle: string) => ({ cle, le: new Date().toISOString() });
		const poser = async (x: Appareil, m: Record<string, { cle: string; le: string }>) => {
			const avant = ((await x.db.meta.get('marque-livres'))?.valeur ?? {}) as object;
			await x.db.meta.put({ cle: 'marque-livres', valeur: { ...avant, ...m } });
		};
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		await poser(a, { imitation: marque('I-4') });
		await plusTard();
		await poser(b, { combat: marque('3') });
		for (const x of [a, b, a]) await x.fini();
		for (const x of [a, b])
			expect((await x.db.meta.get('marque-livres'))?.valeur).toMatchObject({ imitation: { cle: 'I-4' }, combat: { cle: '3' } });
	});
	it('un réglage nouveau : l’app mise à jour relit le compte avant d’y écrire', async () => {
		const marque = (cle: string) => ({ cle, le: new Date().toISOString() });
		const a = await (await neuf()).connecter(U);
		// b garde une version d'avant, qui ne connaît pas les marque-pages
		vi.doMock('./sync-reglages.ts', async (vrai) => {
			const m = await vrai<typeof import('./sync-reglages.ts')>();
			return { ...m, META_DU_COMPTE: m.META_DU_COMPTE.filter((k) => k !== 'marque-livres' && k !== 'passage-livre') };
		});
		const b = await (await neuf()).connecter(U);
		vi.doUnmock('./sync-reglages.ts');
		await a.poser().db.meta.bulkPut([
			{ cle: 'marque-livres', valeur: { imitation: marque('III-5') } },
			{ cle: 'passage-livre', valeur: { livre: 'imitation', depuis: '2027-01-10' } }
		]);
		await a.fini();
		await plusTard();
		await b.fini();
		await b.cocher('x');
		await b.fini();
		expect(await b.db.meta.get('marque-livres')).toBeUndefined();
		// des jours passent : le curseur de b dépasse ce que a avait écrit, même avec la minute relue d'office
		await b.db.meta.put({ cle: `sync-curseur:${U}`, valeur: new Date(Date.now() + 3_600_000).toISOString() });
		// mise à jour, et première écriture avant toute synchronisation
		vi.stubGlobal('navigator', { onLine: false });
		await b.ouvrir();
		await b.db.meta.put({ cle: 'marque-livres', valeur: { combat: marque('3') } });
		vi.stubGlobal('navigator', { onLine: true });
		await b.fini();
		await a.fini();
		for (const x of [a, b]) {
			expect((await x.db.meta.get('marque-livres'))?.valeur).toMatchObject({ imitation: { cle: 'III-5' }, combat: { cle: '3' } });
			expect((await x.db.meta.get('passage-livre'))?.valeur).toMatchObject({ livre: 'imitation' });
		}
		// une seule relecture : la suivante repart du curseur
		const lire = vi.spyOn(serveur, 'lire');
		await b.fini(1);
		expect(lire.mock.calls.every(([, depuis]) => Date.parse(depuis) > Date.parse('2001-01-01'))).toBe(true);
	});
	it('une page rouverte l’emporte sur une page plus ancienne d’un autre appareil', async () => {
		const a = await (await neuf()).connecter(U);
		const livresA = await import('./livres.ts');
		const b = await neuf();
		const livresB = await import('./livres.ts');
		await a.poser();
		await livresA.marquerPage('imitation', 'I-1', new Date('2027-01-01T08:00:00Z'));
		await b.poser();
		await livresB.marquerPage('imitation', 'I-9', new Date('2027-01-02T08:00:00Z'));
		await a.poser();
		await livresA.marquerPage('imitation', 'I-1', new Date('2027-01-03T08:00:00Z'));
		await a.fini();
		await b.connecter(U);
		await a.fini();
		for (const x of [a, b])
			expect((await x.db.meta.get('marque-livres'))?.valeur).toEqual({ imitation: { cle: 'I-1', le: '2027-01-03T08:00:00.000Z' } });
	});
	it('une page ouverte puis quittée aussitôt reste marquée', async () => {
		const a = await neuf();
		const { marquerPage } = await import('./livres.ts');
		await marquerPage('imitation', 'I-2', new Date('2027-01-01T08:00:00Z'));
		expect(a.stockage.getItem('marque-attente')).toBeNull();
		// l'app est quittée avant qu'IndexedDB n'écrive : deux chapitres, dont aucun n'arrive en base
		vi.spyOn(a.db, 'transaction').mockReturnValue(new Promise(() => undefined) as never);
		void marquerPage('imitation', 'I-3', new Date('2027-01-01T08:05:00Z'));
		void marquerPage('combat', '1', new Date('2027-01-01T08:06:00Z'));
		const b = await a.ouvrir();
		const livres = await import('./livres.ts');
		expect(await livres.lireMarques()).toMatchObject({ imitation: { cle: 'I-3' }, combat: { cle: '1' } });
		expect(b.stockage.getItem('marque-attente')).toBeNull();
		// une attente plus ancienne que la base (autre appareil) ne la défait pas
		b.stockage.setItem('marque-attente', JSON.stringify({ imitation: { cle: 'I-1', le: '2026-12-31T08:00:00.000Z' } }));
		expect((await livres.lireMarques()).imitation.cle).toBe('I-3');
	});
	it('« fusionner » une sauvegarde réunit les marque-pages livre par livre', async () => {
		const m = (cle: string, le: string) => ({ cle, le: `${le}T08:00:00.000Z` });
		const a = await neuf();
		await a.db.meta.put({ cle: 'marque-livres', valeur: { imitation: m('II-2', '2027-01-05'), combat: m('3', '2027-01-01') } });
		const s = structuredClone(await a.base.exporter());
		const b = await neuf();
		await b.db.meta.put({ cle: 'marque-livres', valeur: { imitation: m('I-1', '2027-01-02'), combat: m('7', '2027-01-04') } });
		await b.base.importer(s, 'fusionner');
		expect((await b.db.meta.get('marque-livres'))?.valeur).toEqual({
			imitation: m('II-2', '2027-01-05'),
			combat: m('7', '2027-01-04')
		});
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
	it('qui avait commencé avant les quatre prières seules garde son départ, par le compte et par la sauvegarde', async () => {
		const b = await neuf();
		b.stockage.setItem(DEPART_CLE, 'quatre');
		await b.connecter(U);
		const a = await (await nouveau()).connecter(U);
		expect(a.stockage.getItem(DEPART_CLE)).toBe('praecipua');
		a.poser();
		const s = structuredClone(await a.base.exporter());
		const c = await neuf();
		c.stockage.setItem(DEPART_CLE, 'quatre');
		await c.base.importer(s, 'remplacer');
		expect(c.stockage.getItem(DEPART_CLE)).toBe('praecipua');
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
	// L'app relit la dernière minute du compte (RECUL) : ce qu'elle y retrouve est souvent la version d'avant.
	describe.each([
		['l’écriture n’est pas finie', false],
		['l’écriture est finie, pas encore en file', true]
	])('un changement fait quand l’ancienne version revient du compte n’est pas perdu : %s', (_nom, finie) => {
		const pendant = async (a: Appareil, faire: () => Promise<unknown>) => {
			let ecriture: Promise<unknown> | undefined;
			a.pendantLecture = async () => {
				if (ecriture) return;
				ecriture = faire();
				if (finie) await ecriture;
			};
			await a.sync.synchroniser();
			expect(ecriture).toBeTruthy();
			await ecriture;
			a.pendantLecture = undefined;
			await a.fini(3);
		};
		it('une réponse', async () => {
			const a = await (await neuf()).connecter(U);
			const cle = 'profil-reponses';
			const rep = (reponses: Ligne) => a.db.meta.put({ cle, valeur: { date: '2027-01-10', reponses } });
			const cordon = { 'cordon-saint-joseph': { valeur: 'non', depuis: '2027-01-10' } };
			const temps = { 'choix:temps': { valeur: 'tout', depuis: '2027-01-10' } };
			await rep(cordon);
			await a.fini();
			expect(JSON.stringify(serveur.doc(U, `reglages:meta:${cle}`))).toContain('cordon');
			await pendant(a, () => rep({ ...cordon, ...temps }));
			const ici = (await a.db.meta.get(cle))!.valeur as { reponses: Ligne };
			expect(Object.keys(ici.reponses).sort()).toEqual(['choix:temps', 'cordon-saint-joseph']);
			expect(JSON.stringify(serveur.doc(U, `reglages:meta:${cle}`))).toContain('choix:temps');
		});
		it('une prière décochée', async () => {
			const a = await (await neuf()).connecter(U);
			await a.cocher('x');
			await a.fini();
			await pendant(a, () => a.db.coches.clear());
			expect(await a.db.coches.count()).toBe(0);
			expect(serveur.doc(U, 'coches:2027-01-10|x|0')?.efface).toBe(true);
		});
		it('une prière cochée de nouveau', async () => {
			const a = await (await neuf()).connecter(U);
			await a.cocher('x');
			await a.fini();
			await a.db.coches.clear();
			await a.fini();
			await pendant(a, () => a.cocher('x'));
			expect(await a.db.coches.count()).toBe(1);
			expect(serveur.doc(U, 'coches:2027-01-10|x|0')?.efface).toBe(false);
		});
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
		const personnelles = ['recollection-naissance', 'recollection-heures'];
		for (const cle of personnelles) await a.db.meta.put({ cle, valeur: '1950-08-15' });
		await a.sync.choisir('ouvrir');
		for (const cle of personnelles) expect(await a.db.meta.get(cle), cle).toBeUndefined();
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
	it.each(['ouvrir', 'emporter'] as const)(
		'le carnet de grâces : jamais au compte, jamais à l’autre, mais dans la sauvegarde (%s)',
		async (choix) => {
			const carnet = JSON.stringify([{ date: '2027-01-14', texte: 'Grâce de Marthe' }]);
			const a = await (await neuf()).connecter(U);
			a.stockage.setItem('graces', carnet);
			await a.fini();
			const fichier = await a.base.exporter();
			expect(JSON.stringify(fichier)).toContain('Grâce de Marthe');
			await a.sync.deconnecter();
			await a.connecter('marie');
			expect(a.stockage.getItem('graces')).toBeNull();
			await a.sync.choisir(choix);
			await a.fini();
			expect(JSON.stringify(await a.base.exporter())).not.toContain('Grâce de Marthe');
			await a.sync.deconnecter();
			await a.connecter(U);
			await a.sync.choisir('ouvrir');
			await a.fini();
			expect(a.stockage.getItem('graces')).toBe(carnet);
			expect(JSON.stringify([...serveur.de(U), ...serveur.de('marie')])).not.toContain('Grâce');
			a.stockage.removeItem('graces');
			await a.base.importer(fichier, 'fusionner');
			expect(a.stockage.getItem('graces')).toBe(carnet);
		}
	);
	it('« Tout remplacer » par un fichier au carnet vide : l’état d’avant contient le carnet, et le rend', async () => {
		const carnet = JSON.stringify([{ date: '2027-01-14', texte: 'La paix.' }]);
		const a = await neuf();
		const vide = await a.base.exporter();
		expect(vide.graces).toEqual([]);
		a.stockage.setItem('graces', carnet);
		const avant = await a.base.exporter();
		await a.base.importer(vide, 'remplacer');
		expect(a.stockage.getItem('graces')).toBeNull();
		await a.base.importer(avant, 'remplacer', true);
		expect(a.stockage.getItem('graces')).toBe(carnet);
	});
	it.each(['ouvrir', 'emporter'] as const)('les notes de confession ne passent jamais à l’autre compte (%s)', async (choix) => {
		const a = await (await neuf()).connecter(U);
		await a.fini();
		await a.sync.deconnecter();
		a.stockage.setItem('confession-notes', 'Notes de Marthe.');
		a.stockage.setItem('confession-derniere', '2027-01-02');
		const vues = () => [a.stockage.getItem('confession-notes'), a.stockage.getItem('confession-derniere')];
		await a.connecter('marie');
		expect(a.etat().genre).toBe('choix');
		expect(vues()).toEqual([null, null]);
		await a.sync.choisir(choix);
		await a.fini();
		expect(vues()).toEqual([null, null]);
		a.stockage.setItem('confession-notes', 'Notes de Marie.');
		await a.sync.deconnecter();
		await a.connecter(U);
		expect(vues()).toEqual([null, null]);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(vues()).toEqual(['Notes de Marthe.', '2027-01-02']);
		expect(JSON.stringify([...serveur.de(U), ...serveur.de('marie')])).not.toContain('Notes de Mar');
	});
	it.each(['ouvrir', 'emporter'] as const)('« Malade » reste sur l’appareil, et ne se montre pas à l’autre compte (%s)', async (choix) => {
		const treves = JSON.stringify([{ genre: 'malade', de: '2027-01-10' }]);
		const a = await (await neuf()).connecter(U);
		a.stockage.setItem('treves', treves);
		await a.fete('f');
		await a.fini();
		await a.sync.deconnecter();
		expect(a.stockage.getItem('treves')).toBe(treves);
		await a.connecter('marie');
		expect(a.etat().genre).toBe('choix');
		expect(a.stockage.getItem('treves')).toBeNull();
		await a.sync.choisir(choix);
		await a.fini();
		expect(a.stockage.getItem('treves')).toBeNull();
		await a.sync.deconnecter();
		await a.connecter(U);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(a.stockage.getItem('treves')).toBe(treves);
		expect(JSON.stringify([...serveur.de(U), ...serveur.de('marie')])).not.toMatch(/malade|treves/);
		expect(JSON.stringify(await a.base.exporter())).not.toMatch(/"treves"|"genre":"malade"/);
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
		expect(a.etat()).toMatchObject({ genre: 'erreur', message: expect.stringContaining('Ce que vous avez noté est gardé ici') });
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
	const avec = (...ids: string[]) => ['a', 'b', 'c', 'd', ...ids].map((x) => piece(x, `Corps de ${x}.`));
	it('mise en ligne entre le manifeste et le lot : le texte pas encore annoncé revient au passage suivant, à sa place', async () => {
		const a = await neuf({ ...APP, lots: avec('entre') });
		expect((await a.db.textes.orderBy('ordre').toArray()).map((t) => t.id)).toEqual(['a', 'b', 'c', 'd']);
		expect(await a.texte('entre')).toBeUndefined();
		await a.ouvrir({ pieces: avec('entre') });
		expect((await a.db.textes.orderBy('ordre').toArray()).map((t) => t.id)).toEqual(['a', 'b', 'c', 'd', 'entre']);
	});
	it('appareil déjà servi, nouveautés refusées (503) : il garde ses pages, et elles arrivent ensuite', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const a = await neuf();
		const refus = { pieces: avec('n1', 'entre'), refuse: (u: string) => u.includes('suite-') };
		for (let fois = 0; fois < 2; fois++) {
			await a.ouvrir(refus);
			const { toutEstLa } = await import('./seed.ts');
			expect(await a.texte('n1')).toBeUndefined();
			expect(await a.texte('entre')).toBeTruthy();
			expect(await toutEstLa()).toBe(true);
		}
		await a.ouvrir({ pieces: avec('n1', 'entre') });
		expect(await a.texte('n1')).toBeTruthy();
		// une première visite coupée, elle, n'a pas tout
		const b = await neuf({ ...APP, coupee: () => true });
		b.poser();
		expect(await (await import('./seed.ts')).toutEstLa()).toBe(false);
	});
	it('appareil déjà servi, nouveautés refusées : ce qui est noté part, et ce que le compte dit d’elles attend', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const a = await (await neuf()).connecter(U);
		const neuve: App = { pieces: avec('n1', 'n2') };
		const b = await (await neuf(neuve)).connecter(U);
		await b.base.enregistrer('textes', { ...(await b.texte('n1')), corps: 'Ma version de n1.' });
		await b.base.supprimerDefinitivement('textes', 'n2');
		await b.fete('de-b');
		await b.fini();
		let refuse = true;
		await a.ouvrir({ ...neuve, refuse: (u) => refuse && u.includes('suite-') });
		await a.fete('de-a');
		await a.fini();
		expect(a.etat().genre).toBe('a_jour');
		expect(serveur.doc(U, 'fetes:de-a')).toBeTruthy();
		expect(await a.db.fetes.get('de-b')).toBeTruthy();
		expect(await a.texte('n1')).toBeUndefined();
		refuse = false;
		await a.fini();
		expect((await a.texte('n1')).corps).toBe('Ma version de n1.');
		expect((await a.texte('n1')).original).toContain('Corps de n1.');
		expect(await a.texte('n2')).toBeUndefined();
		expect(serveur.doc(U, 'textes:n1')).toMatchObject({ efface: false, contenu: { corps: 'Ma version de n1.' } });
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
	/** Enregistre une copie comme sur iPhone, et rend le fichier. */
	async function copier(x: Appareil): Promise<Sauvegarde> {
		x.poser();
		let fichier: File | undefined;
		const share = async ({ files }: { files: File[] }) => void (fichier = files[0]);
		vi.stubGlobal('navigator', { onLine: true, userAgent: 'iPhone', canShare: () => true, share });
		const { enregistrerUneCopie } = await import('./copie.ts');
		expect(await enregistrerUneCopie()).toBe(true);
		return JSON.parse(await fichier!.text()) as Sauvegarde;
	}
	const textesDe = async (x: Appareil) => (await x.db.textes.toArray()).map((t) => t.id).sort();
	it('copie faite avant que tous les textes soient là : elle les attend, et elle est entière', async () => {
		let coupe = true;
		const a = await neuf({ ...APP, coupee: () => coupe });
		expect(await textesDe(a)).toEqual(['a', 'b']);
		coupe = false;
		const s = await copier(a);
		expect((s.tables.textes as Texte[]).map((t) => t.id).sort()).toEqual(['a', 'b', 'c', 'd']);
	});
	it.each(['remplacer', 'fusionner'] as const)(
		'copie sans réseau au milieu de la livraison (%s) : rien n’est tenu pour reçu ni pour effacé',
		async (mode) => {
			const a = await neuf({ ...APP, coupee: () => true });
			await a.fete('f');
			const s = await copier(a);
			expect((s.tables.fetes as Ligne[]).map((f) => f.id)).toEqual(['f']);
			const b = await (await neuf()).connecter(U);
			await b.base.enregistrer('textes', { ...(await b.texte('c')), corps: 'Ma version de c.' });
			await b.fini();
			b.poser();
			await b.base.importer(s, mode);
			await b.fini();
			expect(await textesDe(b)).toEqual(['a', 'b', 'c', 'd']);
			// « Tout remplacer » ôte l'historique d'ici, pas un texte
			expect(serveur.de(U).filter((d) => d.efface && d.collection === 'textes')).toEqual([]);
			const c = await neuf({ ...APP, coupee: () => true });
			await c.base.importer(s, mode);
			await c.ouvrir();
			expect(await textesDe(c)).toEqual(['a', 'b', 'c', 'd']);
		}
	);
	it('une livraison passée pendant la lecture ne fausse pas la copie', async () => {
		let coupe = true;
		const a = await neuf({ ...APP, coupee: () => coupe });
		coupe = false;
		a.poser();
		const [s] = await Promise.all([a.base.exporter(), a.suite()]);
		const sources = (s.tables.meta as { cle: string; valeur: string[] }[]).find((m) => m.cle === 'sources')!.valeur;
		expect(sources.toSorted()).toEqual((s.tables.textes as Texte[]).map((t) => t.id).sort());
	});
	it('changer de compte, la suite coupée : rien ne part comme effacé, et les versions du compte arrivent au retour', async () => {
		const marie = await (await neuf()).connecter('marie');
		await marie.base.enregistrer('textes', { ...(await marie.texte('c')), corps: 'De Marie.' });
		await marie.fini();
		const a = await (await neuf()).connecter(U);
		await a.base.enregistrer('textes', { ...(await a.texte('d')), corps: 'De Marthe.' });
		await a.fini();
		await a.sync.deconnecter();
		let coupe = true;
		vi.stubGlobal('fetch', livrer({ ...APP, coupee: () => coupe }));
		await a.connecter('marie');
		expect(a.etat().genre).toBe('choix');
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(a.etat().genre).toBe('erreur');
		expect(await textesDe(a)).toEqual(['a', 'b']);
		coupe = false;
		await a.fini();
		expect(a.etat().genre).toBe('a_jour');
		expect((await a.texte('c')).corps).toBe('De Marie.');
		expect((await a.texte('d')).corps).toBe('Corps de d.');
		expect([...serveur.de('marie'), ...serveur.de(U)].filter((d) => d.efface)).toEqual([]);
		expect(serveur.doc(U, 'textes:d')?.contenu).toMatchObject({ corps: 'De Marthe.' });
	});
	it('une écriture à rattraper sur un texte encore en route ne l’efface pas du compte', async () => {
		const b = await (await neuf()).connecter(U);
		await b.base.enregistrer('textes', { ...(await b.texte('c')), corps: 'Ma version de c.' });
		await b.fini();
		const a = new Appareil();
		a.uid = U;
		a.stockage.setItem('sync-a-noter', JSON.stringify({ 'textes:c': new Date().toISOString() }));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		let coupe = true;
		await a.ouvrir({ ...APP, coupee: () => coupe });
		expect(await a.attente()).not.toContain('textes:c');
		coupe = false;
		await a.fini();
		expect(serveur.doc(U, 'textes:c')?.efface).toBe(false);
		expect((await a.texte('c')).corps).toBe('Ma version de c.');
	});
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

/** Rien ne se perd (mission « sécurité des données », 31 déc. 2026) : chaque essai part d'une perte possible. */
describe('rien ne se perd', () => {
	const deux = async () => [await (await neuf()).connecter(U), await (await neuf()).connecter(U)] as const;
	const JOUR = 'note:2027-01-10';
	const corps = async (x: Appareil, id = JOUR) => (await x.db.notes.get(id))?.corps;
	const ecrire = async (x: Appareil, c: string, id = JOUR) =>
		x.poser().base.enregistrer('notes', { ...(await x.db.notes.get(id))!, corps: c });

	it('la même note changée sur deux appareils garde les deux textes, une fois chacun, partout', async () => {
		const [a, b] = await deux();
		await a.poser().note('2027-01-10', 'Matin.');
		await a.fini();
		await b.fini();
		await ecrire(b, 'Matin.\nSur l’ordinateur.');
		await plusTard();
		await ecrire(a, 'Matin.\nSur le téléphone.');
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) {
			const c = (await corps(x))!;
			for (const t of ['Matin.', 'Sur l’ordinateur.', 'Sur le téléphone.']) expect(c.split(t)).toHaveLength(2);
		}
		expect(await corps(a)).toBe(await corps(b));
		expect(await a.attente()).toEqual([]);
	});
	it('note créée des deux côtés sans réseau : les deux textes, l’un sous l’autre', async () => {
		const [a, b] = await deux();
		await a.poser().note('2027-01-10', 'Ici.');
		await plusTard();
		await b.poser().note('2027-01-10', 'Là.');
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect((await corps(x))!.split('\n\n').sort()).toEqual(['Ici.', 'Là.']);
	});
	it('un seul appareil qui récrit sa note ne la voit jamais doublée, même si une réponse du serveur s’est perdue', async () => {
		const [a, b] = await deux();
		await a.poser().note('2027-01-10', 'Premier jet.');
		await a.fini();
		await ecrire(a, 'Récrit.');
		await a.fini();
		expect(await corps(a)).toBe('Récrit.');
		// le serveur a pris l'envoi, la réponse n'est jamais revenue
		await ecrire(a, 'Troisième jet.');
		const vrai = serveur.upsert.bind(serveur);
		serveur.upsert = (uid, l) => (vrai(uid, l), { error: { message: 'réponse perdue' } });
		await a.fini(1);
		serveur.upsert = vrai;
		await ecrire(a, 'Quatrième jet.');
		await a.fini();
		await b.fini();
		for (const x of [a, b]) expect(await corps(x)).toBe('Quatrième jet.');
	});
	it('une prière changée des deux côtés : la plus récente s’affiche, l’autre est dans l’historique', async () => {
		const [a, b] = await deux();
		await b.poser().base.enregistrer('textes', { ...(await b.texte('a')), corps: 'De B.' });
		await plusTard();
		await a.poser().base.enregistrer('textes', { ...(await a.texte('a')), corps: 'De A.' });
		// l'ancienne arrive en dernier, puis l'inverse
		for (const x of [a, b, a]) await x.fini();
		for (const x of [a, b]) {
			expect((await x.texte('a')).corps).toBe('De A.');
			expect((await x.base.versions('textes', 'a')).map((v) => JSON.parse(v.contenu).corps)).toContain('De B.');
		}
	});
	it('un autre appareil écrit entre la lecture et l’envoi : rien n’est chassé en silence', async () => {
		for (const dabord of ['ancien', 'recent'] as const) {
			serveur = new Serveur();
			const [a, b] = await deux();
			for (const x of dabord === 'ancien' ? [a, b] : [b, a]) {
				await x.poser().note('2027-01-10', x === a ? 'De A.' : 'De B.');
				await x.base.enregistrer('textes', { ...(await x.texte('a')), corps: x === a ? 'De A.' : 'De B.' });
				await plusTard();
			}
			// B envoie juste après que A a lu
			const lire = serveur.lire.bind(serveur);
			let fait = false;
			serveur.lire = (uid, depuis, de, jusque) => {
				const r = lire(uid, depuis, de, jusque);
				if (!fait) {
					fait = true;
					for (const s of envoisDeB) serveur.docs.set(`${U}/${s.collection}:${s.id}`, { ...s, maj_serveur: serveur.heure() });
				}
				return r;
			};
			const envoisDeB = (await b.db.sortie.toArray()).map((s) => ({
				user_id: U,
				collection: s.collection,
				id: s.id,
				contenu: jsonb(s.contenu) as Ligne,
				modifie_le: enUtc(s.quand!),
				efface: false
			}));
			await a.fini();
			await b.fini();
			await a.fini();
			for (const x of [a, b]) {
				const vus = async (table: 'notes' | 'textes', id: string) => [
					((await x.db[table].get(id)) as { corps: string }).corps,
					...(await x.base.versions(table, id)).map((v) => JSON.parse(v.contenu).corps as string)
				];
				for (const t of [await vus('notes', JOUR), await vus('textes', 'a')])
					for (const c of ['De A.', 'De B.']) expect(t.join('|')).toContain(c);
			}
		}
	});
	it('deux intentions ajoutées en même temps restent toutes les deux ; une intention ôtée ne revient pas', async () => {
		const [a, b] = await deux();
		const cle = 'communion-intentions';
		await a.poser().db.meta.put({ cle, valeur: ['Commune', 'À ôter'] });
		await a.fini();
		await b.fini();
		await b.db.meta.put({ cle, valeur: ['Commune', 'À ôter', 'De B'] });
		await plusTard();
		await a.poser().db.meta.put({ cle, valeur: ['Commune', 'De A'] });
		await a.fini();
		await b.fini();
		await a.fini();
		for (const x of [a, b]) expect(((await x.db.meta.get(cle))!.valeur as string[]).sort()).toEqual(['Commune', 'De A', 'De B']);
	});
	it('app fermée juste après une écriture, avant la file d’envoi : l’écriture part à l’ouverture suivante', async () => {
		const a = await (await neuf()).connecter(U);
		await a.note('2027-01-11', 'À ôter.');
		await a.fini();
		const plein = vi.spyOn(a.db.sortie, 'bulkPut').mockRejectedValue(new Error('app fermée'));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await a.fete('f');
		await a.db.textes.update('b', { favori: true });
		await a.base.supprimerDefinitivement('notes', 'note:2027-01-11');
		await new Promise((ok) => setTimeout(ok, 25));
		plein.mockRestore();
		await a.ouvrir();
		await a.fini();
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
		expect(serveur.doc(U, 'textes:b')?.contenu.favori).toBe(true);
		expect(serveur.doc(U, 'notes:note:2027-01-11')?.efface).toBe(true);
		expect(await a.attente()).toEqual([]);
	});
	it('l’horloge de l’autre appareil avance : une écriture refusée est accordée et renvoyée, jamais oubliée', async () => {
		const [a, b] = await deux();
		const cle = 'communion-intentions';
		await b.poser().db.meta.put({ cle, valeur: ['De B'] });
		await b.fini();
		await a.fini();
		// B datait de dix minutes trop tard, et A a lu bien plus loin depuis
		const d = serveur.doc(U, `reglages:meta:${cle}`)!;
		d.modifie_le = enUtc(new Date(Date.now() + 600_000).toISOString());
		await a.db.meta.put({ cle: `sync-curseur:${U}`, valeur: new Date(Date.now() + 300_000).toISOString() });
		await a.poser().db.meta.put({ cle, valeur: ['De B', 'De A'] });
		await a.fini();
		expect(serveur.doc(U, `reglages:meta:${cle}`)!.contenu.valeur).toEqual(['De B', 'De A']);
		expect(await a.attente()).toEqual([]);
		expect(a.etat().genre).toBe('a_jour');
	});
	it('app fermée avant la file, puis un autre appareil écrit : sa version, plus récente, n’est pas chassée', async () => {
		const [a, b] = await deux();
		await a.poser().note('2027-01-10', 'Matin.');
		await a.db.meta.put({ cle: 'marque-somme', valeur: 'commune' });
		await a.fini();
		await b.fini();
		const plein = vi.spyOn(a.poser().db.sortie, 'bulkPut').mockRejectedValue(new Error('app fermée'));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await ecrire(a, 'Matin.\nDe A.');
		await a.db.meta.put({ cle: 'marque-somme', valeur: 'de A' });
		await new Promise((ok) => setTimeout(ok, 25));
		plein.mockRestore();
		await ecrire(b, 'Matin.\nDe B.');
		await b.db.meta.put({ cle: 'marque-somme', valeur: 'de B' });
		await b.fini();
		await a.ouvrir();
		await a.fini();
		await b.fini();
		for (const x of [a, b]) {
			expect((await corps(x))!.split('\n').sort()).toEqual(['De A.', 'De B.', 'Matin.']);
			expect((await x.db.meta.get('marque-somme'))!.valeur).toBe('de B');
		}
	});
	it('app fermée avant la file : la note récrite ne se double pas avec sa version d’avant', async () => {
		const a = await (await neuf()).connecter(U);
		await a.note('2027-01-10', 'Premier jet.');
		await a.fini();
		const plein = vi.spyOn(a.db.sortie, 'bulkPut').mockRejectedValue(new Error('app fermée'));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await ecrire(a, 'Récrit.');
		await new Promise((ok) => setTimeout(ok, 25));
		plein.mockRestore();
		await a.ouvrir();
		await a.fini();
		expect(await corps(a)).toBe('Récrit.');
		expect(serveur.doc(U, `notes:${JOUR}`)!.contenu.corps).toBe('Récrit.');
	});
	it('changer de compte avec une écriture jamais mise en file : elle attend l’ancien compte, et n’efface rien dans le nouveau', async () => {
		const a = await (await neuf()).connecter('marie');
		await a.note('2027-01-10', 'De Marie.');
		await a.fini();
		await a.sync.deconnecter();
		await a.sync.choisir('ouvrir').catch(() => undefined);
		const b = await (await neuf()).connecter(U);
		await b.fini();
		await b.sync.deconnecter();
		b.uid = 'marie';
		b.rappel('SIGNED_IN', b.session());
		await b.fini();
		expect(b.etat().genre).toBe('choix');
		const plein = vi.spyOn(b.db.sortie, 'bulkPut').mockRejectedValue(new Error('app fermée'));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await b.note('2027-01-10', 'De Marthe.');
		await new Promise((ok) => setTimeout(ok, 25));
		plein.mockRestore();
		await b.sync.choisir('ouvrir');
		await b.fini();
		expect(serveur.doc('marie', `notes:${JOUR}`)).toMatchObject({ efface: false, contenu: { corps: 'De Marie.' } });
		expect(await corps(b)).toBe('De Marie.');
		expect(b.stockage.getItem('sync-a-noter')).toBeNull();
		await b.sync.deconnecter();
		await b.connecter(U);
		await b.sync.choisir('ouvrir');
		await b.fini();
		expect(await corps(b)).toBe('De Marthe.');
	});
	it('page rechargée avant que la base ait la note : elle revient, une seule fois, et pas dans un autre compte', async () => {
		const a = await (await neuf()).connecter(U);
		const { garderNote } = await import('./brouillons.ts');
		await a.note('2027-01-10', 'Avant.');
		const b = { jour: '2027-01-10', depuis: 'Avant.', ici: 'Avant.\nTapé au dernier moment.' };
		const coupe = vi.spyOn(a.db, 'transaction').mockRejectedValue(new Error('page partie'));
		await expect(garderNote(JOUR, b)).rejects.toThrow('page partie');
		coupe.mockRestore();
		expect(await corps(a)).toBe('Avant.');
		await a.ouvrir();
		const ici = await import('./brouillons.ts');
		await ici.reprendreBrouillons();
		await ici.reprendreBrouillons();
		expect(await corps(a)).toBe(b.ici);
		expect([...a.stockage.m.keys()].filter((k) => k.startsWith('note-attente'))).toEqual([]);
		// restée en attente au changement de compte : elle part avec l'ancien
		a.stockage.setItem(`note-attente:${JOUR}`, JSON.stringify({ ...b, depuis: b.ici, ici: 'De Marthe.' }));
		await a.sync.deconnecter();
		await a.connecter('marie');
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await corps(a)).toBeUndefined();
		expect(serveur.de('marie')).toEqual([]);
		await a.sync.deconnecter();
		await a.connecter(U);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await corps(a)).toBe('De Marthe.');
	});
	it('une intention tapée et pas ajoutée ne passe pas à un autre compte ; elle revient avec le sien', async () => {
		const a = await (await neuf()).connecter(U);
		const { intentionEnAttente, poserIntentionEnAttente } = await import('./brouillons.ts');
		const ouvrir = async (uid: string) => {
			await a.sync.deconnecter();
			await a.connecter(uid);
			await a.sync.choisir('ouvrir');
			await a.fini();
		};
		poserIntentionEnAttente('Tapé par Marthe');
		await ouvrir('marie');
		expect(get(intentionEnAttente)).toBe('');
		expect(a.stockage.getItem('intention-attente')).toBeNull();
		poserIntentionEnAttente('Tapé par Marie');
		await ouvrir(U);
		expect(get(intentionEnAttente)).toBe('Tapé par Marthe');
		await ouvrir('marie');
		expect(a.stockage.getItem('intention-attente')).toBe('Tapé par Marie');
		expect(JSON.stringify([...serveur.docs.values()])).not.toContain('Tapé par');
		expect(JSON.stringify(await a.base.exporter())).not.toContain('Tapé par Marthe');
	});
	it('une ligne écartée l’est sur les deux appareils, et ce que chacun écarte se réunit', async () => {
		const [a, b] = await deux();
		const cle = 'intentions-ecartees';
		await a.poser().db.meta.put({ cle, valeur: ['De A'] });
		await b.poser().db.meta.put({ cle, valeur: ['De B'] });
		for (const x of [a, b, a]) await x.fini();
		for (const x of [a, b]) expect(((await x.db.meta.get(cle))!.valeur as string[]).sort()).toEqual(['De A', 'De B']);
	});
	it('n’avoir écrit que des intentions suffit : l’app n’est plus neuve', async () => {
		const a = await neuf();
		expect(await a.sync.appNeuve()).toBe(true);
		await a.db.meta.put({ cle: 'communion-intentions', valeur: [] });
		expect(await a.sync.appNeuve()).toBe(true);
		await a.db.meta.put({ cle: 'communion-intentions', valeur: ['Une intention'] });
		expect(await a.sync.appNeuve()).toBe(false);
	});
	it('horloge en avance ailleurs : une coche remise après avoir été ôtée là-bas reste', async () => {
		const [a, b] = await deux();
		await b.poser().cocher('x');
		await b.fini();
		await b.db.coches.clear();
		await b.fini();
		const d = [...serveur.docs.values()].find((x) => x.collection === 'coches')!;
		d.modifie_le = enUtc(new Date(Date.now() + 600_000).toISOString());
		await a.fini();
		await a.cocher('x');
		await a.fini();
		await b.fini();
		for (const x of [a, b]) expect(await x.db.coches.count()).toBe(1);
		expect(await a.attente()).toEqual([]);
	});
	it('horloge en avance ailleurs : un réglage gardé hors de la base, changé ici, reste', async () => {
		const [a, b] = await deux();
		b.poser().stockage.setItem('hs-theme', 'nuit');
		await b.fini();
		serveur.doc(U, 'reglages:local:hs-theme')!.modifie_le = enUtc(new Date(Date.now() + 600_000).toISOString());
		await a.fini();
		expect(a.stockage.getItem('hs-theme')).toBe('nuit');
		a.stockage.setItem('hs-theme', 'jour');
		await a.fini();
		await b.fini();
		for (const x of [a, b]) expect(x.stockage.getItem('hs-theme')).toBe('jour');
	});
	it('attente d’une version d’avant, sans ce dont elle descend : un élément ôté d’une liste ne revient pas', async () => {
		const [a, b] = await deux();
		const cle = 'communion-intentions';
		await b.poser().db.meta.put({ cle, valeur: ['Commune', 'À ôter'] });
		await b.fini();
		await a.fini();
		await a.db.meta.put({ cle, valeur: ['Commune'] });
		await new Promise((ok) => setTimeout(ok, 25));
		await a.db.sortie.toCollection().modify((x: Ligne) => void delete x.connues);
		await a.fini();
		expect((await a.db.meta.get(cle))!.valeur).toEqual(['Commune']);
		expect(serveur.doc(U, `reglages:meta:${cle}`)!.contenu.valeur).toEqual(['Commune']);
	});
	it('réponse perdue, puis l’autre appareil continue : aucune ligne ne se double', async () => {
		const [a, b] = await deux();
		await a.poser().note('2027-01-10', 'Matin.');
		await a.fini();
		await b.fini();
		await ecrire(a, 'Matin.\nMidi.');
		const vrai = serveur.upsert.bind(serveur);
		serveur.upsert = (uid, l) => (vrai(uid, l), { error: { message: 'réponse perdue' } });
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		await a.fini(1);
		serveur.upsert = vrai;
		await b.fini();
		await ecrire(b, 'Matin.\nMidi.\nDe B.');
		await b.fini();
		await ecrire(a, 'Matin.\nMidi, à l’église.');
		for (const x of [a, b, a]) await x.fini();
		for (const x of [a, b]) expect((await corps(x))!.split('\n').sort()).toEqual(['De B.', 'Matin.', 'Midi, à l’église.']);
	});
	it('« Tout remplacer » par un vieux fichier n’ôte à personne un texte livré depuis', async () => {
		const [a, b] = await deux();
		const s = structuredClone(await a.base.exporter());
		s.tables.textes = (s.tables.textes as Ligne[]).filter((t) => t.id !== 'd');
		await a.poser().fete('f');
		await a.base.importer(s, 'remplacer');
		for (const x of [a, b, a]) await x.fini();
		for (const x of [a, b]) expect(await x.texte('d')).toBeTruthy();
		expect(serveur.doc(U, 'textes:d')).toBeUndefined();
		// ce qui était à l'utilisateur et que le fichier n'a pas s'en va, comme demandé
		expect(await a.db.fetes.get('f')).toBeUndefined();
	});
});

describe('sauvegarde', () => {
	const pleine = async () => {
		const a = await neuf();
		await a.note('2027-01-10', 'Une note.');
		await a.cocher('prog:angelus');
		await a.db.faits.add({ pratiqueId: 'p', date: '2027-01-10', horodatage: new Date().toISOString() });
		await a.base.enregistrer('textes', { ...(await a.texte('a')), corps: 'Ma version.' });
		await a.db.examens.put({ id: 'x', modifieLe: new Date().toISOString() } as never);
		await a.db.meta.put({ cle: 'communion-intentions', valeur: ['Du fichier'] });
		a.stockage.setItem('hs-da', 'grecque');
		a.stockage.setItem('reprise-lecture', '{"x":1}');
		return { a, s: JSON.parse(JSON.stringify(await a.base.exporter())) as Awaited<ReturnType<typeof a.base.exporter>> };
	};
	it.each(['fusionner', 'remplacer'] as const)('« %s » dans une app neuve rend tout : coches, historique, réglages', async (mode) => {
		const { a, s } = await pleine();
		const b = await neuf();
		await b.base.importer(s, mode);
		expect(await b.db.coches.count()).toBe(1);
		expect(await b.db.faits.count()).toBe(1);
		expect(await b.db.versions.count()).toBe(await a.db.versions.count());
		expect((await b.texte('a')).corps).toBe('Ma version.');
		expect(await b.db.examens.count()).toBe(1);
		expect(b.stockage.getItem('hs-da')).toBe('grecque');
		expect(b.stockage.getItem('reprise-lecture')).toBe('{"x":1}');
	});
	it('fusionner deux fois ne double rien, et réunit les listes sans toucher aux réglages d’ici', async () => {
		const { s } = await pleine();
		const b = await neuf();
		await b.cocher('ici');
		b.stockage.setItem('hs-da', 'francaise');
		await b.db.meta.put({ cle: 'communion-intentions', valeur: ['D’ici'] });
		await b.base.importer(s, 'fusionner');
		await b.base.importer(s, 'fusionner');
		expect(await b.db.coches.count()).toBe(2);
		expect(await b.db.faits.count()).toBe(1);
		expect(((await b.db.meta.get('communion-intentions'))!.valeur as string[]).sort()).toEqual(['Du fichier', 'D’ici']);
		expect(b.stockage.getItem('hs-da')).toBe('francaise');
	});
	it('fusionner une copie réunit les gestes du jardin, sans en perdre d’un côté ni de l’autre', async () => {
		const carnet = (r: Record<string, [string, string]>) => ({
			cle: 'jardin',
			valeur: { date: '2026-01-05', reponses: Object.fromEntries(Object.entries(r).map(([k, [v, le]]) => [k, { v, le }])) }
		});
		const a = await neuf();
		await a.db.meta.put(carnet({ date: ['2024-08-15', '2026-01-01'], 'renouvelee:2025': ['oui', '2026-01-01'] }));
		const s = await a.base.exporter();
		const b = await neuf();
		await b.db.meta.put(carnet({ date: ['2024-09-08', '2026-01-02'], 'renouvelee:2026': ['oui', '2026-01-02'] }));
		await b.base.importer(s, 'fusionner');
		const { reponses } = (await b.db.meta.get('jardin'))!.valeur as { reponses: Record<string, { v: string }> };
		expect(Object.fromEntries(Object.entries(reponses).map(([k, r]) => [k, r.v]))).toEqual({
			date: '2024-09-08',
			'renouvelee:2025': 'oui',
			'renouvelee:2026': 'oui'
		});
	});
	it('fusionner une note qui diffère garde les deux textes', async () => {
		const { s } = await pleine();
		const b = await neuf();
		await b.note('2027-01-10', 'Autre texte.');
		await b.base.importer(s, 'fusionner');
		const c = (await b.db.notes.get('note:2027-01-10'))!.corps;
		expect(c.split('\n\n').sort()).toEqual(['Autre texte.', 'Une note.']);
	});
	it('fusionner la copie d’une note corrigée depuis ne la double pas, dans les deux sens', async () => {
		const { a, s } = await pleine();
		const note = (await a.db.notes.get('note:2027-01-10'))!;
		await plusTard();
		await a.base.enregistrer('notes', { ...note, corps: 'Une note, corrigée.' });
		const apres = structuredClone(await a.base.exporter());
		await a.base.importer(s, 'fusionner');
		expect((await a.db.notes.get(note.id))!.corps).toBe('Une note, corrigée.');
		const b = await neuf();
		await b.base.importer(s, 'fusionner');
		await b.base.importer(apres, 'fusionner');
		expect((await b.db.notes.get(note.id))!.corps).toBe('Une note, corrigée.');
	});
	it('fusionner un fichier plus récent n’ôte ni réglage du programme, ni favori', async () => {
		const { a, s } = await pleine();
		await a.db.programme.put({ id: 'angelus', duree: 5, actif: false, modifieLe: DEPART } as never);
		await a.db.textes.update('b', { favori: true });
		s.tables.programme = [{ id: 'angelus', heures: ['06:30'], modifieLe: new Date().toISOString() }];
		s.tables.textes = (s.tables.textes as Ligne[]).map((t) =>
			t.id === 'b' ? { ...t, corps: 'Autre.', modifieLe: '2100-01-01T00:00:00.000Z' } : t
		);
		await a.base.importer(s, 'fusionner');
		expect(await a.db.programme.get('angelus')).toMatchObject({ duree: 5, actif: false, heures: ['06:30'] });
		expect(await a.texte('b')).toMatchObject({ corps: 'Autre.', favori: true });
	});
	it('fusionner ne remet pas à la corbeille ce qui en est sorti', async () => {
		const { a } = await pleine();
		await a.fete('f');
		await a.base.mettreALaCorbeille('fetes', 'f');
		await a.base.mettreALaCorbeille('textes', 'b');
		const s = structuredClone(await a.base.exporter());
		await a.base.sortirDeLaCorbeille('fetes', 'f');
		await a.base.sortirDeLaCorbeille('textes', 'b');
		const recent = structuredClone(s);
		(recent.tables.fetes as Ligne[])[0].modifieLe = '2100-01-01T00:00:00.000Z';
		for (const x of [s, recent]) {
			await a.base.importer(x, 'fusionner');
			expect((await a.db.fetes.get('f'))!.supprimeLe).toBeUndefined();
			expect((await a.texte('b')).supprimeLe).toBeUndefined();
		}
	});
	it('les heures clair et sombre du fichier s’appliquent et restent', async () => {
		const { a, s } = await pleine();
		const app = await import('./apparence.ts');
		app.reglerBascule({ actif: true, soir: '20:00', matin: '07:00' });
		// comme l'app ouverte : chaque réglage de la bascule est récrit dans le stockage
		const fin = app.basculeHoraire.subscribe((b) => {
			a.stockage.setItem('hs-theme-soir', b.soir);
			a.stockage.setItem('hs-theme-matin', b.matin);
		});
		await a.base.importer({ ...s, locaux: { 'hs-theme-soir': '18:15', 'hs-theme-matin': '05:45' } }, 'remplacer');
		a.sync.refleterTout();
		fin();
		expect(get(app.basculeHoraire)).toMatchObject({ soir: '18:15', matin: '05:45' });
		expect(a.stockage.getItem('hs-theme-soir')).toBe('18:15');
	});
	it('revenir à l’état d’avant ôte aussi un texte livré que le fichier avait ramené', async () => {
		const { a, s } = await pleine();
		await a.base.supprimerDefinitivement('textes', 'd');
		const avant = structuredClone(await a.base.exporter());
		await a.base.importer(s, 'remplacer');
		expect(await a.texte('d')).toBeTruthy();
		await a.base.importer(avant, 'remplacer', true);
		expect(await a.texte('d')).toBeUndefined();
	});
	it('revenir à l’état d’avant rend aussi le temps de chaque jour', async () => {
		const { a, s } = await pleine();
		// les deux départs (seuil.ts) : les quatre prières seules, et celui d'avant janvier 2027
		for (const [valeur, depart] of [
			['quatre', 'quatre'],
			['praecipua', true]
		] as const) {
			seuil.poserSeuilHabituel(null);
			seuil.poserDepart(true, valeur);
			const avant = structuredClone(await a.base.exporter());
			await a.base.importer({ ...s, temps: { habituel: 'praecipua', depart: false } }, 'remplacer');
			await a.base.importer(avant, 'remplacer', true);
			expect((await a.base.exporter()).temps).toEqual({ habituel: null, depart });
		}
	});
	it('un vieux fichier, d’avant l’examen et le programme, ne vide pas ce qu’il ne connaît pas', async () => {
		const { a, s } = await pleine();
		await a.db.programme.put({ id: 'angelus', heures: ['06:30'], modifieLe: new Date().toISOString() });
		delete s.tables.examens;
		delete s.tables.programme;
		await a.base.importer(s, 'remplacer');
		expect(await a.db.examens.count()).toBe(1);
		expect(await a.db.programme.count()).toBe(1);
	});
	it('un fichier abîmé ne change rien', async () => {
		const { a, s } = await pleine();
		for (const mode of ['fusionner', 'remplacer'] as const) {
			await expect(a.base.importer({ ...s, tables: { ...s.tables, notes: [{ corps: 'sans clé' }] } }, mode)).rejects.toThrow();
			await expect(a.base.importer({ ...s, tables: { ...s.tables, notes: 'x' as never } }, mode)).rejects.toThrow();
			await expect(a.base.importer({ ...s, tables: {} }, mode)).rejects.toThrow();
		}
		expect(await a.db.notes.count()).toBe(1);
		expect((await a.texte('a')).corps).toBe('Ma version.');
	});
});

describe('le carnet d’examen reste sur l’appareil', () => {
	const combat = (comptes: Ligne, plus: Ligne = {}) => ({
		id: 'x',
		examenId: 'e',
		questions: [],
		resolution: { livre: true },
		debut: '2027-01-01',
		comptes,
		creeLe: DEPART,
		modifieLe: new Date().toISOString(),
		...plus
	});
	const mettre = (a: Appareil, c: Ligne) => a.poser().db.examens.put(c as never);
	const comptes = async (a: Appareil, id = 'x') => (await a.db.examens.get(id))?.comptes;
	const [LUNDI, MARDI, JEUDI] = ['2027-01-04', '2027-01-05', '2027-01-07'];
	const auCompte = (uid = U) => serveur.de(uid).filter((d) => d.collection === 'examens');

	it('rien ne part, ni à l’écriture, ni à la première connexion, ni à la relecture du compte', async () => {
		const a = await neuf();
		await mettre(a, combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		await a.connecter(U);
		await mettre(a, combat({ [LUNDI]: { midi: 1, soir: 3 } }));
		await a.fini();
		await a.sync.deconnecter();
		await a.connecter(U);
		expect(serveur.envois.filter((d) => d.collection === 'examens')).toEqual([]);
		expect(await a.attente()).toEqual([]);
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 3 } });
	});
	it('la copie que le compte avait se lit et se réunit ; un compte ôté ici ne revient pas', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		await plusTard();
		const a = await neuf();
		await mettre(a, combat({ [MARDI]: { midi: 3, soir: null } }));
		await a.connecter(U);
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 2 }, [MARDI]: { midi: 3, soir: null } });
		await plusTard();
		await mettre(a, combat({ [LUNDI]: { midi: null, soir: 2 }, [MARDI]: { midi: 3, soir: null } }));
		await a.sync.deconnecter();
		await a.connecter(U);
		expect((await comptes(a))![LUNDI]).toEqual({ midi: null, soir: 2 });
		// un appareil pas encore à jour écrit un jour de plus
		await plusTard();
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 0, soir: null } }));
		await a.fini();
		expect(await comptes(a)).toEqual({
			[LUNDI]: { midi: null, soir: 2 },
			[MARDI]: { midi: 3, soir: null },
			[JEUDI]: { midi: 0, soir: null }
		});
		expect(auCompte()).toHaveLength(1);
	});
	it('en venant de la version d’avant : ce qui attendait dans la file en sort, et reste ici', async () => {
		const a = await (await neuf()).connecter(U);
		const avant = combat({ [LUNDI]: { midi: 1, soir: 2 } });
		serveur.poser(U, 'examens', avant);
		await plusTard();
		const ici = combat({ [LUNDI]: { midi: null, soir: 2 }, [MARDI]: { midi: 4, soir: null } });
		await mettre(a, ici);
		await a.db.meta.delete('sync-carnet-recu');
		await a.db.sortie.put({
			cle: 'examens:x',
			collection: 'examens',
			id: 'x',
			efface: false,
			contenu: ici,
			quand: ici.modifieLe,
			connues: [avant]
		} as never);
		await a.ouvrir();
		await a.fini();
		expect(await a.attente()).toEqual([]);
		expect(await comptes(a)).toEqual(ici.comptes);
		expect(auCompte()[0].contenu.comptes).toEqual(avant.comptes);
	});
	it('le retrait, demandé : tout est ici d’abord, puis ce compte seul se vide ; les autres appareils gardent leur carnet', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		serveur.poser('marie', 'examens', combat({ [LUNDI]: { midi: 9, soir: 9 } }));
		const a = await (await neuf()).connecter(U);
		const b = await (await neuf()).connecter(U);
		await b.fete('f');
		await b.fini();
		a.poser();
		// un jour écrit par un appareil pas à jour, après la dernière lecture
		await plusTard();
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 0, soir: null } }));
		serveur.poser(U, 'examens', combat({ [MARDI]: { midi: 5, soir: null } }, { id: 'y' }));
		expect(await a.sync.carnetAuServeur()).toBe(2);
		expect(await a.sync.retirerCarnetDuServeur()).toBeNull();
		expect(await a.sync.carnetAuServeur()).toBe(0);
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 0, soir: null } });
		expect(await comptes(a, 'y')).toEqual({ [MARDI]: { midi: 5, soir: null } });
		// le reste du compte, et l'autre compte, n'ont pas bougé
		expect(serveur.retraits.sort()).toEqual([`${U}/examens:x`, `${U}/examens:y`]);
		expect(serveur.doc(U, 'fetes:f')).toBeTruthy();
		expect(auCompte('marie')).toHaveLength(1);
		await b.fini();
		await b.sync.deconnecter();
		await b.connecter(U);
		expect(await comptes(b)).toEqual({ [LUNDI]: { midi: 1, soir: 2 } });
		expect(auCompte()).toEqual([]);
	});
	it('rien ne s’efface si le réseau manque, si la base d’ici n’a pas tout, ou si un autre appareil écrit à cet instant', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		const a = await (await neuf()).connecter(U);
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		serveur.panne = true;
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/Rien n’est perdu/);
		expect(auCompte()).toHaveLength(1);
		// la relecture ne trouve pas le combat
		const vrai = a.db.examens.get.bind(a.db.examens);
		const muet = vi.spyOn(a.db.examens, 'get').mockImplementation((async () => undefined) as never);
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/Rien n’est perdu/);
		muet.mockRestore();
		expect(auCompte()).toHaveLength(1);
		// entre la lecture et l'effacement, l'autre appareil note le jeudi
		let fois = 0;
		const guet = vi.spyOn(a.db.examens, 'get').mockImplementation(((id: string) => {
			if (++fois === 1) serveur.poser(U, 'examens', combat({ [JEUDI]: { midi: 7, soir: null } }));
			return vrai(id);
		}) as never);
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/autre appareil/);
		guet.mockRestore();
		expect(auCompte()[0].contenu.comptes).toEqual({ [JEUDI]: { midi: 7, soir: null } });
	});
	it('coupure entre la relecture et l’effacement, ou au milieu : tout est ici ; la reprise finit le retrait', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		serveur.poser(U, 'examens', combat({ [MARDI]: { midi: 5, soir: null } }, { id: 'y' }));
		const a = await (await neuf()).connecter(U);
		const tout = async () => [await comptes(a), await comptes(a, 'y')];
		const avant = await tout();
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const ote = vi.spyOn(serveur.docs, 'delete');
		// la relecture est faite, le réseau tombe avant le premier effacement
		const relue = vi.spyOn(a.db.examens, 'get').mockImplementation(((id: string) => {
			if (id === 'y') serveur.panne = true;
			return a.db.table('examens').where('id').equals(id).first();
		}) as never);
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/Rien n’est perdu/);
		relue.mockRestore();
		expect(ote).not.toHaveBeenCalled();
		expect(auCompte()).toHaveLength(2);
		// puis après le premier
		ote.mockImplementationOnce((k) => ((serveur.panne = true), Map.prototype.delete.call(serveur.docs, k)));
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/Rien n’est perdu/);
		expect(auCompte()).toHaveLength(1);
		expect(await tout()).toEqual(avant);
		// l'app rouverte, la personne redemande
		await a.ouvrir();
		await a.fini();
		expect(await tout()).toEqual(avant);
		expect(await a.sync.retirerCarnetDuServeur()).toBeNull();
		expect(auCompte()).toEqual([]);
		expect(await tout()).toEqual(avant);
	});
	it('un autre compte ouvert ici ne voit pas le carnet du premier, qui le retrouve à son retour', async () => {
		const a = await (await neuf()).connecter(U);
		await mettre(a, combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		await a.fini();
		await a.sync.deconnecter();
		await a.connecter('marie');
		expect(a.etat().genre).toBe('choix');
		expect(await a.sync.carnetAuServeur()).toBe(0);
		expect(await a.sync.retirerCarnetDuServeur()).not.toBeNull();
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await a.db.examens.count()).toBe(0);
		expect(JSON.stringify((await a.base.exporter()).tables)).not.toContain('2027-01-04');
		await a.sync.deconnecter();
		await a.connecter(U);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 2 } });
		expect(serveur.envois.filter((d) => d.collection === 'examens')).toEqual([]);
	});
	it('« Emporter » : le carnet reste au premier compte, et l’autre ne retire que le sien', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		serveur.poser('marie', 'examens', combat({ [MARDI]: { midi: 9, soir: 9 } }));
		const a = await (await neuf()).connecter(U);
		await plusTard();
		await mettre(a, combat({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 4, soir: null } }));
		await a.fini();
		await a.sync.deconnecter();
		await a.connecter('marie');
		await a.sync.choisir('emporter');
		await a.fini();
		expect(await comptes(a)).toEqual({ [MARDI]: { midi: 9, soir: 9 } });
		expect(await a.sync.retirerCarnetDuServeur()).toBeNull();
		expect(auCompte('marie')).toEqual([]);
		expect(auCompte()).toHaveLength(1);
		await a.sync.deconnecter();
		await a.connecter(U);
		await a.sync.choisir('ouvrir');
		await a.fini();
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 4, soir: null } });
		expect(serveur.envois.filter((d) => d.collection === 'examens')).toEqual([]);
	});
	it('mise à jour : un combat noté qui n’avait pas pu entrer dans la file ne part pas, ne la bloque pas, et reste', async () => {
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		const a = await (await neuf()).connecter(U);
		await plusTard();
		const ici = combat({ [LUNDI]: { midi: 1, soir: 3 } });
		await mettre(a, ici);
		await a.fete('f');
		await a.fini();
		await a.db.meta.delete('sync-carnet-recu');
		a.stockage.setItem('sync-a-noter', JSON.stringify({ 'examens:x': ici.modifieLe }));
		await plusTard();
		// pendant ce temps, l'ancienne version d'un autre appareil écrit un autre jour
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 }, [JEUDI]: { midi: 0, soir: null } }));
		await a.ouvrir();
		await a.fete('g');
		await a.fini();
		expect(await a.attente()).toEqual([]);
		expect(serveur.doc(U, 'fetes:g')).toBeTruthy();
		expect(serveur.envois.filter((d) => d.collection === 'examens')).toEqual([]);
		expect(Object.keys((await comptes(a))!)).toEqual([LUNDI, JEUDI]);
	});
	it('une vieille sauvegarde restaurée, puis le retrait : la copie déjà reçue se réunit encore, et part', async () => {
		const a = await neuf();
		await mettre(a, combat({ [LUNDI]: { midi: 1, soir: null } }));
		const vieille = structuredClone(await a.base.exporter());
		await plusTard();
		const copie = { [LUNDI]: { midi: 1, soir: 2 }, [MARDI]: { midi: 3, soir: null } };
		serveur.poser(U, 'examens', combat(copie, { fin: '2027-01-08' }));
		await a.connecter(U);
		expect(await comptes(a)).toEqual(copie);
		await a.base.importer(vieille, 'remplacer');
		await a.fini();
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: null } });
		expect(auCompte()).toHaveLength(1);
		expect(await a.sync.retirerCarnetDuServeur()).toBeNull();
		expect(await a.db.examens.get('x')).toMatchObject({ comptes: copie, fin: '2027-01-08' });
		expect(auCompte()).toEqual([]);
	});
	it('par un fichier de sauvegarde : « fusionner » réunit les jours, « remplacer » prend ceux du fichier', async () => {
		const a = await neuf();
		await mettre(a, combat({ [LUNDI]: { midi: null, soir: 2 }, [MARDI]: { midi: 0, soir: null } }));
		const s = structuredClone(await a.base.exporter());
		for (const mode of ['fusionner', 'remplacer'] as const) {
			await plusTard();
			const c = await neuf();
			await mettre(c, combat({ [LUNDI]: { midi: 4, soir: null }, [JEUDI]: { midi: 5, soir: null } }));
			await mettre(c, combat({ [JEUDI]: { midi: 6, soir: null } }, { id: 'y' }));
			await c.base.importer(s, mode);
			const fichier = { [LUNDI]: { midi: null, soir: 2 }, [MARDI]: { midi: 0, soir: null } };
			expect(await comptes(c), mode).toEqual(
				mode === 'remplacer' ? fichier : { ...fichier, [LUNDI]: { midi: 4, soir: 2 }, [JEUDI]: { midi: 5, soir: null } }
			);
			expect(await c.db.examens.count(), mode).toBe(mode === 'remplacer' ? 1 : 2);
		}
	});
	it('appareil plein : ce qui vient du compte ne s’écrit pas, donc rien ne s’y efface', async () => {
		const a = await (await neuf()).connecter(U);
		serveur.poser(U, 'examens', combat({ [LUNDI]: { midi: 1, soir: 2 } }));
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const plein = vi.spyOn(a.db.examens, 'put').mockRejectedValue(new DOMException('plein', 'QuotaExceededError'));
		expect(await a.sync.retirerCarnetDuServeur()).toMatch(/Rien n’est perdu.*place/);
		expect(auCompte()).toHaveLength(1);
		expect(serveur.retraits).toEqual([]);
		plein.mockRestore();
		expect(await a.sync.retirerCarnetDuServeur()).toBeNull();
		expect(await comptes(a)).toEqual({ [LUNDI]: { midi: 1, soir: 2 } });
		expect(auCompte()).toEqual([]);
	});
});
