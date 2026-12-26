import { describe, expect, it } from 'vitest';
import { actionsDeGraces } from './anniversaires.ts';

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
