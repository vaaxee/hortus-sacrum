/** Préparer sa confession : seulement ce qui a été noté depuis la dernière. */
import { describe, expect, it } from 'vitest';
import type { CombatExamen } from './carnet.ts';
import { depuisLaConfession } from './confession.ts';

const combat = (id: string, debut: string, comptes: CombatExamen['comptes'], fin?: string): CombatExamen => ({
	id,
	examenId: `tronson:${id}`,
	questions: [],
	resolution: { livre: true },
	debut,
	...(fin ? { fin } : {}),
	comptes,
	creeLe: debut,
	modifieLe: debut
});
const ancien = combat('a', '2027-01-01', { '2027-01-10': { midi: 4, soir: 0 }, '2027-01-20': { midi: 1, soir: null } }, '2027-01-21');
const enCours = combat('b', '2027-01-21', { '2027-01-22': { midi: 2, soir: 1 }, '2027-01-23': { midi: null, soir: null } });

describe('depuis la dernière confession', () => {
	const vu = (derniere: string, tous = [ancien, enCours]) =>
		depuisLaConfession(tous, derniere, '2027-01-25').map((r) => [r.combat.id, r.fois, r.jours]);
	it('sans confession notée : le combat en cours', () => expect(vu('')).toEqual([['b', 3, 1]]));
	it('les combats finis depuis, sans ce qui précède', () =>
		expect(vu('2027-01-10')).toEqual([
			['b', 3, 1],
			['a', 1, 1]
		]));
	it('rien d’avant, rien de la corbeille', () => {
		expect(vu('2027-01-21')).toEqual([['b', 3, 1]]);
		expect(vu('', [{ ...enCours, supprimeLe: '2027-01-24' }])).toEqual([]);
	});
});
