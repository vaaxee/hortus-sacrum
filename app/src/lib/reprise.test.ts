import { beforeEach, describe, expect, it, vi } from 'vitest';
import { garderPlace, oublierPlace, placeDe, valable, type Place } from './reprise.ts';

const le = (h: string) => new Date(h);
const place = (date: string, vu: string): Place => ({
	date,
	section: '3:x',
	bloc: 2,
	part: 0.5,
	nom: 'Offrande de la journée',
	voir: null,
	vuLe: le(vu).getTime()
});

beforeEach(() => {
	const m = new Map<string, string>();
	vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) });
});

describe('place de lecture', () => {
	it('se retrouve le même jour, même longtemps après', () => {
		const p = place('2026-12-24', '2026-12-24T07:00:00');
		garderPlace('matin', p, le('2026-12-24T07:00:00'));
		expect(placeDe('matin', '2026-12-24', le('2026-12-24T18:00:00'))).toEqual(p);
		expect(placeDe('soir', '2026-12-24', le('2026-12-24T18:00:00'))).toBeNull();
	});
	it('ne passe pas à la page d’un autre jour', () => {
		garderPlace('matin', place('2026-12-24', '2026-12-24T07:00:00'), le('2026-12-24T07:00:00'));
		expect(placeDe('matin', '2026-12-25', le('2026-12-24T08:00:00'))).toBeNull();
	});
	it('passé minuit, vaut encore jusqu’à deux heures d’absence, puis s’oublie', () => {
		const p = place('2026-12-24', '2026-12-24T23:50:00');
		expect(valable(p, le('2026-12-25T00:30:00'))).toBe(true);
		expect(valable(p, le('2026-12-25T01:50:00'))).toBe(false);
	});
	it('s’efface quand la pratique est faite', () => {
		garderPlace('matin', place('2026-12-24', '2026-12-24T07:00:00'), le('2026-12-24T07:00:00'));
		oublierPlace('matin');
		expect(placeDe('matin', '2026-12-24', le('2026-12-24T07:01:00'))).toBeNull();
	});
	it('les places des jours passés ne s’accumulent pas', () => {
		garderPlace('matin', place('2026-12-23', '2026-12-23T07:00:00'), le('2026-12-23T07:00:00'));
		garderPlace('soir', place('2026-12-24', '2026-12-24T21:00:00'), le('2026-12-24T21:00:00'));
		expect(Object.keys(JSON.parse(localStorage.getItem('reprise-lecture')!))).toEqual(['soir']);
	});
	it('un stockage illisible ne casse rien', () => {
		localStorage.setItem('reprise-lecture', '{');
		expect(placeDe('matin', '2026-12-24')).toBeNull();
	});
});
