/** L'exercice de saint Jean Eudes en heures. Naissances et dates inventées. */
import { describe, expect, it } from 'vitest';
import {
	anneeDeJesus,
	anneeEnCours,
	anneesVecues,
	basculerPause,
	enPause,
	finDe,
	heures,
	nuits,
	type Exercice
} from './recollection-heures.ts';
import { META_APPAREIL } from './sync-reglages.ts';

const a = (j: number, h: number, m = 0) => new Date(2027, 7, j, h, m);
const base = (annees: number): Exercice => ({ debut: a(14, 8).toISOString(), annees, coucher: '22:00', lever: '06:00', pauses: [] });

describe('une heure par année', () => {
	it('années entières vécues', () => {
		expect(anneesVecues('1950-08-15', '2027-08-14')).toBe(76);
		expect(anneesVecues('1950-08-15', '2027-08-15')).toBe(77);
		for (const n of [undefined, '', '2027-08-01', '2030-01-01', '1800-01-01']) expect(anneesVecues(n, '2027-08-14'), n).toBeUndefined();
	});

	it('au-delà de trente-quatre ans, la vie glorieuse', () => {
		expect(anneeDeJesus(34)).toEqual({ annee: 34, glorieuse: false });
		expect(anneeDeJesus(35)).toEqual({ annee: 1, glorieuse: true });
	});

	it('la nuit compte, offerte en un seul bloc', () => {
		const e = base(40);
		const hs = heures(e, a(14, 8));
		expect(hs).toHaveLength(40);
		expect(hs[0].debut).toEqual(a(14, 8));
		expect(hs[39].debut).toEqual(a(15, 23));
		expect(finDe(e, a(14, 8))).toEqual(a(16, 0));
		expect(nuits(hs).map((n) => [n.de, n.a])).toEqual([
			[15, 22],
			[39, 40]
		]);
	});

	it('avant, pendant, après', () => {
		const e = base(3);
		expect(anneeEnCours(e, a(14, 7))).toBe(0);
		expect(anneeEnCours(e, a(14, 8))).toBe(1);
		expect(anneeEnCours(e, a(14, 10, 59))).toBe(3);
		expect(anneeEnCours(e, a(14, 11))).toBeUndefined();
	});

	it('une pause repousse la suite, sans rien faire perdre', () => {
		let e = basculerPause(base(3), a(14, 9, 30));
		expect(enPause(e)).toBe(true);
		expect(anneeEnCours(e, a(14, 20))).toBe(2);
		e = basculerPause(e, a(14, 20));
		expect(enPause(e)).toBe(false);
		expect(anneeEnCours(e, a(14, 20, 29))).toBe(2);
		expect(anneeEnCours(e, a(14, 20, 30))).toBe(3);
		expect(finDe(e, a(14, 20))).toEqual(a(14, 21, 30));
	});

	it('la naissance et l’exercice restent sur l’appareil', () => {
		for (const cle of ['recollection-naissance', 'recollection-heures']) expect([...META_APPAREIL]).toContain(cle);
	});
});
