import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { poserDate } from './dates-profil.ts';
import { db } from './db.ts';

beforeEach(async () => {
	await db.fetes.clear();
	await db.versions.clear();
});
const lignes = async () => (await db.fetes.toArray()).filter((f) => !f.supprimeLe).map((f) => [f.profil, f.jour, f.mois, f.annee]);

it('le jour, le mois et l’année tapés d’un trait : une seule ligne par sacrement', async () => {
	await Promise.all([
		poserDate('confirmation', { jour: 7, mois: 6 }),
		poserDate('confirmation', { jour: 7, mois: 6, annee: 1997 }),
		poserDate('confirmation', { jour: 7, mois: 6, annee: 1998 }),
		poserDate('bapteme', { jour: 20, mois: 5 })
	]);
	expect((await lignes()).sort()).toEqual([
		['bapteme', 20, 5, undefined],
		['confirmation', 7, 6, 1998]
	]);
});

it('une date ôtée aussitôt ne laisse rien', async () => {
	await Promise.all([poserDate('confirmation', { jour: 7, mois: 6 }), poserDate('confirmation', null)]);
	expect(await lignes()).toEqual([]);
});
