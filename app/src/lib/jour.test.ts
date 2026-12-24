import { describe, expect, it } from 'vitest';
import { avancer, delai, etatInitial } from './jour.ts';

const a = (j: number, h: number, m = 0) => new Date(2026, 11, j, h, m);

describe('jour courant (app restée ouverte)', () => {
	it('fermée la nuit, elle est au lendemain au retour, pages de prière comprises', () => {
		const e = avancer(etatInitial(a(26, 21, 50)), a(27, 7, 20), true);
		expect(e).toMatchObject({ jour: '2026-12-27', reprise: '2026-12-27', version: 1 });
	});
	it('à minuit en pleine prière, le jour change et la prière commencée garde le sien', () => {
		let e = avancer(etatInitial(a(26, 23, 50)), a(26, 23, 59), true);
		e = avancer(e, a(27, 0, 0), false);
		expect(e).toMatchObject({ jour: '2026-12-27', reprise: '2026-12-26', version: 0 });
		// l'écran se verrouille un moment, puis elle reprend
		e = avancer(e, a(27, 0, 40), true);
		expect(e.reprise).toBe('2026-12-26');
		// puis la nuit
		expect(avancer(e, a(27, 6, 30), true)).toMatchObject({ reprise: '2026-12-27', version: 1 });
	});
	it('sans changement de jour, une longue absence ne change rien', () => {
		expect(avancer(etatInitial(a(26, 8)), a(26, 18), true)).toMatchObject({ reprise: '2026-12-26', version: 0 });
	});
	it('allumée toute la nuit sans un geste, elle change aussi', () => {
		let e = etatInitial(a(26, 23, 30));
		for (let m = 31; m < 60 + 95; m++) e = avancer(e, a(26, 23, m), false);
		expect(e).toMatchObject({ jour: '2026-12-27', reprise: '2026-12-27', version: 1 });
	});
	it('vérifie à minuit, et au plus tard dans la minute', () => {
		expect(delai(a(26, 12))).toBe(60_000);
		expect(delai(new Date(2026, 11, 26, 23, 59, 50))).toBe(10_000);
	});
});
