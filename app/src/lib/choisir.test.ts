/** Ce qu'écrivent les cases de « Choisir mes prières » (choisir.ts). Vraie base (IndexedDB en mémoire), vrai programme. */
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHOIX, cleDuChoix, ECARTES } from './choix.ts';
import { PROGRAMME } from './programme/donnees-de-test.ts';

let db: (typeof import('./db.ts'))['db'];
let ch: typeof import('./choisir.ts');
let rep: typeof import('./reponses.ts');
const stockage = new Map<string, string>();
const choix = (id: string) => CHOIX.find((c) => c.id === id)!;
const dites = async () =>
	Object.fromEntries(Object.entries((await rep.lireReponses())?.reponses ?? {}).flatMap(([k, r]) => (r.v ? [[k, r.v]] : [])));

beforeEach(async () => {
	Dexie.dependencies.indexedDB = new IDBFactory();
	Dexie.dependencies.IDBKeyRange = IDBKeyRange;
	stockage.clear();
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => stockage.get(k) ?? null,
		setItem: (k: string, v: string) => void stockage.set(k, v),
		removeItem: (k: string) => void stockage.delete(k)
	});
	vi.stubGlobal('fetch', async () => new Response(JSON.stringify(PROGRAMME)));
	vi.resetModules();
	({ db } = await import('./db.ts'));
	rep = await import('./reponses.ts');
	ch = await import('./choisir.ts');
});

describe('le temps', () => {
	it('pose le seuil et ses cases, à la place de celles d’avant ; les autres réponses restent', async () => {
		await rep.repondre('medaille-miraculeuse', 'oui');
		await ch.choisirNiveau('essentiel');
		expect(stockage.get('seuil-habituel')).toBe('praecipua');
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui', ...ECARTES.essentiel });
		await ch.choisirNiveau('plus');
		expect(stockage.get('seuil-habituel')).toBe('pia');
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui', ...ECARTES.plus });
		await ch.choisirNiveau('tout');
		expect(stockage.get('seuil-habituel')).toBe('supererogatoria');
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui' });
	});
	it('une réponse qui ne change pas garde son jour', async () => {
		await ch.choisirNiveau('essentiel');
		const cle = cleDuChoix('somme');
		const avant = (await rep.lireReponses())!.reponses[cle].le;
		await new Promise((r) => setTimeout(r, 5));
		await ch.choisirNiveau('plus');
		expect((await rep.lireReponses())!.reponses[cle]).toEqual({ v: 'non', le: avant });
	});
	it('reprend « l’essentiel et ce que je choisis » d’avant, et ne touche à aucun autre réglage', async () => {
		const modifieLe = '2026-12-30T00:00:00.000Z';
		await db.programme.bulkPut([
			{ id: 'prog:petite-couronne', rang: 'praecipua', modifieLe },
			{ id: 'prog:brigitte', rang: 'supererogatoria', modifieLe },
			{ id: 'prog:chapelet', heures: ['20:00'], modifieLe },
			{ id: 'prog:devotion-lundi', rang: 'praecipua', actif: false, modifieLe }
		]);
		await ch.choisirNiveau('tout');
		expect(await db.programme.get('prog:petite-couronne')).toBeUndefined();
		expect(await db.programme.get('prog:brigitte')).toMatchObject({ rang: 'supererogatoria', modifieLe });
		expect(await db.programme.get('prog:chapelet')).toMatchObject({ heures: ['20:00'], modifieLe });
		expect(await db.programme.get('prog:devotion-lundi')).toMatchObject({ rang: 'praecipua', actif: false, modifieLe });
	});
});

describe('une case', () => {
	it('deux cases touchées à la suite s’écrivent toutes deux', async () => {
		await ch.choisirNiveau('essentiel');
		await Promise.all([ch.cocher(choix('brigitte'), true), ch.cocher(choix('courtes'), true)]);
		const { [cleDuChoix('courtes')]: _, ...reste } = ECARTES.essentiel;
		expect(await dites()).toEqual({ ...reste, [cleDuChoix('brigitte')]: 'oui' });
		await ch.cocher(choix('brigitte'), false);
		expect(await dites()).toEqual(reste);
	});
	it('sans temps choisi, une app neuve : la case s’écrit par-dessus les quatre', async () => {
		stockage.set('seuil-depart', 'quatre');
		await ch.cocher(choix('courtes'), true);
		expect(await dites()).toEqual({ [cleDuChoix('courtes')]: 'oui' });
		expect(stockage.has('seuil-habituel')).toBe(false);
	});
	it('qui avait déjà l’app : décocher écrit cette case, et rien d’autre', async () => {
		await ch.cocher(choix('somme'), false);
		expect(await dites()).toEqual({ [cleDuChoix('somme')]: 'non' });
		expect(stockage.has('seuil-habituel')).toBe(false);
		await ch.cocher(choix('somme'), true);
		expect(await dites()).toEqual({});
	});
	it('une prière éteinte à la main se rallume ici, avec ses autres réglages', async () => {
		await db.programme.put({ id: 'prog:brigitte', actif: false, duree: 12, modifieLe: '2026-12-30T00:00:00.000Z' });
		await ch.cocher(choix('brigitte'), true);
		const r = await db.programme.get('prog:brigitte');
		expect(r).toMatchObject({ id: 'prog:brigitte', duree: 12 });
		expect(r).not.toHaveProperty('actif');
	});
});
