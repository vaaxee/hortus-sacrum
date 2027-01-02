/** Ce qu'écrivent les cases de « Choisir mes prières » (choisir.ts). Vraie base (IndexedDB en mémoire), vrai programme. */
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHOIX, cleDuChoix, CLE_TEMPS, ECARTES, ECARTES_NEUF } from './choix.ts';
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
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui', ...ECARTES.essentiel, [CLE_TEMPS]: 'essentiel' });
		await ch.choisirNiveau('plus');
		expect(stockage.get('seuil-habituel')).toBe('pia');
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui', ...ECARTES.plus, [CLE_TEMPS]: 'plus' });
		await ch.choisirNiveau('tout');
		expect(stockage.get('seuil-habituel')).toBe('supererogatoria');
		expect(await dites()).toEqual({ 'medaille-miraculeuse': 'oui', [CLE_TEMPS]: 'tout' });
	});
	it('à la première ouverture, les cases de goût ne sont pas cochées ; au Profil, un temps coche ce qu’il a toujours coché', async () => {
		await ch.choisirNiveau('plus', true);
		expect(await dites()).toEqual({ ...ECARTES_NEUF.plus, [CLE_TEMPS]: 'plus' });
		await ch.choisirNiveau('tout', true);
		expect(await dites()).toEqual({ ...ECARTES_NEUF.tout, [CLE_TEMPS]: 'tout' });
		await ch.choisirNiveau('tout');
		expect(await dites()).toEqual({ [CLE_TEMPS]: 'tout' });
	});
	it('le choix du jour cède au temps choisi après lui', async () => {
		const { iso } = await import('./calendrier.ts');
		stockage.set(`seuil:${iso(new Date())}`, 'supererogatoria');
		await ch.choisirNiveau('essentiel');
		expect(stockage.get(`seuil:${iso(new Date())}`)).toBe('praecipua');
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
		// les deux moitiés des petites prières n'en faisaient qu'une : celle qu'on ne touche pas reste comme elle était
		const { [cleDuChoix('courtes')]: _, ...autres } = ECARTES.essentiel;
		const reste = { ...autres, [cleDuChoix('particulieres')]: 'non' };
		expect(await dites()).toEqual({ ...reste, [CLE_TEMPS]: 'essentiel', [cleDuChoix('brigitte')]: 'oui' });
		await ch.cocher(choix('brigitte'), false);
		expect(await dites()).toEqual({ ...reste, [CLE_TEMPS]: 'essentiel' });
	});
	it('sans temps choisi, une app neuve : la case s’écrit par-dessus les quatre', async () => {
		stockage.set('seuil-depart', 'quatre');
		await ch.cocher(choix('courtes'), true);
		expect(await dites()).toEqual({ [cleDuChoix('courtes')]: 'oui', [cleDuChoix('particulieres')]: 'non' });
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

describe('« Les petites prières » coupées en deux', () => {
	const [COURTES, PARTICULIERES] = [cleDuChoix('courtes'), cleDuChoix('particulieres')];
	it('décocher l’une garde l’autre, pour qui avait les deux', async () => {
		await ch.choisirNiveau('tout');
		await ch.cocher(choix('courtes'), false);
		expect(await dites()).toEqual({ [CLE_TEMPS]: 'tout', [COURTES]: 'non', [PARTICULIERES]: 'oui' });
		await ch.choisirNiveau('tout');
		await ch.cocher(choix('particulieres'), false);
		expect(await dites()).toEqual({ [CLE_TEMPS]: 'tout', [PARTICULIERES]: 'non' });
	});
	it('un compte réglé avant la coupure revient tel quel, dans un sens comme dans l’autre, et rien ne s’y ajoute', async () => {
		const le = '2027-01-01T10:00:00.000Z';
		const compte = { date: le, vu: true, etape: 7, reponses: { [CLE_TEMPS]: { v: 'plus', le }, [COURTES]: { v: 'non', le } } };
		const neuf = { date: le, reponses: {} };
		for (const p of [rep.fusionnerReponses(compte, neuf), rep.fusionnerReponses(neuf, compte), rep.fusionnerReponses(compte, compte)]) {
			expect(p?.reponses).toEqual(compte.reponses);
			expect(rep.reponsesDuJour(p, '2027-01-03')).toEqual({ [CLE_TEMPS]: 'plus', [COURTES]: 'non' });
		}
		expect(await dites()).toEqual({});
	});
});

describe('chaque jour garde ce qui valait alors', () => {
	const jour = (n: number) => new Date(2027, 0, n, 12);
	const le = (n: number) => `2027-01-${String(n).padStart(2, '0')}`;
	it('une app neuve : les quatre jusqu’au temps choisi, puis un temps après l’autre', async () => {
		stockage.set('seuil-depart', 'quatre');
		const { aEcrire } = await import('./choix.ts');
		await rep.repondreTout(aEcrire('tout'), true, jour(13));
		stockage.set('seuil-habituel', 'supererogatoria');
		await rep.repondreTout(aEcrire('plus'), true, jour(15));
		stockage.set('seuil-habituel', 'pia');
		const p = await rep.lireReponses();
		expect(rep.reponsesDuJour(p, le(12))).toEqual(ECARTES.essentiel);
		expect(rep.reponsesDuJour(p, le(14))).toEqual({ [CLE_TEMPS]: 'tout' });
		expect(rep.reponsesDuJour(p, le(15))).toEqual({ ...ECARTES.plus, [CLE_TEMPS]: 'plus' });
	});
	it('un temps choisi avant la mise à jour vaut encore pour les jours passés', async () => {
		stockage.set('seuil-habituel', 'pia');
		await ch.choisirNiveau('tout');
		const p = await rep.lireReponses();
		expect(rep.reponsesDuJour(p, '2026-12-20')).toEqual({ [CLE_TEMPS]: 'plus' });
		expect(rep.reponsesDuJour(p, '2099-01-01')).toEqual({ [CLE_TEMPS]: 'tout' });
	});
	it('qui avait déjà l’app, sans rien choisir : rien ne se dit à sa place', () => {
		expect(rep.reponsesDuJour(undefined, le(5))).toBeUndefined();
	});
	it('deux appareils hors ligne : le dernier temps l’emporte en entier, même « Tout »', async () => {
		const { aEcrire } = await import('./choix.ts');
		await rep.repondreTout(aEcrire('essentiel'), true, new Date(2027, 0, 5, 10, 0));
		const telephone = await rep.lireReponses();
		await db.meta.clear();
		await rep.repondreTout(aEcrire('tout'), true, new Date(2027, 0, 5, 10, 5));
		const tablette = await rep.lireReponses();
		for (const p of [rep.fusionnerReponses(telephone, tablette), rep.fusionnerReponses(tablette, telephone)])
			expect(rep.reponsesDu(p, le(6))).toEqual({ [CLE_TEMPS]: 'tout' });
	});
});
