import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { apparier, genreDe, paragraphes } from './regard.ts';

interface Piece {
	id: string;
	corps: string;
	latin?: string;
}
const { pieces } = JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf8')) as { pieces: Piece[] };
const bilingues = pieces.filter((p): p is Piece & { latin: string } => !!p.latin?.trim());
const piece = (id: string) => bilingues.find((p) => p.id === id)!;
const paires = (id: string) => apparier(piece(id).corps, piece(id).latin)!;
/** Ces textes n'ont pas le même contenu dans les deux langues : le latin entier, puis le français. */
const SANS_REGARD = [
	'lefebvre1870:priere-sainte-gertrude-ave-candidum',
	'thesaurisons:trois-gloria-privileges-de-marie',
	'heuresnoailles1762:itineraire'
];

describe('le latin en regard du français', () => {
	it('garde chaque mot des deux langues, dans l’ordre', () => {
		expect(bilingues.length).toBeGreaterThan(100);
		for (const p of bilingues) {
			const b = apparier(p.corps, p.latin);
			if (!b) continue;
			expect(b.map((x) => x.fr).join('\n\n'), p.id).toBe(paragraphes(p.corps).join('\n\n'));
			expect(
				b.flatMap((x) => x.la ?? []),
				p.id
			).toEqual(paragraphes(p.latin));
		}
	});

	it('n’apparie pas les textes dont les langues ne se répondent pas', () => {
		expect(bilingues.filter((p) => !apparier(p.corps, p.latin)).map((p) => p.id)).toEqual(SANS_REGARD);
	});

	it('met un titre devant un titre, et un verset devant un verset', () => {
		for (const p of bilingues)
			for (const b of apparier(p.corps, p.latin) ?? []) {
				if (!b.la || b.genre === genreDe(b.la)) continue;
				// seul écart : le livre oublie le ℟. du latin
				expect([b.la, b.fr]).toEqual(['Deo gratias.', '℟. Rendons grâces à Dieu.']);
			}
	});

	it('même suite de paragraphes : chacun répond au sien', () => {
		for (const p of bilingues) {
			const fr = paragraphes(p.corps),
				la = paragraphes(p.latin);
			if (fr.length !== la.length || fr.some((f, i) => genreDe(f) !== genreDe(la[i]))) continue;
			if (SANS_REGARD.includes(p.id)) continue;
			expect(
				apparier(p.corps, p.latin)!.map((b) => b.la),
				p.id
			).toEqual(la);
		}
	});

	it('les textes que l’ancienne règle appariait mal, ou pas du tout', () => {
		const vis = (id: string) => paires(id).flatMap((b) => (b.la ? [[b.la.slice(0, 22), b.fr.slice(0, 24)]] : []));
		expect(vis('jahenny:scapulaire-benediction-protection')).toEqual([['O Crux, ave, spes unic', 'O Crux, ave, spes unica.']]);
		expect(vis('picard1873:acte-d-offrande-sacre-coeur')).toEqual([['*O Cor Jesu, amoris vi', 'O cœur de Jésus, victime']]);
		const litanies = paires('xavier1880:litanies-saint-francois-xavier');
		expect(litanies[1].la).toMatch(/^Kyrie, eleison/);
		expect(litanies[1].fr).toMatch(/^Seigneur, ayez pitié de nous/);
		expect(litanies.at(-1)!.la).toBeUndefined();
		expect(vis('weber:alma-redemptoris').map(([la]) => la)).toHaveLength(5);
		const cordon = paires('hortus:cordon-sept-gloria').filter((b) => b.la);
		expect(cordon).toHaveLength(7);
		for (const b of cordon) expect(b.fr).toMatch(/priez pour nous\.\n\nGloire au Père/);
		expect(vis('boylesve1882:petit-chapelet-precieux-sang')).toHaveLength(3);
		// les notes du livre, en français seulement, restent seules
		for (const id of ['janvier:petit-office-saint-nom-de-dieu', 'saintnom1899:petit-office-saint-nom-de-jesus'])
			for (const b of paires(id)) if (!b.la) expect(b.fr, id).toMatch(/^\*[^*]+\*$/);
	});

	it('refuse un latin trop long ou trop court pour son français', () => {
		expect(apparier('Une phrase.', 'Una sententia. '.repeat(30))).toBeNull();
		expect(apparier('Une phrase.\n\nUne autre.', 'Una.\n\nAltera.\n\nTertia.')).toBeNull();
		expect(apparier('Une phrase.', '')).toBeNull();
	});
});
