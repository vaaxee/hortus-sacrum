import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { estLatin, langueDuLatin, nettoyer, nu, rendre, rendreLecture } from './markup';

describe('rendre', () => {
	it('échappe le HTML et rend le balisage', () => {
		const h = rendre('[r]Rubrique.[/r]\n\n℣. Verset <b>\n℟. *Répons*');
		expect(h).toContain('<span class="rub">Rubrique.</span>');
		expect(h).toContain('&lt;b&gt;');
		expect(h).toContain('<span class="vr">℣.</span>');
		expect(h).toContain('<em>Répons</em>');
	});

	it('aucun signe seul au bord d’une ligne : espaces insécables au rendu, posées seulement où il y en a une', () => {
		expect(rendre('« Venez ; voyez : *quoi* ? » dit-il, oui! Deus: noster')).toBe(
			'<p>«\u00a0Venez\u00a0; voyez\u00a0: <em>quoi</em>\u00a0?\u00a0» dit-il, oui! Deus: noster</p>'
		);
	});

	it('toutes les pièces livrées : les mêmes mots et signes, l’espace insécable mise à part', () => {
		const { pieces } = JSON.parse(readFileSync(join(process.cwd(), '../data/prieres/sources.json'), 'utf-8')) as {
			pieces: { id: string; corps: string }[];
		};
		const serre = (s: string) => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
		for (const p of pieces) {
			const h = rendre(p.corps);
			expect(h, p.id).not.toMatch(/ [;:!?»]|« /);
			const texte = h
				.replace(/<br>|<\/(?:p|h\d)>/g, '\n')
				.replace(/<[^>]+>/g, '')
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/&amp;/g, '&');
			expect(serre(texte), p.id).toBe(serre(nu(p.corps)));
		}
	});

	it('change un renvoi déclaré en lien, sans toucher au texte (décision du 2 déc.)', () => {
		const renvois = [{ expressions: ['psaume *De profundis*', 'psaume *De Profundis*'], texte: 'paroissien:de-profundis' }];
		const t = 'Ainsi soit-il.\n\n*Notre Père ; Je vous salue, Marie ;* psaume *De profundis*.';
		const h = rendre(t, renvois);
		expect(h).toBe(
			'<p>Ainsi soit-il.</p>\n<p><em>Notre Père\u00a0; Je vous salue, Marie\u00a0;</em> ' +
				'<a class="renvoi" href="/prieres/paroissien%3Ade-profundis">psaume <em>De profundis</em></a>.</p>'
		);
		// sans renvoi, le rendu est celui d'avant ; le lien n'ajoute ni n'ôte aucun mot
		expect(rendre(t)).toBe(h.replace(/<a [^>]*>|<\/a>/g, ''));
		expect(rendre('psaume *De Profundis* <b>', renvois)).toContain(
			'href="/prieres/paroissien%3Ade-profundis">psaume <em>De Profundis</em></a> &lt;b&gt;'
		);
		// une autre forme n'est pas liée (latin des offices : « De profundis clamavi »)
		expect(rendre('De profundis clamavi ad te, Domine', renvois)).not.toContain('<a');
	});
});

