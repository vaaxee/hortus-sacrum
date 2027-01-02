import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	chapitresDe,
	enClairChapitre,
	fusionnerMarques,
	passagesDe,
	rangDuPassage,
	ROMAINS,
	voisinsDe,
	type IndexLivres,
	type Livre
} from './livres.ts';

/** Grande bibliothèque : données livrées fidèles au texte relu, table et chapitres d'accord, marque-pages et passage du jour. */
const dossier = new URL('../../../data/livres/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, dossier), 'utf8')) as T;
const index = lire<IndexLivres>('index.json');
const livres = index.livres.map((f) => ({ f, l: lire<Livre>(`${f.id}.json`) }));

describe('grande bibliothèque : données', () => {
	it('les fichiers livrés sont ceux que le texte relu donne', () => {
		const script = new URL('../../../engine/livres/assembler.py', import.meta.url).pathname;
		expect(execFileSync('python3', [script, '--verifier'], { encoding: 'utf8' })).toContain('aucun');
	});
	it('chaque livre dit son édition, et la table répond aux chapitres', () => {
		for (const { f, l } of livres) {
			expect(f.source.edition, f.id).toMatch(/\d{4}/);
			expect(f.source.url, f.id).toMatch(/^https:\/\/archive\.org\//);
			expect(l.chapitres.map((c) => c.cle)).toEqual(chapitresDe(f).map((c) => c.cle));
			for (const p of f.parties) {
				const numeros = p.chapitres.flatMap((c) => c.numero ?? []);
				expect(numeros, `${f.id}, ${p.titre}`).toEqual(numeros.map((_, i) => i + 1));
			}
		}
	});
	it('aucun chapitre vide, aucune trace de la relecture, pages dans l’ordre', () => {
		for (const { f, l } of livres) {
			let page = 0;
			for (const c of l.chapitres) {
				const ou = `${f.id} ${c.cle}`;
				for (const t of [c.corps, c.reflexion ?? 'x']) {
					expect(t.length, ou).toBeGreaterThan(0);
					expect(t, ou).not.toMatch(/\[\?\]|[{}|@_]|>>|(?<!\p{L})\p{L}+-\s|[^\S\n]{2,}|'/u);
					for (const p of t.split('\n\n')) expect((p.match(/\*/g) ?? []).length % 2, `${ou} : ${p.slice(0, 60)}`).toBe(0);
				}
				expect(c.pages[0], ou).toBeGreaterThanOrEqual(page);
				expect(c.pages[1], ou).toBeGreaterThanOrEqual(c.pages[0]);
				page = c.pages[1];
			}
		}
	});
	it('l’Imitation a ses quatre livres : 25, 12, 59 et 18 chapitres', () => {
		expect(index.livres.find((f) => f.id === 'imitation')!.parties.map((p) => p.chapitres.filter((c) => c.numero).length)).toEqual([
			25, 12, 59, 18
		]);
	});
	it('l’Introduction à la vie dévote : deux pièces en tête, puis 24, 21, 41, 15 et 18 chapitres ; un chapitre par jour', () => {
		const { f, l } = livres.find((x) => x.f.id === 'introduction-vie-devote')!;
		expect(f.parties.map((p) => p.chapitres.length)).toEqual([2, 24, 21, 41, 15, 18]);
		expect(passagesDe(l)).toHaveLength(l.chapitres.length);
		expect(enClairChapitre(f, 'avant-a2')).toBe('En tête du livre, préface');
	});
	it('le Combat spirituel, en troisième : l’avertissement, 66 chapitres, puis la Paix de l’âme (15) et deux prières', () => {
		expect(index.livres.map((f) => f.id)).toEqual(['imitation', 'introduction-vie-devote', 'combat-spirituel']);
		const { f, l } = livres[2];
		expect(f.parties.map((p) => p.chapitres.length)).toEqual([1, 66, 17]);
		expect(passagesDe(l)).toHaveLength(l.chapitres.length);
	});
});

describe('grande bibliothèque : lecture', () => {
	const { f, l } = livres[0];
	it('chapitre voisin, nom en clair, chiffres romains', () => {
		const c = chapitresDe(f);
		expect(voisinsDe(f, c[0].cle)).toEqual({ avant: undefined, apres: c[1] });
		expect(voisinsDe(f, 'absent')).toEqual({});
		expect(enClairChapitre(f, 'III-59')).toBe('Livre troisième, chapitre LIX');
		expect([4, 9, 14, 40, 59].map(ROMAINS)).toEqual(['IV', 'IX', 'XIV', 'XL', 'LIX']);
	});
	it('les passages se suivent sans rien perdre ni ajouter', () => {
		const p = passagesDe(l);
		for (const c of l.chapitres)
			expect(
				p
					.filter((x) => x.cle === c.cle)
					.map((x) => x.corps)
					.join('\n\n')
			).toBe(c.corps);
		for (const x of p) expect(x.corps, `${x.cle} : intertitre sans son texte`).not.toMatch(/(^|\n)### [^\n]*$/);
	});
	it('un passage par jour depuis le choix, puis le livre recommence', () => {
		expect(rangDuPassage('2027-01-01', '2027-01-01', 300)).toBe(0);
		expect(rangDuPassage('2027-01-01', '2027-03-28', 300)).toBe(86);
		expect(rangDuPassage('2027-01-01', '2027-10-28', 300)).toBe(0);
		// un jour d'avant le choix, ouvert depuis le calendrier
		expect(rangDuPassage('2027-01-01', '2026-12-31', 300)).toBe(299);
	});
	it('marque-pages de deux appareils : le plus récent de chaque livre', () => {
		const m = (cle: string, le: string) => ({ cle, le });
		expect(
			fusionnerMarques(
				{ imitation: m('I-2', '2027-01-02T08:00:00Z'), combat: m('a', '2027-01-01T08:00:00Z') },
				{ imitation: m('I-1', '2027-01-01T08:00:00Z'), introduction: m('b', '2027-01-03T08:00:00Z') }
			)
		).toEqual({
			imitation: m('I-2', '2027-01-02T08:00:00Z'),
			combat: m('a', '2027-01-01T08:00:00Z'),
			introduction: m('b', '2027-01-03T08:00:00Z')
		});
	});
});
