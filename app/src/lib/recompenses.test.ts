import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MODELES, couronnes, type Couronne } from './couronnes.ts';
import { lireRef, passage } from './ecriture.ts';
import type { DonneesIllustrations } from './illustrations.ts';
import { FORMES, enExergue, monture, rond } from './recompenses.ts';
import type { Coche, ElementListe, Fait, Pratique } from './types.ts';

const lire = (chemin: string) => JSON.parse(readFileSync(new URL(`../../../data/${chemin}`, import.meta.url), 'utf8'));
const surDisque = ((url: string) =>
	Promise.resolve({ ok: true, json: async () => lire(url.replace('/data/', '')) })) as unknown as typeof fetch;
const { oeuvres } = lire('programme/illustrations.json') as DonneesIllustrations;
const jour = (de: string, n: number) => new Date(Date.parse(de + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const suite = (de: string, n: number) => Array.from({ length: n }, (_, i) => jour(de, i));

describe('versets des couronnes', () => {
	it.each([...new Set(MODELES.map(([v]) => v))])('%s : une phrase entière, aucun guillemet seul, mot pour mot', async (ref) => {
		const p = await passage(lireRef(ref)!, surDisque);
		const texte = p!.fr.map((v) => v[1]).join(' ');
		const montre = enExergue(texte);
		expect(montre).toMatch(/^(«\s)?\p{Lu}/u);
		// ni la lettre hébraïque d'un poème alphabétique (« CAPH. »)
		expect(montre).not.toMatch(/^\p{Lu}{3,}\./u);
		expect(montre).toMatch(/[.!?](\s»)?$/);
		expect(montre.split('«').length).toBe(montre.split('»').length);
		// rien n'est ajouté ni changé : le verset montré est un morceau du texte, guillemet seul excepté
		const nu = (t: string) => t.replace(/[«»]/g, '').replace(/\s+/g, ' ').trim();
		expect(nu(texte)).toContain(nu(montre));
		expect(p!.la.length).toBeGreaterThan(0);
	});
	it('guillemets : la parole coupée se donne seule, la parole entière ne change pas', () => {
		expect(enExergue('Il leur dit : « Allez par tout le monde. ')).toBe('Allez par tout le monde.');
		expect(enExergue('Allez donc, jusqu’à la fin du monde. »')).toBe('Allez donc, jusqu’à la fin du monde.');
		expect(enExergue('Il dit : « Voilà votre mère. » Et il la prit. ')).toBe('Il dit : « Voilà votre mère. » Et il la prit.');
	});
});

describe('tableaux et cadres', () => {
	it.each([...new Set(MODELES.map(([, t]) => t))])('%s : une peinture modelée, qui remplit son médaillon', (id) => {
		const o = oeuvres.find((x) => x.id === id)!;
		expect([o?.genre, o?.classique]).toEqual(['tableau', true]);
		for (const forme of ['medaille', 'couronne'] as const) {
			const r = rond(o, forme);
			expect(Math.max(r.gauche, r.haut)).toBeLessThanOrEqual(0);
			expect(r.largeur + r.gauche).toBeGreaterThan(99.9);
			expect((r.largeur * o.h) / o.l + r.haut).toBeGreaterThan(99.9);
		}
	});
	it('chaque cadre est dans l’app, en grand et en petit', () => {
		const noms = ['perlee', 'laurier', 'rayons', 'gemmes'].map((m) => `monture-${m}`);
		noms.push(
			'dentelle',
			'dentelle-or',
			'marge-1',
			'marge-2',
			'marge',
			'couronne-annee',
			...Array.from({ length: 12 }, (_, i) => `couronne-${i + 1}`)
		);
		for (const f of [...noms.flatMap((n) => [n, `${n}-s`]), 'retable-grand', 'retable-petit-s'])
			expect(existsSync(new URL(`../../static/recompenses/${f}.webp`, import.meta.url)), f).toBe(true);
	});
});

describe('la forme suit ce que l’on a prié', () => {
	const pratique = (id: string, titre: string, regle: object) =>
		({ id, titre, type: 'neuvaine', promesses: '', active: true, regle }) as unknown as Pratique;
	const faits = (id: string, dates: string[]) => dates.map((date) => ({ pratiqueId: id, date, horodatage: '' }) as Fait);
	const ligne = (id: string, titre: string) => ({ id, titre, jours: Array(7).fill(true) }) as ElementListe;
	const coches = (id: string, dates: string[]) => dates.map((date) => ({ elementId: id, date, rang: 0, horodatage: '' }) as Coche);
	const toutes = couronnes({
		pratiques: [
			pratique('n', 'Neuvaine de Noël', { genre: 'consecutifs', debut: '2027-12-16', nombre: 9, jourSemaine: null }),
			pratique('t', 'Trentain pour les défunts', { genre: 'consecutifs', debut: '2027-03-01', nombre: 30, jourSemaine: null }),
			pratique('s', 'Sept dimanches de saint Joseph', { genre: 'consecutifs', debut: '2027-01-31', nombre: 7, jourSemaine: 0 })
		],
		faits: [
			...faits('n', suite('2027-12-16', 9)),
			...faits('t', suite('2027-03-01', 30)),
			...faits(
				's',
				Array.from({ length: 7 }, (_, i) => jour('2027-01-31', i * 7))
			)
		],
		liste: [ligne('prog:chapelet', 'Chapelet'), ligne('m', 'Dévotion du mois')],
		coches: [
			...coches('prog:chapelet', suite('2026-01-01', 365)),
			...coches('m', suite('2027-05-01', 31)),
			...Array.from({ length: 16 }, (_, i) => coches(`lecture:Mc ${i + 1}`, ['2027-06-01'])).flat()
		],
		aujourdhui: '2027-12-31'
	});
	const de = (debut: string) => toutes.filter((c) => c.id.startsWith(debut)).map((c) => [c.titre, c.forme]);

	it('neuvaine, trentain, sept dimanches, mois, lecture, chaque jour', () => {
		expect(de('serie:n')).toEqual([['Veille à Bethléem', 'image']]);
		expect(de('serie:t')).toEqual([['Délivrance des âmes', 'retable']]);
		expect(de('serie:s')).toEqual([['Dans la maison de saint Joseph', 'retable']]);
		expect(de('mois:')).toEqual([['Fleur du mois de Marie', 'couronne']]);
		expect(de('lecture:')).toEqual([['Disciple de saint Marc', 'enluminure']]);
	});
	it('une couronne achevée avant la mise à jour garde son titre', () => {
		expect(de('constance:')).toEqual([
			['Colonne du temple', 'medaille'],
			['Compagnon du désert', 'medaille']
		]);
		expect(toutes.filter((c) => c.id.startsWith('constance:')).map((c: Couronne) => monture(c))).toEqual(['laurier', 'perlee']);
	});
	it('aucune forme n’est oubliée par la page', () => {
		const noms = FORMES.map(([f]) => f);
		expect(toutes.every((c) => noms.includes(c.forme))).toBe(true);
	});
});
