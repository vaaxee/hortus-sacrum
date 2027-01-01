/** Le bouquet spirituel de Hamon : toujours les mots du livre, une phrase entière, la fin du sommaire. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tableDe } from '../../scripts/table-recueil.mjs';
import type { Recueil } from './meditations.ts';
import { bouquetDe, lendemainDe } from './oraison.ts';

const lire = (f: string) => JSON.parse(readFileSync(new URL(`../../../data/recueils/${f}.json`, import.meta.url), 'utf8')) as Recueil;
const HAMON = lire('hamon');

describe('bouquet spirituel', () => {
	it('de chaque sommaire, la fin mot pour mot, en phrase entière', () => {
		const sans: (string | null)[] = [];
		for (const { cle, sommaire = '' } of HAMON.entrees) {
			const b = bouquetDe(sommaire);
			expect(sommaire.endsWith(b), cle ?? '').toBe(true);
			expect(b, cle ?? '').toMatch(/^[«A-ZÀÉÈÊÔ]/);
			if (!b.includes('bouquet')) sans.push(cle);
			else expect(b.length, cle ?? '').toBeLessThan(900);
		}
		// le livre n'y nomme pas de bouquet : le sommaire entier
		expect(sans.sort()).toEqual(['D:05-03', 'T:Quadp3-3']);
	});
	it('« Ces paroles… » garde les paroles de la phrase d’avant', () => {
		expect(bouquetDe('Un. Résolution : « Aimer. » Ces paroles nous serviront de bouquet spirituel.')).toBe(
			'Résolution : « Aimer. » Ces paroles nous serviront de bouquet spirituel.'
		);
	});
	it('la table du livre suit le livre, rang par rang', () => {
		const cle = (r: Recueil) => r.entrees.map((e) => [e.cle, e.titre]);
		expect(cle(tableDe(HAMON) as Recueil)).toEqual(cle(HAMON));
		expect(JSON.stringify(tableDe(HAMON)).length).toBeLessThan(JSON.stringify(HAMON).length / 10);
	});
	it('le lendemain passe le mois et l’année', () => {
		expect(lendemainDe('2026-12-31')).toBe('2027-01-01');
		expect(lendemainDe('2027-02-28')).toBe('2027-03-01');
	});
});
