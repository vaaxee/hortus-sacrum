import { describe, expect, it } from 'vitest';
import { resteALivrer } from './seed.ts';

describe('resteALivrer : ne relire un lot que s’il apporte quelque chose', () => {
	const manifeste = { a: 0, b: 2 };
	it('non, quand tout est livré et corrigé', () => {
		expect(resteALivrer(manifeste, ['a', 'b'], { b: 2 })).toEqual([]);
	});
	it('oui, au premier lancement ou sur une base vidée', () => {
		expect(resteALivrer(manifeste, [], {})).toEqual(['a', 'b']);
	});
	it('oui, quand un texte nouveau est livré', () => {
		expect(resteALivrer({ ...manifeste, c: 0 }, ['a', 'b'], { b: 2 })).toEqual(['c']);
	});
	it('oui, quand une révision n’est pas appliquée (sauvegarde ancienne restaurée)', () => {
		expect(resteALivrer(manifeste, ['a', 'b'], { b: 1 })).toEqual(['b']);
	});
	it('non, pour un texte que l’app ne livre plus', () => {
		expect(resteALivrer({ a: 0 }, ['a', 'b'], { b: 2 })).toEqual([]);
	});
});
