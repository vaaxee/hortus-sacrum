import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	ANGELIQUE,
	couronneDe,
	PETITE_COURONNE,
	CADRE,
	dessinDe,
	garderGrain,
	grainDit,
	GRAINS,
	mystereDe,
	fruitDe,
	PARTS,
	PAS,
	pasDe,
	pasDeLaForme,
	salutationsDe
} from './chapelet.ts';
import { pieceVersTexte, revisionsDuLivret, type Piece } from './livret.ts';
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

describe('la petite couronne (Montfort, Traité, Gaume, 1843, p. 204)', () => {
	const N = pasDeLaForme(PETITE_COURONNE);
	it('trois fois un Notre Père, quatre Je vous salue et un Gloire au Père', () => {
		const tous = Array.from({ length: N }, (_, n) => pasDe(n, PETITE_COURONNE)!);
		for (let g = 0; g < 3; g++)
			expect(tous.filter((x) => x.dizaine === g).map((x) => x.genre)).toEqual(['pater', 'ave', 'ave', 'ave', 'ave', 'gloria']);
		expect(tous).toHaveLength(18);
		expect(pasDe(N, PETITE_COURONNE)).toBeNull();
	});
	it('trois gros grains et douze étoiles, dans le cadre, et un fil qui avance toujours', () => {
		const { grains, part } = dessinDe(PETITE_COURONNE);
		expect(grains.filter((g) => g.gros)).toHaveLength(3);
		expect(grains.filter((g) => !g.gros)).toHaveLength(12);
		for (const g of grains) {
			expect(g.x > 10 && g.x < CADRE.l - 10 && g.y > 10 && g.y < CADRE.h - 10).toBe(true);
			expect(pasDe(g.pas, PETITE_COURONNE)!.genre).toBe(g.gros ? 'pater' : 'ave');
		}
		for (let n = 1; n <= N; n++) expect(part[n]).toBeGreaterThan(part[n - 1]);
	});
	it('les douze louanges se lisent dans le texte de Quérard, mot pour mot', () => {
		const pieces = JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf8')).pieces as {
			id: string;
			corps: string;
		}[];
		const { corps } = pieces.find((p) => p.id === 'querard1898:petite-couronne')!;
		const trois = corps
			.split(/^(?=## )/m)
			.filter((x) => /^## I/.test(x))
			.map((x) => couronneDe(x)!);
		expect(trois).toHaveLength(3);
		let n = 0;
		const refait = trois.map(
			(c, i) =>
				`## ${'I'.repeat(i + 1)} — Notre Père\n\n${c.louanges.map((x) => `### ${++n}. Je vous salue, Marie\n\n${x}`).join('\n\n')}\n\n${c.fin}`
		);
		expect(corps).toContain(refait.join('\n\n'));
		for (const c of trois) expect(c.fin).toBe('*Gloire au Père…*');
		expect(n).toBe(12);
		expect(couronneDe('## Oraison\n\nJe vous salue')).toBeNull();
	});
});

describe('le chapelet des saints Anges (Beringer 1925, t. I, n° 913)', () => {
	const N = pasDeLaForme(ANGELIQUE);
	it('neuf fois un Notre Père et trois Je vous salue, puis quatre Notre Père', () => {
		expect(N).toBe(40);
		const tous = Array.from({ length: N }, (_, n) => pasDe(n, ANGELIQUE)!);
		for (let g = 0; g < 9; g++) {
			const p = tous.filter((x) => x.dizaine === g);
			expect(p.map((x) => x.genre)).toEqual(['pater', 'ave', 'ave', 'ave']);
			expect(p.filter((x) => x.genre === 'ave').map((x) => x.rang)).toEqual([1, 2, 3]);
		}
		const fin = tous.filter((x) => x.queue);
		expect(fin.map((x) => [x.dizaine, x.genre, x.rang])).toEqual([1, 2, 3, 4].map((r) => [9, 'pater', r]));
		expect(pasDe(N, ANGELIQUE)).toBeNull();
	});
	it('quarante grains dans le cadre, treize gros, sans se toucher, un par pas, et un fil qui avance toujours', () => {
		const { grains, part } = dessinDe(ANGELIQUE);
		expect(grains).toHaveLength(40);
		expect(grains.filter((g) => g.gros)).toHaveLength(13);
		expect(grains.map((g) => g.pas)).toEqual(Array.from({ length: 40 }, (_, i) => i));
		grains.forEach((g, i) => {
			expect(g.x > 8 && g.x < CADRE.l - 8 && g.y > 8 && g.y < CADRE.h - 8).toBe(true);
			expect(pasDe(g.pas, ANGELIQUE)!.genre).toBe(g.gros ? 'pater' : 'ave');
			const s = grains[(i + 1) % 40];
			expect(Math.hypot(s.x - g.x, s.y - g.y)).toBeGreaterThan(g.gros || s.gros ? 13 : 10);
		});
		expect(part).toHaveLength(N + 1);
		for (let n = 1; n <= N; n++) expect(part[n]).toBeGreaterThan(part[n - 1]);
		expect(dessinDe(ANGELIQUE)).toBe(dessinDe(ANGELIQUE));
	});
	it('les neuf salutations se lisent dans le texte, mot pour mot, dans l’ordre des chœurs', () => {
		const livret = JSON.parse(readFileSync(new URL('../../../data/prieres/jardin.json', import.meta.url), 'utf8')).pieces as Piece[];
		const { corps } = pieceVersTexte(livret.find((p) => p.id === 'chapelet-de-saint-michel-archange')!);
		const salutations = salutationsDe(corps.slice(corps.indexOf('### 1. '), corps.indexOf('[r]On récite ensuite')));
		expect(salutations).toHaveLength(9);
		const choeurs = [
			'Séraphins',
			'Chérubins',
			'Trônes',
			'Dominations',
			'Puissances',
			'Vertus',
			'Principautés',
			'Archanges',
			'tous les Anges'
		];
		salutations.forEach((s, i) => {
			expect(s.titre).toMatch(new RegExp(`^${i + 1}\\. Un \\*Pater\\* et trois \\*Ave Maria\\* au \\*\\S+\\* chœur des anges\\.$`));
			expect(s.texte).toMatch(/^Par l’intercession de saint Michel et du chœur .* Ainsi soit-il\.$/);
			expect(s.texte).toContain(choeurs[i]);
			expect(corps).toContain(`### ${s.titre}\n\n${s.texte}`);
		});
		expect(salutationsDe('## Prière\n\nDieu tout-puissant')).toEqual([]);
	});
	it('le livret livre ce texte comme une révision : texte, source et usage, sans toucher à un texte modifié (seed.ts)', () => {
		const livret = JSON.parse(readFileSync(new URL('../../../data/prieres/jardin.json', import.meta.url), 'utf8')).pieces as Piece[];
		const r = revisionsDuLivret(livret).find((x) => x.id === 'jardin:chapelet-de-saint-michel-archange')!;
		expect(r.revision).toBe(1);
		expect(r.corps).toContain('### 1. Un *Pater* et trois *Ave Maria* au *premier* chœur des anges.');
		expect(r.source.ouvrage).toMatch(/Beringer, Les Indulgences.*1925, t\. I, n° 913, p\. 478-479/);
		expect(r.source.ouvrage).not.toMatch(/Raccolta/);
		expect(r.usage).toMatch(/^chaque jour, le matin/);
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
	it('le chapelet de saint Michel garde son propre compte, sans toucher à celui du chapelet', () => {
		const h = new Date('2026-12-28T10:00:00');
		garderGrain('2026-12-28', 'Mystères joyeux', 17, h);
		garderGrain('2026-12-28', 'Couronne angélique', 38, h, ANGELIQUE);
		expect(grainDit('2026-12-28', 'Mystères joyeux', h)).toBe(17);
		expect(grainDit('2026-12-28', 'Couronne angélique', h, ANGELIQUE)).toBe(38);
		garderGrain('2026-12-28', 'Couronne angélique', 99, h, ANGELIQUE);
		expect(grainDit('2026-12-28', 'Couronne angélique', h, ANGELIQUE)).toBe(40);
		garderGrain('2026-12-28', 'Couronne angélique', 0, h, ANGELIQUE);
		expect(grainDit('2026-12-28', 'Couronne angélique', h, ANGELIQUE)).toBe(0);
		expect(grainDit('2026-12-28', 'Mystères joyeux', h)).toBe(17);
	});
});
