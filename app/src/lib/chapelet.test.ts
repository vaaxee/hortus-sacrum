import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CADRE, garderGrain, grainDit, GRAINS, mystereDe, fruitDe, PARTS, PAS, pasDe } from './chapelet.ts';
import { rendre } from './markup.ts';

describe('les pas du chapelet', () => {
	it('cinq dizaines : un Notre Père, dix Je vous salue, un Gloire soit au Père', () => {
		const tous = Array.from({ length: PAS }, (_, n) => pasDe(n)!);
		for (let d = 0; d < 5; d++) {
			const p = tous.filter((x) => x.dizaine === d);
			expect(p.map((x) => x.genre)).toEqual(['pater', ...Array(10).fill('ave'), 'gloria']);
			expect(p.filter((x) => x.genre === 'ave').map((x) => x.rang)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
		}
		expect(pasDe(PAS)).toBeNull();
		expect(pasDe(-1)).toBeNull();
	});
	it('cinquante-cinq grains dans le cadre, sans se toucher, et un fil qui avance toujours', () => {
		expect(GRAINS).toHaveLength(55);
		expect(GRAINS.filter((g) => g.gros)).toHaveLength(5);
		GRAINS.forEach((g, i) => {
			expect(g.x > 8 && g.x < CADRE.l - 8 && g.y > 8 && g.y < CADRE.h - 8).toBe(true);
			expect(pasDe(g.pas)!.genre).toBe(g.gros ? 'pater' : 'ave');
			const s = GRAINS[(i + 1) % 55];
			expect(Math.hypot(s.x - g.x, s.y - g.y)).toBeGreaterThan(g.gros || s.gros ? 13 : 10);
		});
		expect(PARTS).toHaveLength(PAS + 1);
		for (let n = 1; n <= PAS; n++) expect(PARTS[n]).toBeGreaterThan(PARTS[n - 1]);
		expect(PARTS[PAS]).toBe(1);
	});
});

describe('le texte des mystères', () => {
	const pieces = JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf8')).pieces as {
		id: string;
		corps: string;
	}[];
	const corps = pieces.find((p) => p.id === 'montfort:methode-rosaire')!.corps;
	it('les quinze mystères se lisent dans la méthode de Montfort, mot pour mot', () => {
		const blocs = corps.split(/(?=^### )/m).filter((b) => b.startsWith('### '));
		const lus = blocs.map((b) => mystereDe(b.split(/^## /m)[0]));
		expect(lus).toHaveLength(15);
		for (const m of lus) {
			expect(m).not.toBeNull();
			expect(m!.offrande).toMatch(/^Nous vous offrons, Seigneur Jésus, cette /);
			expect(m!.fin).toMatch(/^Grâce du? Mystère|^Grâce du Mystère/);
			for (const t of [m!.titre, m!.offrande, m!.fin]) expect(corps).toContain(t);
			expect(rendre(m!.offrande)).toMatch(/^<p>/);
		}
	});
	it('le fruit de chaque mystère se sépare de sa prière, mot pour mot', () => {
		const manuel = pieces.find((p) => p.id === 'rosairevivant1841:fruits-des-quinze-mysteres')!.corps;
		const blocs = manuel.split(/^(?=## )/m).map((b) => b.slice(b.search(/\*Fruit d/)).trim());
		expect(blocs).toHaveLength(15);
		for (const b of blocs) {
			const f = fruitDe(b)!;
			expect(`${f.fruit}\n\n${f.priere}`).toBe(b);
			expect(f.priere).not.toMatch(/Fruit d/);
		}
	});
	it('une section sans mystère n’en donne pas', () => expect(mystereDe('## Dieu seul\n\nLoué soit')).toBeNull());
});

describe('la place gardée', () => {
	beforeEach(() => {
		const m = new Map<string, string>();
		vi.stubGlobal('localStorage', {
			getItem: (k: string) => m.get(k) ?? null,
			setItem: (k: string, v: string) => void m.set(k, v),
			removeItem: (k: string) => void m.delete(k)
		});
	});
	it('le même jour et les mêmes mystères seulement ; zéro l’efface', () => {
		const h = new Date('2026-12-24T10:00:00');
		garderGrain('2026-12-24', 'Mystères joyeux', 17, h);
		expect(grainDit('2026-12-24', 'Mystères joyeux', h)).toBe(17);
		expect(grainDit('2026-12-24', 'Mystères glorieux', h)).toBe(0);
		expect(grainDit('2026-12-25', 'Mystères joyeux', h)).toBe(0);
		// après minuit, deux heures d'absence au plus (règle de jour.ts)
		garderGrain('2026-12-24', 'Mystères joyeux', 17, new Date('2026-12-24T23:50:00'));
		expect(grainDit('2026-12-24', 'Mystères joyeux', new Date('2026-12-25T00:20:00'))).toBe(17);
		expect(grainDit('2026-12-24', 'Mystères joyeux', new Date('2026-12-25T07:00:00'))).toBe(0);
		garderGrain('2026-12-24', 'Mystères joyeux', 0, h);
		expect(grainDit('2026-12-24', 'Mystères joyeux', h)).toBe(0);
	});
});
