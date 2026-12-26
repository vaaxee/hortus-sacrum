import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avecInitiale, oeuvresDesSouffles, souffles } from './aeration.ts';
import type { DonneesIllustrations } from './illustrations.ts';
import { contenuDe } from './programme/bilan.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';
import type { SectionResolue } from './programme/types.ts';

const lire = (f: string) => JSON.parse(readFileSync(new URL(`../../../data/${f}`, import.meta.url), 'utf-8'));
const D = lire('programme/illustrations.json') as DonneesIllustrations;
const titres = new Map(
	[lire('prieres/sources.json'), lire('prieres/jardin.json')]
		.flatMap((x) => (x.prieres ?? x) as { id: string; titre: string }[])
		.map((t) => [t.id, t.titre])
);
const titreDe = (s: SectionResolue) => s.titre ?? titres.get(s.texte!) ?? '';
const longueurs = (s: SectionResolue[]) => (k: number) => contenuDe(s[k], corps).length;
const lignes = (date: string) => journee(PROGRAMME, { jour: CALENDRIER.find((j) => j.date === date)!, pratiques: PLAN, corps }).lignes;

describe('aérer une page de plusieurs prières', () => {
	it('toute l’année : jamais avant la première prière ; trois œuvres au plus, aux grandes frontières, toutes différentes', () => {
		for (const jour of CALENDRIER.filter((_, i) => i % 3 === 0)) {
			for (const { id, sections: s } of journee(PROGRAMME, { jour, pratiques: PLAN, corps }).lignes) {
				const ou = souffles(s, longueurs(s));
				const premier = s.findIndex((x) => x.genre === 'texte');
				for (const [k, x] of ou) {
					expect(k, `${jour.date} ${id}`).toBeGreaterThan(premier);
					if (x.texte !== undefined) expect(x.texte).toBeGreaterThanOrEqual(k);
				}
				const sans = oeuvresDesSouffles(D, s, ou, titreDe, () => [], jour, null);
				// la même page, avec l'une de ces œuvres en tête : elle ne revient pas dessous
				const tete = [...sans.values()][0] ?? null;
				for (const o of [sans, oeuvresDesSouffles(D, s, ou, titreDe, () => [], jour, tete)]) {
					expect(o.size).toBeLessThanOrEqual(3);
					expect(new Set(o.values()).size).toBe(o.size);
					for (const k of o.keys()) expect(ou.get(k)!.force).toBe('grande');
				}
				if (tete) expect([...oeuvresDesSouffles(D, s, ou, titreDe, () => [], jour, tete).values()]).not.toContain(tete);
			}
		}
	});
	it('même date, mêmes œuvres', () => {
		const { sections: s } = lignes('2026-12-29').find((l) => l.id === 'prog:priere-du-matin')!;
		const jour = CALENDRIER.find((j) => j.date === '2026-12-29')!;
		const o = () => [...oeuvresDesSouffles(D, s, souffles(s, longueurs(s)), titreDe, () => [], jour, null)].map(([k, x]) => [k, x.id]);
		expect(o().length).toBeGreaterThan(0);
		expect(o()).toEqual(o());
	});
	it('chaque partie s’ouvre par une respiration ; entre deux petites, il y a de quoi lire', () => {
		for (const { sections: s } of lignes('2026-12-29')) {
			const ou = souffles(s, longueurs(s));
			const parties = s.flatMap((x, k) => (x.genre === 'partie' && s[k + 1]?.genre !== 'partie' && k > 0 ? [k] : []));
			const premier = s.findIndex((x) => x.genre === 'texte');
			for (const k of parties) if (k > premier && k < s.length - 1) expect(ou.get(k)?.force).toBe('grande');
			let depuis = Infinity;
			s.forEach((x, k) => {
				const o = ou.get(k);
				if (o?.force === 'petite') expect(depuis).toBeGreaterThanOrEqual(350);
				if (o) depuis = 0;
				depuis += x.genre === 'texte' && !x.depliable ? longueurs(s)(k) : x.genre === 'champ' || x.genre === 'examen' ? 700 : 0;
			});
		}
	});
	it('ni entre deux morceaux d’un même texte, ni à une prière redite', () => {
		const t = (texte: string, origine = 'hote'): SectionResolue => ({ genre: 'texte', texte, origine });
		const long = () => 900;
		expect(souffles([t('a'), t('a'), t('b')], long)).toEqual(new Map([[2, { force: 'grande', texte: 2 }]]));
		expect(souffles([t('a'), t('x', 'invite'), t('a'), t('x', 'invite')], long).size).toBe(0);
	});
	it('l’initiale va au premier paragraphe qui se prie, sans changer un mot', () => {
		const h =
			'<p><span class="rub">Le matin.</span></p><p class="verset">℣. A</p><p lang="la">Salve, Regina, mater misericordiæ, vita, dulcedo et spes nostra, salve.</p><p>Ainsi</p>';
		const r = avecInitiale(h);
		expect(r).toContain('<p class="incipit" lang="la">Salve');
		expect(avecInitiale('<p>Je vous salue, Marie, Fille bien-aimée de Dieu le Père.</p>')).toContain('"incipit queue"');
		const nu = (x: string) => x.replace(/<[^>]+>/g, '');
		expect(nu(r)).toBe(nu(h));
		expect(avecInitiale('<p>O Crux, ave, spes unica.<br />Je vous salue, ô Croix</p>')).not.toContain('incipit');
	});
});
