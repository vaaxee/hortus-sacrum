import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { oeuvresDesRayons, rayons, sousTitre, titreCourt, type Ligne } from './galerie-devotions.ts';
import { selonDirection, type DonneesIllustrations } from './illustrations.ts';
import { etat } from './pratiques.ts';
import { CALENDRIER, PLAN, TEXTES } from './programme/donnees-de-test.ts';
import type { Pratique } from './types.ts';

const DONNEES = JSON.parse(
	readFileSync(new URL('../../../data/programme/illustrations.json', import.meta.url), 'utf-8')
) as DonneesIllustrations;
const p = (id: string, mois: number, titre = id): Pratique =>
	({ id, titre, textes: [], regle: { genre: 'dates', dates: [`2027-${String(mois).padStart(2, '0')}-10`] } }) as unknown as Pratique;
const ligne = (id: string, date: string, plus: Partial<Ligne['e']> = {}): Ligne => ({
	p: p(id, 1),
	e: { serie: [], faites: 0, manquees: [], phase: 'a_venir', prochaine: { date, rang: 0, total: 0 }, ...plus } as Ligne['e']
});

describe('rayons des dévotions', () => {
	it('les trois plus proches, puis par mois sur trois mois ; deux années, une seule fois', () => {
		const r = rayons(
			[
				ligne('plan:2026:a', '2026-12-04'),
				ligne('plan:2026:b', '2026-12-05'),
				ligne('plan:2027:a', '2026-12-06'),
				ligne('c', '2026-12-08'),
				ligne('d', '2026-12-31'),
				ligne('e', '2027-02-28'),
				ligne('f', '2027-03-01')
			],
			'2026-12-01'
		);
		expect(r.moment.map((l) => l.p.id)).toEqual(['plan:2026:a', 'plan:2026:b', 'c']);
		expect(r.mois.map(([m, l]) => [m, l.map((x) => x.p.id)])).toEqual([
			['2026-12', ['d']],
			['2027-02', ['e']]
		]);
	});
	it('les titres se lisent sans abréviation', () => {
		expect(titreCourt('Premier mercredi : S. Joseph')).toBe('Premier mercredi, saint Joseph');
		expect(titreCourt('Sept samedis de N.-D. de la Merci')).toBe('Sept samedis de Notre-Dame de la Merci');
		expect(titreCourt('Neuvaine à S. Louis-Marie (28 avr.)')).toBe('Neuvaine à saint Louis-Marie');
	});
	it('le compte ne paraît que commencé ; rien n’est dit manqué', () => {
		const serie = Array(9).fill({});
		const j = '2027-01-01';
		expect(sousTitre(ligne('a', j), j)).toBe('aujourd’hui');
		expect(sousTitre(ligne('a', '2027-02-01', { serie } as never), j)).toBe('1er février');
		expect(sousTitre(ligne('a', '2027-02-05', { serie, faites: 2, manquees: [{}] } as never), j)).toBe('5 février · 2 sur 9');
		expect(sousTitre(ligne('a', '2027-02-05', { serie, phase: 'non_commencee' } as never), j)).toBe('5 février');
	});
	it('le plan livré : chaque titre sans abréviation ; chaque rayon a ses œuvres, sans reprise, dans les trois directions', () => {
		for (const x of PLAN) expect(titreCourt(x.titre), x.titre).not.toMatch(/\bS\.|Ste\b|N\.-D|[(;:]/);
		for (const jour of ['2026-12-01', '2027-01-01', '2027-05-15', '2027-09-20']) {
			const j = CALENDRIER.find((x) => x.date === jour)!;
			const ls = PLAN.map((x) => ({ p: x, e: etat(x, jour, new Set()) }))
				.filter((l) => l.e.prochaine)
				.sort((a, b) => a.e.prochaine!.date.localeCompare(b.e.prochaine!.date));
			const r = rayons(ls, jour);
			const montrees = [...r.moment, ...r.mois.flatMap(([, l]) => l)];
			expect(r.moment.length, jour).toBe(3);
			for (const da of ['latine', 'grecque', 'francaise'] as const) {
				const o = [...oeuvresDesRayons(selonDirection(DONNEES, da), j, montrees, [...TEXTES.values()]).values()];
				expect(o.every(Boolean), `${da} ${jour}`).toBe(true);
				expect(new Set(o).size, `${da} ${jour}`).toBe(o.length);
			}
		}
	});
});
