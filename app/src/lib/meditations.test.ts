import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { choisir, clesDuJour, entreesDuJour, rangParcours, recueilDuMois, type Recueil } from './meditations.ts';

const r: Recueil = {
	id: 'x',
	titre: '',
	auteur: '',
	editions: {},
	provenance: '',
	entrees: [
		{ cle: 'T:Adv1-5', titre: 'Règne de Jésus-Christ en nous', tome: 1, page: 18, corps: '' },
		{ cle: 'D:12-08', titre: 'Immaculée Conception', tome: 1, page: 409, corps: '' },
		{ cle: 'T:Adv2-2', titre: 'Décret du mode', tome: 1, page: 30, corps: '' },
		{ cle: 'F:sacre-coeur', titre: 'Première méditation', tome: 2, page: 397, corps: '' },
		{ cle: 'F:sacre-coeur', titre: 'Deuxième méditation', tome: 2, page: 401, corps: '' }
	]
};

describe('méditation du jour', () => {
	it('prend le jour du temporal', () => {
		expect(entreesDuJour(r, '2026-12-04', { tempora: 'Adv1-5' }).map((e) => e.page)).toEqual([18]);
	});
	it('préfère la date fixe à la férie', () => {
		expect(entreesDuJour(r, '2026-12-08', { tempora: 'Adv2-2' }).map((e) => e.page)).toEqual([409]);
	});
	it('donne toutes les méditations d’une fête qui en a plusieurs', () => {
		expect(entreesDuJour(r, '2027-06-04', { tempora: 'Pent02-5' }).length).toBe(2);
	});
	it('jours ordinaires : parcours de Chaignon dans l’ordre ; dimanches et temps forts : Hamon', () => {
		const ch: Recueil = {
			...r,
			id: 'chaignon',
			entrees: [
				{ cle: 'S:1', titre: 'La fin de l’homme', tome: 1, page: 0, corps: '' },
				{ cle: 'S:2', titre: 'Les créatures', tome: 1, page: 0, corps: '' }
			]
		};
		const ham: Recueil = {
			...r,
			entrees: [
				{ cle: 'T:Pent03-2', titre: 'H', tome: 2, page: 1, corps: '' },
				{ cle: 'T:Pent03-0', titre: 'Dim', tome: 2, page: 1, corps: '' }
			]
		};
		const annee = [
			{ date: '2027-06-13', tempora: 'Pent03-0' },
			{ date: '2027-06-14', tempora: 'Pent03-1' },
			{ date: '2027-06-15', tempora: 'Pent03-2' },
			{ date: '2027-06-16', tempora: 'Pent03-3' }
		];
		const mardi = choisir('2027-06-15', { tempora: 'Pent03-2' }, annee, ham, ch);
		expect(mardi[0].entree.titre).toBe('Les créatures');
		expect(mardi.map((x) => x.entree.titre)).toContain('H');
		expect(choisir('2027-06-13', { tempora: 'Pent03-0' }, annee, ham, ch)[0].entree.titre).toBe('Dim');
		expect(rangParcours('2027-06-16', annee, 2)).toBe(1);
	});
	it('compte les dimanches d’octobre', () => {
		expect(clesDuJour('2027-10-03', { tempora: 'Pent19-0' })[0]).toBe('O:10-1');
		expect(clesDuJour('2027-10-17', { tempora: 'Pent21-0' })[0]).toBe('O:10-3');
	});
});

describe('Palatin 1877, exercices pour le mois des morts (relus sur l’image)', () => {
	it('un jour par entrée, J:1… dans l’ordre, chacun avec considérations, prière et exemple', async () => {
		const { readFileSync } = await import('node:fs');
		const p = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-purgatoire-palatin.json', import.meta.url), 'utf-8')) as Recueil;
		expect(p.entrees.length).toBe(30);
		p.entrees.forEach((e, k) => {
			expect(e.cle).toBe(`J:${k + 1}`);
			if (e.cle !== 'J:30') expect(e.corps, e.cle ?? '').toMatch(/### Considérations/);
			expect(e.corps, e.cle ?? '').toMatch(/### (Prière|Pratique)/);
			expect(e.corps, e.cle ?? '').toMatch(/### Exemple/);
			expect(e.corps, e.cle ?? '').not.toMatch(/⟦|MOIS DES MORTS/);
		});
	});
});

describe('novembre : Berlioux et Palatin alternent d’une année civile à l’autre (décision du 3 déc. 2026)', () => {
	it('années paires Berlioux, impaires Palatin, tout le mois ; les autres mois inchangés', () => {
		for (const j of ['01', '15', '27', '30']) {
			expect(recueilDuMois(`2026-11-${j}`)).toBe('mois-purgatoire');
			expect(recueilDuMois(`2027-11-${j}`)).toBe('mois-purgatoire-palatin');
			expect(recueilDuMois(`2028-11-${j}`)).toBe('mois-purgatoire');
		}
		expect(recueilDuMois('2027-05-03')).toBe('mois-marie');
		expect(recueilDuMois('2027-12-03')).toBeUndefined();
	});
});

describe('leçons du Bréviaire (engine/recueils/breviaire.py)', () => {
	const { entrees } = JSON.parse(readFileSync(new URL('../../../data/recueils/breviaire.json', import.meta.url), 'utf-8')) as {
		entrees: { cle: string; titre: string; titre_la?: string; corps: string; latin?: string }[];
	};
	it('aucun code du fichier d’origine ne reste dans un titre ou une leçon', () => {
		// en-têtes de section, conditions de rubriques, renvois, suites de ligne, champs du calendrier
		const code = /\[(?!\/?r\]|de l’Église\])|\((sed |nisi )?(rubrica|communi) |^\(|@|~|;;|\bs\/.*\/|^[!$&_]|<\w/m;
		for (const e of entrees) for (const t of [e.titre, e.corps, e.titre_la, e.latin]) expect(t ?? '', e.cle).not.toMatch(code);
	});
	it('chaque leçon une fois, dans l’édition des rubriques de 1911', () => {
		for (const e of entrees)
			for (const t of [e.corps, e.latin ?? '']) {
				const titres = t.match(/^## .*$/gm) ?? [];
				expect(new Set(titres).size, e.cle).toBe(titres.length);
			}
		const thomas = entrees.find((e) => e.cle === 'O:Sancti/03-07')!;
		expect(thomas.corps.match(/^## .*$/gm)).toEqual(['## Leçon IV', '## Leçon V', '## Leçon VI']);
		expect(thomas.corps).toContain('Léon XIII');
		expect(entrees.find((e) => e.cle === 'O:Sancti/01-03')!.titre).toBe('Octave de saint Jean, Apôtre et Évangéliste');
	});
});
