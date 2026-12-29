import { describe, expect, it } from 'vitest';
import { DIRECTIONS, lireDirection } from './apparence.ts';

describe('direction artistique enregistrée ou synchronisée', () => {
	it('chaque direction livrée est reconnue', () => {
		expect([...DIRECTIONS]).toEqual(['latine', 'grecque', 'francaise']);
		for (const d of DIRECTIONS) expect(lireDirection(d)).toBe(d);
	});
	it('absente ou inconnue (valeur d’une version plus récente) : celle d’aujourd’hui, la latine', () => {
		for (const v of [null, undefined, '', 'gothique', 3]) expect(lireDirection(v)).toBe('latine');
	});
});
