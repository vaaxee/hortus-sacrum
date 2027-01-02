import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { galerieDeLecture } from './galerie-lecture.ts';
import { gravureDuJour, illustrationDuJour, selonDirection, type DonneesIllustrations } from './illustrations.ts';
import { CALENDRIER } from './programme/donnees-de-test.ts';

const DONNEES = JSON.parse(
	readFileSync(new URL('../../../data/programme/illustrations.json', import.meta.url), 'utf-8')
) as DonneesIllustrations;
const LIVRES = ['Mt', 'Mc', 'Lc', 'Jn'];

describe('galerie de Lecture', () => {
	it.each(['latine', 'grecque', 'francaise'] as const)('%s : chaque jour, une œuvre par arche, jamais deux fois la même', (da) => {
		const d = selonDirection(DONNEES, da);
		CALENDRIER.forEach((j, i) => {
			const g = galerieDeLecture(d, j, {
				evangile: { livre: LIVRES[i % 4], chapitre: (i % 16) + 1 },
				question: (i % 119) + 1,
				meditation: { recueil: 'hamon', cle: `T:${j.tempora}` },
				autres: ['lec:avent'],
				livres: ['imitation', 'introduction-vie-devote', 'combat-spirituel']
			});
			const o = Object.values(g);
			expect(o.every(Boolean), j.date).toBe(true);
			expect(new Set(o.map((x) => x!.id)).size, j.date).toBe(o.length);
			// jamais un autre auteur sur le livre de saint François de Sales
			expect(g['introduction-vie-devote']!.sujets, j.date).toContain('visitation');
			// le Combat spirituel : une peinture modelée, saint Michel ou Notre-Seigneur au jardin
			expect(g['combat-spirituel']!.classique, j.date).toBe(true);
			expect(
				g['combat-spirituel']!.sujets.some((x) => x === 'saint-michel' || x === 'agonie'),
				j.date
			).toBe(true);
			expect(g.evangile!.genre === 'gravure', j.date).toBe(!!gravureDuJour(d, j));
			expect(o.filter((x) => x!.genre === 'gravure').length, j.date).toBeLessThanOrEqual(1);
			const { saint, ...autres } = g;
			expect(saint, j.date).toBeTruthy();
			expect(Object.values(autres), j.date).not.toContain(illustrationDuJour(d, j));
		});
	});
});
