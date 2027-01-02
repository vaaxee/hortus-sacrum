import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { oeuvresDesPortes, oeuvresDesPrieres, PORTES, pourCeMoment, repondALaPorte } from './galerie-prieres.ts';
import { selonDirection, type DonneesIllustrations } from './illustrations.ts';
import { partieDe } from './parties.ts';
import { CALENDRIER, CLASSEMENTS, CYCLES, TEXTES } from './programme/donnees-de-test.ts';

const lire = (f: string) => readFileSync(new URL(`../../../data/programme/${f}`, import.meta.url), 'utf-8');
const DONNEES = JSON.parse(lire('illustrations.json')) as DonneesIllustrations;
const HEURES = [8, 15, 21];
const textes = [...TEXTES.values()];

describe('les portes', () => {
	it('dix au plus, chacune ouvre quelque chose, et ne nomme que des parties qui existent', () => {
		expect(PORTES.length).toBeLessThanOrEqual(10);
		const parties = new Set(textes.map(partieDe));
		for (const p of PORTES) {
			expect(p.parties?.filter((x) => !parties.has(x)) ?? [], p.id).toEqual([]);
			expect(textes.filter((t) => repondALaPorte(t, p, CLASSEMENTS[t.id])).length, p.id).toBeGreaterThan(10);
		}
	});
	it('une dimension seulement devinée n’ouvre pas de porte ; l’auteur entre parenthèses non plus', () => {
		const saints = PORTES.find((p) => p.id === 'les-saints')!;
		const t = { id: 'x', titre: 'Élévation (à saint Bruno)', partie: 'Autre', corps: 'Par tous les saints et les anges.' };
		expect(repondALaPorte(t as never, saints)).toBe(false);
		expect(repondALaPorte({ ...t, dimensions: { objet: ['saints'] } } as never, saints)).toBe(true);
	});
});

describe('pour ce moment', () => {
	const programme = lire('programme.json');
	it('toute l’année : deux ou trois prières livrées, distinctes, jamais une du programme', () => {
		const vues = new Set<string>();
		for (const j of CALENDRIER)
			for (const h of HEURES) {
				const l = pourCeMoment(j, h, CYCLES);
				expect(l.length, j.date).toBeGreaterThanOrEqual(2);
				expect(l.length, j.date).toBeLessThanOrEqual(3);
				expect(new Set(l.map((p) => p.id)).size, j.date).toBe(l.length);
				expect(pourCeMoment(j, h, CYCLES)).toEqual(l);
				for (const p of l) {
					expect(p.pourquoi, `${j.date} ${p.id}`).not.toBe('');
					vues.add(p.id);
				}
			}
		for (const id of vues) {
			expect(TEXTES.has(id), id).toBe(true);
			expect(programme.includes(`"${id}"`), id).toBe(false);
		}
	});
	it('dit ce qui la fait venir', () => {
		const de = (date: string, h: number) =>
			pourCeMoment(
				CALENDRIER.find((j) => j.date === date)!,
				h,
				CYCLES
			).map((p) => p.pourquoi);
		expect(de('2027-01-16', 8)).toEqual(['pour ce matin', 'samedi, la sainte Vierge', 'mois du saint Nom de Jésus']);
		expect(de('2027-03-02', 21)[2]).toBe('Carême');
		expect(de('2027-03-19', 15)[1]).toBe('pour la fête');
		expect(pourCeMoment({ date: '2027-01-16' }, 8, null).map((p) => p.pourquoi)).toEqual(['pour ce matin']);
	});
});

describe('les œuvres', () => {
	it('dans chaque direction, toute l’année : une par arche, jamais deux fois la même ; un tableau hors du style grec', () => {
		for (const direction of ['latine', 'francaise', 'grecque'] as const) {
			const d = selonDirection(DONNEES, direction);
			const portes = oeuvresDesPortes(d);
			for (const [id, o] of portes) expect(o, `${direction} ${id}`).toBeTruthy();
			for (const j of CALENDRIER.filter((_, i) => i % 3 === 0)) {
				const prieres = pourCeMoment(j, 8, CYCLES).map((p) => ({ t: TEXTES.get(p.id)!, objets: p.objets }));
				const toutes = [...portes.values(), ...oeuvresDesPrieres(d, j, prieres, portes.values()).values()];
				expect(toutes.filter((o) => !o).length, `${direction} ${j.date}`).toBe(0);
				expect(new Set(toutes.map((o) => o!.id)).size).toBe(toutes.length);
				if (direction !== 'grecque') expect(toutes.every((o) => o!.classique)).toBe(true);
			}
		}
	});
});
