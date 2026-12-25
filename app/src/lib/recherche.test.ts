import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nu } from './markup.ts';
import { chercher, extrait, motsDe, normaliser, preparer } from './recherche.ts';
import type { Texte } from './types.ts';

const { pieces } = JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf-8')) as { pieces: Texte[] };
const fiches = preparer(pieces);
const ids = (q: string) => chercher(fiches, q).map((r) => r.t.id);

describe('saisie', () => {
	it('accents, ligatures, apostrophes, tirets et majuscules ne comptent pas', () => {
		expect(normaliser('Sacré-Cœur')).toBe('sacre coeur');
		expect(normaliser("  L’humilité, d'Æterne ")).toBe('l humilite d aeterne');
	});
	it('les mots de liaison s’effacent devant les autres, mais restent s’ils sont seuls', () => {
		expect(motsDe('litanies de l’humilité')).toEqual(['litanies', 'humilite']);
		expect(motsDe('de la')).toEqual(['de', 'la']);
		expect(motsDe(' ’ ')).toEqual([]);
	});
});

describe('bibliothèque livrée', () => {
	it('« sacré coeur », « Sacré-Cœur » et « SACRE COEUR » trouvent les mêmes prières', () => {
		const a = ids('sacré coeur');
		expect(a.length).toBeGreaterThan(50);
		expect(ids('Sacré-Cœur')).toEqual(a);
		expect(ids('SACRE COEUR')).toEqual(a);
	});
	it('un auteur : toutes les prières de M. Olier', () => {
		const siennes = pieces.filter((p) => p.source.ouvrage.includes('Olier')).map((p) => p.id);
		expect(siennes.length).toBeGreaterThan(20);
		expect(ids('olier')).toEqual(expect.arrayContaining(siennes));
	});
	it.each(['litanies de l’humilité', "litanies de l'humilité", 'litanies humilité', 'humilité litanies'])(
		'%s : la prière vient en tête',
		(q) => {
			expect(chercher(fiches, q)[0].t.titre).toMatch(/litanies.*humilité/i);
		}
	);
	it('les titres d’abord, puis l’ouvrage, puis le texte', () => {
		const lieux = chercher(fiches, 'humilité').map((r) => r.lieu);
		const rang = { titre: 0, ouvrage: 1, texte: 2 };
		expect(new Set(lieux).size).toBeGreaterThan(1);
		expect(lieux).toEqual([...lieux].sort((a, b) => rang[a] - rang[b]));
	});
	it('rien pour une saisie vide ou un mot absent', () => {
		expect(ids('')).toEqual([]);
		expect(ids('zzzz')).toEqual([]);
	});
});

describe('extrait', () => {
	it('recopie le texte tel quel et marque le mot trouvé', () => {
		for (const r of chercher(fiches, 'miséricorde')
			.filter((x) => x.lieu === 'texte')
			.slice(0, 40)) {
			const e = extrait(r.t, 'misericorde')!;
			expect(e.some((m) => m.trouve && normaliser(m.s).startsWith('misericorde'))).toBe(true);
			const copie = e
				.map((m) => m.s)
				.join('')
				.replace(/^… | …$/g, '');
			expect([r.t.corps, r.t.latin, r.t.usage].some((c) => nu(c).replace(/\s+/g, ' ').includes(copie))).toBe(true);
		}
	});
	it('les ligatures ne décalent pas la marque', () => {
		const e = extrait({ usage: '', corps: 'Ô Cœur, sœur *Œuvre* du cœur', latin: '' }, 'oeuvre')!;
		expect(e.filter((m) => m.trouve).map((m) => m.s)).toEqual(['Œuvre']);
	});
	it('null si le texte ne contient pas le mot', () => {
		expect(extrait({ usage: '', corps: 'Ave', latin: '' }, 'olier')).toBeNull();
	});
});
