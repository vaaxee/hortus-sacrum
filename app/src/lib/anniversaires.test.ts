import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { actionsDeGraces, memoireDuDefunt, nomDuDefunt, prieresPour } from './anniversaires.ts';

const ids = (profil?: string, dits?: Set<string>) => actionsDeGraces(profil, dits).map(([id]) => id);

describe('actions de grâces proposées aux anniversaires du profil', () => {
	it('baptême : les promesses et le Te Deum ; rien pour un saint patron', () => {
		expect(ids('bapteme')).toEqual(['thesaurisons:au-christ-roi', 'paroissien:te-deum']);
		expect(ids('patron')).toEqual([]);
	});
	it('ce que la journée dit déjà n’est pas proposé ; les cérémonies du baptême ont leur page', () => {
		const dits = new Set(['paroissien:te-deum', 'eudes1906:elevation-promesses-du-bapteme']);
		expect(ids('bapteme', dits)).toEqual([]);
		expect(ids('confirmation', dits)).toEqual(['thesaurisons:action-de-graces']);
		expect(ids('ceremonies-bapteme')).toEqual([]);
	});
});

describe('défunts', () => {
	it('le temps passé est juste, et rien ne se montre avant la mort', () => {
		expect(memoireDuDefunt({ annee: 2021 }, 2027)).toBe('anniversaire de sa mort, il y a 6 ans');
		expect(memoireDuDefunt({ annee: 2026 }, 2027)).toBe('anniversaire de sa mort, il y a 1 an');
		expect(memoireDuDefunt({ annee: 2027 }, 2027)).toBe('sa mort');
		expect(memoireDuDefunt({ annee: 2027 }, 2026)).toBeNull();
		expect(memoireDuDefunt({}, 2027)).toBe('anniversaire de sa mort');
		expect(nomDuDefunt({ titre: '† Jeanne' })).toBe('Jeanne');
	});
	it('les prières proposées sont livrées, et pour eux seuls ; aucune action de grâces', () => {
		const livrees = JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf8')).pieces.map(
			(p: { id: string }) => p.id
		);
		for (const [id] of prieresPour('defunt')) expect(livrees).toContain(id);
		expect(prieresPour('bapteme')).toEqual([]);
		expect(ids('defunt')).toEqual([]);
	});
});
