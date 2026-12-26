import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avecInitiale, oeuvresDesSouffles, souffles } from './aeration.ts';
import type { DonneesIllustrations } from './illustrations.ts';
import { contenuDe } from './programme/bilan.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';

const D = JSON.parse(readFileSync(new URL('../../../data/programme/illustrations.json', import.meta.url), 'utf-8')) as DonneesIllustrations;
const lire = (f: string) => JSON.parse(readFileSync(new URL(`../../../data/prieres/${f}`, import.meta.url), 'utf-8'));
const titres = new Map<string, string>(
	[lire('sources.json'), lire('jardin.json')]
		.flatMap((x) => (x.prieres ?? x) as { id: string; titre: string }[])
		.map((t) => [t.id, t.titre])
);
const ligneDu = (date: string, id: string) =>
	journee(PROGRAMME, { jour: CALENDRIER.find((j) => j.date === date)!, pratiques: PLAN, corps }).lignes.find((l) => l.id === id)!;

describe('aérer une page de plusieurs prières', () => {
	it('toute l’année : jamais avant la première prière, jamais deux fois la même œuvre, ni celle de la tête', () => {
		for (const jour of CALENDRIER.filter((_, i) => i % 3 === 0)) {
			for (const l of journee(PROGRAMME, { jour, pratiques: PLAN, corps }).lignes) {
				const s = l.sections;
				const ou = souffles(s, (k) => contenuDe(s[k], corps).length);
				const premier = s.findIndex((x) => x.genre === 'texte');
				for (const [k, x] of ou) {
					expect(k, `${jour.date} ${l.id}`).toBeGreaterThan(premier);
					expect(x.texte === undefined || x.texte >= k).toBe(true);
				}
				const tete = D.oeuvres[0];
				const o = [
					...oeuvresDesSouffles(
						D,
						s,
						ou,
						(x) => x.titre ?? titres.get(x.texte!) ?? '',
						() => [],
						jour,
						tete,
						false
					).values()
				];
				expect(new Set(o).size).toBe(o.length);
				expect(o).not.toContain(tete);
				expect(
					oeuvresDesSouffles(
						D,
						s,
						ou,
						(x) => x.titre ?? titres.get(x.texte!) ?? '',
						() => [],
						jour,
						tete,
						true
					).size
				).toBeLessThanOrEqual(3);
			}
		}
	});
	it('chapelet : pas de respiration aux prières redites après chaque dizaine', () => {
		const s = ligneDu('2026-12-29', 'prog:chapelet').sections;
		for (const x of souffles(s, (k) => contenuDe(s[k], corps).length).values())
			expect(x.texte === undefined ? 'prog:chapelet' : s[x.texte].origine).toBe('prog:chapelet');
	});
	it('l’initiale va au premier paragraphe qui se prie, sans changer un mot', () => {
		const h =
			'<p><span class="rub">Le matin.</span></p><p class="verset">℣. A</p><p lang="la">Salve, Regina, mater misericordiæ, vita, dulcedo et spes nostra, salve.</p><p>Ainsi</p>';
		const r = avecInitiale(h);
		expect(r).toContain('<p class="incipit" lang="la">Salve');
		const nu = (x: string) => x.replace(/<[^>]+>/g, '');
		expect(nu(r)).toBe(nu(h));
	});
});
