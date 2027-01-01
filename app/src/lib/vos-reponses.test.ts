/**
 * Le rang dans la surcouche (`ReglageProgramme.rang`) : un seul champ, écrit par « Vos réponses » et par « Régler le
 * programme » ; la dernière écriture l'emporte, le retour au défaut ne touche à rien d'autre. Vraie base (IndexedDB en
 * mémoire).
 */
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const COURONNE = 'prog:petite-couronne';
let db: (typeof import('./db.ts'))['db'];
let vr: typeof import('./vos-reponses.ts');

beforeEach(async () => {
	Dexie.dependencies.indexedDB = new IDBFactory();
	Dexie.dependencies.IDBKeyRange = IDBKeyRange;
	const stockage = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => stockage.get(k) ?? null,
		setItem: (k: string, v: string) => void stockage.set(k, v),
		removeItem: (k: string) => void stockage.delete(k)
	});
	vi.resetModules();
	({ db } = await import('./db.ts'));
	vr = await import('./vos-reponses.ts');
});

describe('rang réglé par l’utilisateur', () => {
	it('s’écrit dans la surcouche, et le retour au défaut efface un réglage devenu vide', async () => {
		await vr.reglerRang(COURONNE, 'supererogatoria');
		expect((await db.programme.get(COURONNE))?.rang).toBe('supererogatoria');
		expect((await db.programme.get(COURONNE))?.modifieLe).toMatch(/^\d{4}-/);
		await vr.reglerRang(COURONNE);
		expect(await db.programme.get(COURONNE)).toBeUndefined();
	});
	it('le retour au défaut garde les autres réglages de la ligne', async () => {
		await db.programme.put({ id: COURONNE, duree: 12, heures: ['07:00'], modifieLe: '2026-12-01T00:00:00.000Z' });
		await vr.reglerRang(COURONNE, 'praecipua');
		expect(await db.programme.get(COURONNE)).toMatchObject({ duree: 12, heures: ['07:00'], rang: 'praecipua' });
		await vr.reglerRang(COURONNE);
		const r = await db.programme.get(COURONNE);
		expect(r).toMatchObject({ duree: 12, heures: ['07:00'] });
		expect(r && 'rang' in r).toBe(false);
	});
	it('« Vos réponses » et « Régler le programme » écrivent le même champ : la dernière écriture l’emporte', async () => {
		await vr.garderAvecLEssentiel(COURONNE, true);
		expect((await db.programme.get(COURONNE))?.rang).toBe('praecipua');
		await vr.reglerRang(COURONNE, 'supererogatoria');
		expect((await db.programme.get(COURONNE))?.rang).toBe('supererogatoria');
		await vr.garderAvecLEssentiel(COURONNE, true);
		expect((await db.programme.get(COURONNE))?.rang).toBe('praecipua');
		await vr.garderAvecLEssentiel(COURONNE, false);
		expect(await db.programme.get(COURONNE)).toBeUndefined();
	});
	it('quitter « ce que je choisis » ne retire que ce qui était gardé avec l’essentiel', async () => {
		await vr.reglerRang(COURONNE, 'praecipua');
		await vr.reglerRang('prog:brigitte', 'supererogatoria');
		await vr.reglerRang('prog:chapelet', 'pia');
		await vr.choisirTemps('tout');
		expect(await db.programme.get(COURONNE)).toBeUndefined();
		expect((await db.programme.get('prog:brigitte'))?.rang).toBe('supererogatoria');
		expect((await db.programme.get('prog:chapelet'))?.rang).toBe('pia');
	});
});

describe('une réponse écrite', () => {
	it('inchangée, garde sa date ; changée, la récollection garde ce qui valait avant', async () => {
		const { lireReponses, repondre } = await import('./reponses.ts');
		const dite = async (cle: string) => (await lireReponses())?.reponses[cle];
		const le = (j: string) => new Date(`${j}T10:00:00.000Z`);
		for (const cle of ['recollection-jour', 'scapulaire-carmel']) {
			await repondre(cle, '15', le('2027-01-02'));
			await repondre(cle, '15', le('2027-04-20'));
			expect(await dite(cle), cle).toEqual({ v: '15', le: '2027-01-02T10:00:00.000Z' });
			await repondre(cle, null, le('2027-05-20'));
		}
		expect(await dite('recollection-jour')).toEqual({
			v: '',
			le: '2027-05-20T10:00:00.000Z',
			avant: [{ v: '15', le: '2027-01-02T10:00:00.000Z' }]
		});
		expect(await dite('scapulaire-carmel')).toEqual({ v: '', le: '2027-05-20T10:00:00.000Z' });
	});
});