describe('nettoyer', () => {
	it('recolle les mots coupés et les lignes d’un paragraphe', () => {
		const brut =
			'Mon Dieu, je vous offre toutes les œuvres de cette jour-\nnée, dans l’intention de vous glorifier, de réparer mes\npéchés  et de satisfaire pour les âmes du purgatoire.';
		const { texte, rapport } = nettoyer(brut);
		expect(texte).toBe(
			'Mon Dieu, je vous offre toutes les œuvres de cette journée, dans l’intention de vous glorifier, de réparer mes péchés et de satisfaire pour les âmes du purgatoire.'
		);
		expect(rapport.length).toBeGreaterThan(0);
	});

	it('reconnaît ℣ et ℟ et garde une ligne par verset', () => {
		const { texte } = nettoyer(
			'V. Priez pour nous, sainte Mère de Dieu.\nR. Afin que nous devenions dignes\ndes promesses de Jésus-Christ.'
		);
		expect(texte).toBe('℣. Priez pour nous, sainte Mère de Dieu.\n℟. Afin que nous devenions dignes des promesses de Jésus-Christ.');
	});

	it('garde les vers et les litanies ligne à ligne', () => {
		const { texte } = nettoyer('Ave, maris stella,\nDei Mater alma,\natque semper Virgo,\nfelix cæli porta.');
		expect(texte.split('\n')).toHaveLength(4);
	});

	it('détache une ligne de titre collée au paragraphe', () => {
		const { texte } = nettoyer(
			'Essai de collage\nCeci est un texte d’essai, coupé en fin de li-\ngne comme dans un PDF, avec des retours parasites\nau milieu des phrases, sur plusieurs lignes.'
		);
		expect(texte.split('\n\n')[0]).toBe('Essai de collage');
	});

	it('un V. seul reste un chiffre romain', () => {
		const { texte } = nettoyer('V. Cinquième point de la liste.\nVI. Sixième point de la liste.');
		expect(texte).not.toContain('℣');
	});

	it('ne change aucun mot', () => {
		const brut = 'Ô Jésus ! vraie joie des Anges, Paradis de délices.';
		expect(nettoyer(brut).texte.replace(/\u00a0/g, ' ')).toBe(brut);
	});
});

describe('langue des paragraphes latins', () => {
	const pieces = (
		JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', '..', 'data', 'prieres', 'sources.json'), 'utf-8')) as {
			pieces: { id: string; corps: string; latin?: string }[];
		}
	).pieces;
	it('prière du matin : les six paragraphes latins, et eux seuls ; le texte ne change pas', () => {
		const corps = pieces.find((p) => p.id === 'paroissien:priere-du-matin')!.corps;
		const h = rendre(corps);
		const marque = langueDuLatin(h);
		const latins = [...marque.matchAll(/<p[^>]* lang="la">(\S+)/g)].map((m) => m[1].replace(/\W+$/, ''));
		expect(latins).toEqual(['Pater', 'Ave', 'Credo', 'Confiteor', 'Misereatur', 'Indulgentiam']);
		expect(marque.replaceAll(' lang="la"', '')).toBe(h);
	});
	it('Guéranger : les paragraphes latins sont marqués, et le texte ne change pas', () => {
		const vol = JSON.parse(
			readFileSync(join(import.meta.dirname, '..', '..', '..', 'data', 'recueils', 'gueranger', 'v01.json'), 'utf-8')
		) as { entrees: { corps: string }[] };
		let latins = 0;
		for (const { corps } of vol.entrees) {
			const h = rendreLecture(corps);
			latins += h.match(/ lang="la"/g)?.length ?? 0;
			expect(h.replaceAll(' lang="la"', '')).toBe(rendre(corps));
		}
		expect(latins).toBeGreaterThan(50);
	});
	it('Hamon : chaque note de bas de page est marquée, rien d’autre ne l’est, et le texte ne change pas', () => {
		const { entrees } = JSON.parse(
			readFileSync(join(import.meta.dirname, '..', '..', '..', 'data', 'recueils', 'hamon.json'), 'utf-8')
		) as { entrees: { corps: string }[] };
		expect(entrees).toHaveLength(443);
		for (const { corps } of entrees) {
			const [texte, notes] = corps.split('\n\n### Notes\n\n');
			const lignes = notes.split('\n\n');
			// numérotées de suite, chacune à son rang
			expect(lignes.map((l) => Number.parseInt(l, 10))).toEqual(lignes.map((_, k) => k + 1));
			const h = rendreLecture(corps);
			expect(h.match(/ class="note"/g)).toHaveLength(lignes.length);
			expect(rendreLecture(texte)).not.toContain('class="note"');
			expect(h.replaceAll(' class="note"', '').replaceAll(' lang="la"', '')).toBe(rendre(corps));
		}
	});
	it('un paragraphe français qui cite du latin reste français', () => {
		expect(estLatin(nu('Au commencement, il est bon de dire : *Domine Deus, da nobis pacem*'))).toBe(false);
	});
});
