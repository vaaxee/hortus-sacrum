import { describe, expect, it } from 'vitest';
import { resteALivrer } from './seed.ts';

describe('resteALivrer : relire sources.json seulement s’il apporte quelque chose', () => {
	const manifeste = { a: 0, b: 2 };
	it('non, quand tout est livré et corrigé', () => {
		expect(resteALivrer(manifeste, ['a', 'b'], { b: 2 })).toBe(false);
	});
	it('oui, au premier lancement ou sur une base vidée', () => {
		expect(resteALivrer(manifeste, [], {})).toBe(true);
	});
	it('oui, quand un texte nouveau est livré', () => {
		expect(resteALivrer({ ...manifeste, c: 0 }, ['a', 'b'], { b: 2 })).toBe(true);
	});
	it('oui, quand une révision n’est pas appliquée (sauvegarde ancienne restaurée)', () => {
		expect(resteALivrer(manifeste, ['a', 'b'], { b: 1 })).toBe(true);
	});
	it('non, pour un texte que l’app ne livre plus', () => {
		expect(resteALivrer({ a: 0 }, ['a', 'b'], { b: 2 })).toBe(false);
	});
});
