import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classe, type Jour } from './calendrier.ts';
import { DESSINS, feteDuJour, habitDuJour, type DonneesHabits } from './habits.ts';

/** Habit propre des grandes fêtes (maquette) : la table livrée, évaluée sur le calendrier du moteur. */
const table = JSON.parse(readFileSync(new URL('../../../data/programme/habits.json', import.meta.url), 'utf-8')) as DonneesHabits;
const dossier = new URL('../../../data/calendar/', import.meta.url);
const annees = readdirSync(dossier)
	.filter((f) => f.endsWith('.json'))
	.map((f) => [f, JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[]] as const);

describe('table des habits', () => {
	it('dix-huit fêtes, chacune une fois ; trois sont dessinées', () => {
		expect(table.habits).toHaveLength(18);
		expect(new Set(table.habits.map((h) => h.id)).size).toBe(18);
		expect(table.habits.filter((h) => h.dessin).map((h) => h.dessin)).toEqual([...DESSINS]);
	});
	it('chaque fête est trouvée une fois par année liturgique, et une seule fête par jour', () => {
		for (const [f, jours] of annees) {
			for (const h of table.habits) expect([f, h.id, jours.filter((j) => feteDuJour(table, j)?.id === h.id).length]).toEqual([f, h.id, 1]);
			expect(jours.filter((j) => feteDuJour(table, j))).toHaveLength(18);
		}
	});
	it('douze fêtes de 1re classe et six de 2e classe, d’après le calendrier', () => {
		const [, jours] = annees.find(([f]) => f === '2026-2027.json')!;
		const rangs = jours.filter((j) => feteDuJour(table, j)).map((j) => classe(j.rang));
		expect(rangs.filter((c) => c === 1)).toHaveLength(12);
		expect(rangs.filter((c) => c === 2)).toHaveLength(6);
	});
});

describe('habitDuJour', () => {
	const [, jours] = annees.find(([f]) => f === '2026-2027.json')!;
	const du = (date: string) => jours.find((j) => j.date === date)!;
	it('Noël, Pâques, l’Assomption portent leur habit ; les autres jours, aucun', () => {
		expect(habitDuJour(table, du('2026-12-25'))).toBe('noel');
		expect(habitDuJour(table, du('2027-03-28'))).toBe('paques');
		expect(habitDuJour(table, du('2027-08-15'))).toBe('assomption');
		expect(jours.filter((j) => habitDuJour(table, j))).toHaveLength(3);
	});
	it('une fête de la table qui n’est pas encore dessinée garde l’ornement de sa solennité', () => {
		expect(feteDuJour(table, du('2027-01-06'))?.id).toBe('epiphanie');
		expect(habitDuJour(table, du('2027-01-06'))).toBeNull();
	});
	it('suit le calendrier, non la date : saint Joseph transféré au lundi 20 mars 2028', () => {
		const [, a] = annees.find(([f]) => f === '2027-2028.json')!;
		expect(
			feteDuJour(
				table,
				a.find((j) => j.date === '2028-03-19')!
			)
		).toBeUndefined();
		expect(
			feteDuJour(
				table,
				a.find((j) => j.date === '2028-03-20')!
			)?.id
		).toBe('saint-joseph');
	});
	it('se désactive : sans habit, rien n’est posé', () => {
		expect(habitDuJour(table, du('2026-12-25'), false)).toBeNull();
	});
	it('garde l’habit pendant une octave quand la table le dit', () => {
		const avec: DonneesHabits = {
			habits: table.habits.map((h) =>
				h.id === 'paques' ? { ...h, octave: { code_tempora: ['Pasc0-1', 'Pasc0-2', 'Pasc0-3', 'Pasc0-4', 'Pasc0-5', 'Pasc0-6'] } } : h
			)
		};
		expect(jours.filter((j) => habitDuJour(avec, j) === 'paques').map((j) => j.date)).toEqual([
			'2027-03-28',
			'2027-03-29',
			'2027-03-30',
			'2027-03-31',
			'2027-04-01',
			'2027-04-02',
			'2027-04-03'
		]);
	});
});
