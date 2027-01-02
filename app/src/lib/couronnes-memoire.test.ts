import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';
import { memoireDesJours, type JoursParCle } from './couronnes-memoire.ts';
import { HebdoDB } from './db.ts';
import type { Coche } from './types.ts';

let n = 0;
const ouvrir = async () => {
	const base = new HebdoDB(`memoire-${++n}`);
	await base.open();
	return { base, lire: memoireDesJours(base.coches, (c) => c.elementId) };
};
const coche = (elementId: string, date: string, rang = 0) => ({ elementId, date, rang, horodatage: '' }) as Coche;
const clair = (m: JoursParCle) =>
	Object.fromEntries([...m].map(([k, j]) => [k, [...j.keys()].sort()] as const).filter(([, j]) => j.length));
const jour = (i: number) => new Date(Date.UTC(2020, 0, 1) + i * 864e5).toISOString().slice(0, 10);
/** Ce que la base contient vraiment : la mémoire doit toujours dire la même chose. */
async function verite(base: HebdoDB) {
	const o: Record<string, Set<string>> = {};
	for (const c of await base.coches.toArray()) (o[c.elementId] ??= new Set()).add(c.date);
	return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].sort()]));
}

describe('mémoire des jours', () => {
	it('lit la table une seule fois, puis la seule ligne cochée', async () => {
		const { base, lire } = await ouvrir();
		await base.coches.bulkAdd(Array.from({ length: 2500 }, (_, i) => coche(`l${i % 3}`, jour(i))));
		expect(clair(await lire())).toEqual(await verite(base));
		const tout = vi.spyOn(base.coches, 'where');
		const ligne = vi.spyOn(base.coches, 'bulkGet');
		await base.coches.add(coche('l0', '2030-01-01'));
		expect((await lire()).get('l0')!.has('2030-01-01')).toBe(true);
		await lire();
		expect(tout).not.toHaveBeenCalled();
		expect(ligne).toHaveBeenCalledTimes(1);
		expect(ligne.mock.calls[0][0]).toHaveLength(1);
	});
	it('une coche ôtée ôte le jour, mais seulement avec la dernière du jour', async () => {
		const { base, lire } = await ouvrir();
		const [a, b] = await base.coches.bulkAdd([coche('angelus', jour(1), 0), coche('angelus', jour(1), 1)], { allKeys: true });
		await lire();
		await base.coches.delete(a);
		expect(clair(await lire())).toEqual({ angelus: [jour(1)] });
		await base.coches.delete(b);
		expect(clair(await lire())).toEqual({});
		await base.coches.bulkAdd([coche('angelus', jour(2)), coche('angelus', jour(2))]);
		await lire();
		await base.coches
			.where('[date+elementId]')
			.equals([jour(2), 'angelus'])
			.delete();
		expect(clair(await lire())).toEqual({});
	});
	it('ce qui s’écrit pendant la première lecture n’est pas perdu', async () => {
		const { base, lire } = await ouvrir();
		await base.coches.bulkAdd(Array.from({ length: 3500 }, (_, i) => coche('l', jour(i))));
		const lecture = lire();
		await base.coches.delete(1);
		await base.coches.add(coche('tard', jour(1)));
		await lecture;
		expect(clair(await lire())).toEqual(await verite(base));
	});
	it('sauvegarde remise avec les mêmes numéros, table vidée, arrivée en nombre', async () => {
		const { base, lire } = await ouvrir();
		await base.coches.bulkAdd(Array.from({ length: 1200 }, (_, i) => coche('avant', jour(i))));
		await lire();
		await base.transaction('rw', base.coches, async () => {
			await base.coches.filter(() => true).delete();
			await base.coches.bulkPut(Array.from({ length: 30 }, (_, i) => ({ id: i + 1, ...coche('sauvegarde', jour(i)) })));
		});
		expect(clair(await lire())).toEqual(await verite(base));
		await base.coches.clear();
		expect(clair(await lire())).toEqual({});
		await base.coches.bulkAdd(Array.from({ length: 1700 }, (_, i) => coche(`autre${i % 7}`, jour(i))));
		expect(clair(await lire())).toEqual(await verite(base));
	});
	it('une écriture annulée ne laisse rien', async () => {
		const { base, lire } = await ouvrir();
		await base.coches.add(coche('l', jour(1)));
		await lire();
		await base
			.transaction('rw', base.coches, async () => {
				await base.coches.add(coche('annulee', jour(2)));
				throw new Error('annulée');
			})
			.catch(() => {});
		expect(clair(await lire())).toEqual({ l: [jour(1)] });
	});
	it('une lecture qui échoue se refait à la demande suivante', async () => {
		const { base, lire } = await ouvrir();
		await base.coches.add(coche('l', jour(1)));
		vi.spyOn(base.coches, 'where').mockImplementationOnce(() => {
			throw new Error('base occupée');
		});
		await expect(lire()).rejects.toThrow('base occupée');
		expect(clair(await lire())).toEqual({ l: [jour(1)] });
	});
	it('mille gestes au hasard (graine fixe) : la mémoire suit toujours la base', async () => {
		const { base, lire } = await ouvrir();
		let g = 7;
		const al = (k: number) => (g = (g * 1103515245 + 12345) % 2147483648) % k;
		for (let i = 0; i < 1000; i++) {
			const [e, d] = [`l${al(5)}`, jour(al(20))];
			if (al(3)) await base.coches.add(coche(e, d));
			else await base.coches.where('[date+elementId]').equals([d, e]).delete();
			if (!al(10)) expect(clair(await lire())).toEqual(await verite(base));
		}
		expect(clair(await lire())).toEqual(await verite(base));
	});
});
