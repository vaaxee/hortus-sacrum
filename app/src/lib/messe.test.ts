/** La messe du dimanche : chaque dimanche livré a son épître et son évangile, et chaque passage est dans la Bible de l'app. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { LIVRES, lireRef, type Livre } from './ecriture.ts';
import { dimancheDe, estSamedi, lecturesDe, livresAVenir, type DonneesMesse } from './messe.ts';

const json = <T>(f: string) => JSON.parse(readFileSync(`../data/${f}`, 'utf-8')) as T;
const donnees = json<DonneesMesse>('messe/lectures.json');
const dimanches = readdirSync('../data/calendar')
	.flatMap((f) => json<Jour[]>(`calendar/${f}`))
	.filter((j) => j.jour === 'dimanche');

describe('la messe du dimanche', () => {
	it('tous les dimanches ont leurs deux lectures', () => {
		expect(dimanches.length).toBeGreaterThan(300);
		expect(
			dimanches
				.filter((j) => {
					const l = lecturesDe(donnees, j);
					return !l?.epitre.length || !l.evangile.length;
				})
				.map((j) => j.date)
		).toEqual([]);
	});

	it('tous les versets annoncés existent, en français et en latin', () => {
		const livres = new Map<string, Livre>();
		const fautes: string[] = [];
		for (const s of new Set(Object.values(donnees.messes).flatMap((m) => [...m.epitre, ...m.evangile]))) {
			const r = lireRef(s);
			if (!r?.de) {
				fautes.push(`${s} : référence`);
				continue;
			}
			const id = LIVRES[r.livre].id;
			if (!livres.has(id)) livres.set(id, json<Livre>(`ecriture/${id}.json`));
			for (const [langue, lieu] of [
				['fr', r],
				['la', r.la ?? r]
			] as const) {
				const c = livres.get(id)!.chapitres.find((x) => x.n === lieu.chapitre);
				for (let v = lieu.de!; v <= lieu.a!; v++) if (!c?.[langue].some(([n]) => n === v)) fautes.push(`${s} : ${langue} ${v}`);
			}
		}
		expect(fautes).toEqual([]);
	});

	it('la fête qui prend le dimanche donne ses lectures', () => {
		const de = (date: string) =>
			lecturesDe(
				donnees,
				dimanches.find((j) => j.date === date)!
			);
		expect(de('2027-02-21')).toEqual({ epitre: ['1 Th 4, 1-7'], evangile: ['Mt 17, 1-9'] });
		expect(de('2027-08-15')?.evangile).toEqual(['Lc 1, 41-50']);
		// Saints Pierre et Paul : « Tu es Petrus », que DO donne par le commun des Souverains Pontifes
		expect(de('2031-06-29')).toEqual({ epitre: ['Ac 12, 1-11'], evangile: ['Mt 16, 13-19'] });
		// Maternité de la Sainte Vierge : l'Ecclésiastique n'a pas les mêmes numéros dans Crampon et dans la Vulgate
		expect(de('2026-10-11')?.epitre).toEqual(['Si 24, 17-21 | 24, 23-31']);
	});

	it('un dimanche pris par une fête de France a les lectures de cette fête', () => {
		const fautes: string[] = [];
		for (const f of readdirSync('../data/calendar-france')) {
			const { jours } = json<{ jours: Record<string, Partial<Jour>> }>(`calendar-france/${f}`);
			for (const j of dimanches) {
				const l = lecturesDe(donnees, { ...j, ...jours[j.date] });
				if (!l?.epitre.length || !l.evangile.length) fautes.push(j.date);
			}
			if (jours['2027-10-03'])
				expect(lecturesDe(donnees, { ...dimanches[0], ...jours['2027-10-03'] })).toEqual({
					epitre: ['Is 66, 12-14'],
					evangile: ['Mt 18, 1-4']
				});
		}
		expect(fautes).toEqual([]);
	});

	it('les livres des huit semaines à venir, dimanche après dimanche, même à cheval sur deux années', async () => {
		const lire = (async (u: string) => new Response(readFileSync(`..${u}`))) as typeof fetch;
		for (const date of ['2026-10-20', '2026-11-28', '2027-01-01', '2027-11-27']) {
			const livres = await livresAVenir(date, lire);
			const attendus = dimanches
				.filter((j) => j.date >= date)
				.sort((a, b) => (a.date < b.date ? -1 : 1))
				.slice(0, 8)
				.flatMap((j) => [...lecturesDe(donnees, j)!.epitre, ...lecturesDe(donnees, j)!.evangile])
				.map((x) => `/data/ecriture/${LIVRES[lireRef(x)!.livre].id}.json`);
			expect(livres, date).toEqual(expect.arrayContaining(attendus));
			expect(livres[0], date).toBe(attendus[0]);
			expect(livres.length, date).toBeLessThan(25);
		}
	});

	it('le dimanche d’une date', () => {
		expect(dimancheDe('2027-02-20')).toBe('2027-02-21');
		expect(dimancheDe('2027-02-21')).toBe('2027-02-21');
		expect(dimancheDe('2027-12-27')).toBe('2028-01-02');
		expect([estSamedi('2027-02-20'), estSamedi('2027-02-21')]).toEqual([true, false]);
	});
});
