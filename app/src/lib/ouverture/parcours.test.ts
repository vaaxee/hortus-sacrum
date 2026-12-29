/**
 * Parcours de première ouverture : les questions posées, la reprise, et « Votre journée », tirée de la journée calculée.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dateValide } from '../dates-profil.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from '../programme/donnees-de-test.ts';
import { journee } from '../programme/journee.ts';
import type { ProfilReponses } from '../reponses.ts';
import { contour, HAUTEUR, LARGEUR, segments } from './arche.ts';
import { aReprendre, jamaisVu, TOTAL } from './etat.ts';
import { changements, jourEtMois, neuvaineAvant, QUESTIONS, questionsPosees, reprise } from './parcours.ts';

const LE = '2026-12-27T08:00:00.000Z';
const profil = (reponses: Record<string, string>, reste: Partial<ProfilReponses> = {}): ProfilReponses => ({
	date: LE,
	...reste,
	reponses: Object.fromEntries(Object.entries(reponses).map(([k, v]) => [k, { v, le: LE }]))
});
const ILLUSTRATIONS = JSON.parse(readFileSync('../data/programme/illustrations.json', 'utf8')) as {
	oeuvres: { id: string; genre: string; auteur: string; date: string; musee: string; licence: string }[];
};

describe('les questions', () => {
	it('sept rangs, dans l’ordre, sans trou ; le compteur des écrans dit le même nombre', () => {
		expect(TOTAL).toBe(Math.max(...QUESTIONS.map((q) => q.numero)));
		expect([...new Set(QUESTIONS.map((q) => q.numero))]).toEqual([1, 2, 3, 4, 5, 6, 7]);
		expect(QUESTIONS.map((q) => q.numero)).toEqual([...QUESTIONS.map((q) => q.numero)].sort((a, b) => a - b));
	});
	it('chaque question montre une œuvre ancienne déjà livrée, en couleur, créditée', () => {
		for (const q of QUESTIONS) {
			const o = ILLUSTRATIONS.oeuvres.find((x) => x.id === q.oeuvre);
			expect(o, q.id).toBeDefined();
			expect(['tableau', 'enluminure', 'émail'], q.id).toContain(o!.genre);
			expect(o!.auteur && o!.date && o!.musee && o!.licence, q.id).toBeTruthy();
		}
	});
	it('les questions et leurs choix sont ceux de « Vos réponses », mot pour mot', () => {
		const page = readFileSync('src/lib/VosReponses.svelte', 'utf8')
			.replace(/&nbsp;/g, ' ')
			.replace(/\s+/g, ' ');
		for (const q of QUESTIONS.filter((x) => x.genre === 'choix' || x.genre === 'temps')) {
			expect(page, q.id).toContain(q.titre.replace(/\u00a0/g, ' '));
			for (const c of q.choix ?? []) expect(page, `${q.id} : ${c.nom}`).toContain(`>${c.nom}<`);
		}
	});
	it('rien n’est dit obligatoire : le mot ne paraît que nié', () => {
		for (const q of QUESTIONS)
			for (const t of [q.aide, ...(q.choix ?? []).map((c) => c.effet ?? '')])
				for (const m of t.matchAll(/obligatoires?|exigée?s?/g))
					expect(t.slice(0, m.index), `${q.id} : ${t}`).toMatch(/(non|n’est|Aucune prière[^.]*)\s?$/);
	});
	it('la sous-question de l’Office ne paraît que pour un scapulaire imposé', () => {
		const ids = (p?: ProfilReponses) => questionsPosees(p).map((q) => q.id);
		expect(ids()).toEqual(['carmel', 'medaille', 'michel', 'cordon', 'bapteme', 'sacrements', 'temps']);
		expect(ids(profil({ 'scapulaire-carmel': 'porte' }))).not.toContain('carmel-office');
		expect(ids(profil({ 'scapulaire-carmel': 'impose' })).slice(0, 3)).toEqual(['carmel', 'carmel-office', 'medaille']);
	});
});

describe('reprise', () => {
	it('on reprend à la première question non passée ; tout passé, à « Votre journée »', () => {
		expect(reprise(undefined)?.id).toBe('carmel');
		expect(reprise(profil({}, { vu: true, etape: 4 }))?.id).toBe('bapteme');
		// la sous-question a le rang de sa question : passée avec elle
		expect(reprise(profil({ 'scapulaire-carmel': 'impose' }, { vu: true, etape: 1 }))?.id).toBe('medaille');
		expect(reprise(profil({}, { vu: true, etape: TOTAL }))).toBeUndefined();
	});
	it('le parcours ne s’ouvre de lui-même que si rien n’a été dit ni remis ; il se propose tant qu’il n’est pas fini', () => {
		expect(jamaisVu(undefined)).toBe(true);
		expect(jamaisVu(profil({}))).toBe(true);
		expect(jamaisVu(profil({}, { vu: true }))).toBe(false);
		expect(jamaisVu(profil({ 'cordon-saint-joseph': 'non' }))).toBe(false);
		// une réponse effacée ne compte plus
		expect(jamaisVu(profil({ 'cordon-saint-joseph': '' }))).toBe(true);
		expect(aReprendre(undefined)).toBe(false);
		// répondu dans le Profil, sans jamais ouvrir le parcours : rien n'est proposé
		expect(aReprendre(profil({ 'cordon-saint-joseph': 'non' }))).toBe(false);
		expect(aReprendre(profil({}, { vu: true }))).toBe(true);
		expect(aReprendre(profil({}, { vu: true, etape: 4 }))).toBe(true);
		expect(aReprendre(profil({}, { vu: true, etape: TOTAL }))).toBe(false);
	});
});

describe('« Votre journée » : ce que les réponses changent, d’après la journée calculée', () => {
	const jour = (date: string) => CALENDRIER.find((j) => j.date === date)!;
	const calcul = (date: string, reponses?: Record<string, string>) =>
		journee(PROGRAMME, { jour: jour(date), pratiques: PLAN, corps, ...(reponses && { reponses }) });
	it('sans réponse : rien', () => {
		expect(changements(calcul('2027-02-27'), calcul('2027-02-27'))).toEqual([]);
	});
	it('scapulaires : une prière insérée au chapelet, une autre le soir, chacune avec sa phrase', () => {
		const c = changements(calcul('2027-02-25', { 'scapulaire-carmel': 'porte', 'scapulaire-saint-michel': 'oui' }), calcul('2027-02-25'));
		expect(c).toEqual([
			{
				genre: 'insertion',
				titre: 'Chapelet',
				pourquoi:
					'Vous portez le scapulaire brun : à la fin du chapelet, une fois, l’invocation à la Reine du Carmel. Elle est conseillée, non obligatoire.'
			},
			{
				genre: 'insertion',
				titre: 'Prière du soir et examen de conscience',
				pourquoi:
					'Vous portez le scapulaire de saint Michel : chaque soir, une courte prière à l’archange. C’est un choix, non une obligation.'
			}
		]);
	});
	it('scapulaire brun, un 16 juillet : le Flos Carmeli s’insère à la prière du matin, avec sa phrase', () => {
		const c = changements(calcul('2027-07-16', { 'scapulaire-carmel': 'impose' }), calcul('2027-07-16'));
		expect(c).toContainEqual({
			genre: 'insertion',
			titre: 'Prière du matin et offrande',
			pourquoi:
				'Vous portez le scapulaire brun : le 16 juillet, jour de Notre-Dame du Mont-Carmel, la prière de saint Simon Stock. Elle est conseillée, non obligatoire.'
		});
		expect(c).toHaveLength(2);
	});
	it('« non » au cordon et à la médaille, un 27 : deux lignes retirées, la prière pour la pureté ajoutée', () => {
		const date = '2027-02-27';
		const c = changements(calcul(date, { 'cordon-saint-joseph': 'non', 'medaille-miraculeuse': 'non' }), calcul(date));
		expect(c.filter((x) => x.genre === 'retrait').map((x) => x.titre)).toHaveLength(2);
		const ajouts = c.filter((x) => x.genre === 'ajout');
		expect(ajouts).toHaveLength(1);
		expect(ajouts[0].pourquoi).toBeTruthy();
		expect(c.filter((x) => x.genre === 'insertion')).toEqual([]);
	});
	it('le temps choisi cache des lignes : le récapitulatif ne les annonce pas', () => {
		const date = '2027-02-27';
		const [avec, sans] = [calcul(date, { 'cordon-saint-joseph': 'non', 'scapulaire-carmel': 'porte' }), calcul(date)];
		const c = changements(avec, sans, (l) => l.id === 'prog:chapelet');
		expect(c.map((x) => [x.genre, x.titre])).toEqual([['insertion', avec.lignes.find((l) => l.id === 'prog:chapelet')!.titre]]);
		expect(changements(avec, sans, () => false)).toEqual([]);
	});
	it('même date, mêmes réponses : même récapitulatif', () => {
		const r = { 'scapulaire-carmel': 'impose', 'cordon-saint-joseph': 'non' };
		expect(changements(calcul('2027-03-03', r), calcul('2027-03-03'))).toEqual(changements(calcul('2027-03-03', r), calcul('2027-03-03')));
	});
});

describe('dates', () => {
	it('le jour et le mois suffisent ; l’année, si elle est dite, n’est ni future ni d’avant 1900', () => {
		const auj = new Date('2026-12-27T12:00:00');
		expect(dateValide({ jour: 20, mois: 5 })).toBe(true);
		expect(dateValide({ jour: 29, mois: 2 })).toBe(true);
		expect(dateValide({ jour: 31, mois: 4 })).toBe(false);
		expect(dateValide({ jour: 0, mois: 4 })).toBe(false);
		expect(dateValide({ jour: 12, mois: 13 })).toBe(false);
		expect(dateValide({ jour: 20, mois: 5, annee: 1987 }, auj)).toBe(true);
		expect(dateValide({ jour: 29, mois: 2, annee: 1987 }, auj)).toBe(false);
		expect(dateValide({ jour: 29, mois: 2, annee: 1988 }, auj)).toBe(true);
		expect(dateValide({ jour: 28, mois: 12, annee: 2026 }, auj)).toBe(false);
		expect(dateValide({ jour: 20, mois: 5, annee: 1887 }, auj)).toBe(false);
	});
	it('la neuvaine finit la veille de l’anniversaire', () => {
		expect(neuvaineAvant(20, 5)).toEqual({ du: '11 mai', au: '19 mai' });
		expect(neuvaineAvant(5, 1)).toEqual({ du: '27 décembre', au: '4 janvier' });
		expect(neuvaineAvant(2, 3)).toEqual({ du: '21 février', au: '1er mars' });
		expect(jourEtMois(1, 8)).toBe('1er août');
	});
});

describe('l’arche : un segment par question', () => {
	it.each(['cintre', 'portique', 'ogive'] as const)(
		'%s : sept segments bout à bout, du pied gauche au pied droit, toujours les mêmes',
		(forme) => {
			const s = segments(forme, TOTAL, 18);
			expect(s).toHaveLength(TOTAL);
			expect(s[0].depart).toMatchObject({ x: 3, y: HAUTEUR });
			const fin = (d: string) => d.split('L').at(-1)!;
			for (let i = 1; i < s.length; i++) expect(s[i].d.slice(1).split('L')[0], `segment ${i}`).toBe(fin(s[i - 1].d));
			expect(fin(s.at(-1)!.d)).toBe(`${LARGEUR - 3} ${HAUTEUR}`);
			for (const x of s) expect(x.attaches.length).toBeGreaterThan(0);
			expect(segments(forme, TOTAL, 18)).toEqual(s);
			expect(contour(forme)).toMatch(/^M3 118/);
		}
	);
});
