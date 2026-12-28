import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classe, solennite, teinte, type Jour, type Solennite } from './calendrier.ts';

/** La solennité du jour (calendrier.ts) : une seule mesure pour ce que l'écran orne, lue dans le calendrier du moteur. */
const dossier = new URL('../../../data/calendar/', import.meta.url);
const lire = (f: string) => JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[];
const annee = lire('2026-2027.json');
const du = (date: string) => annee.find((j) => j.date === date)!;
const compte = (jours: Jour[], s: Solennite) => jours.filter((j) => solennite(j) === s).length;

describe('classe : ce que dit le rang', () => {
	it('fêtes de 1re et de 2e classe ; les dimanches seulement si on les demande ; jamais les vigiles', () => {
		expect([classe('1re cl.'), classe('2e cl.'), classe('dbl maj.'), classe('férie')]).toEqual([1, 2, 0, 0]);
		expect([classe('dim. 1re cl.'), classe('dim. 2e cl.'), classe('dim.')]).toEqual([0, 0, 0]);
		expect([classe('dim. 1re cl.', true), classe('dim. 2e cl.', true), classe('dim.', true)]).toEqual([1, 2, 0]);
		expect([classe('vigile 1re cl.'), classe('vigile 1re cl.', true)]).toEqual([0, 0]);
	});
	it('2026-2027 : 34 jours de 1re classe, 33 de 2e classe', () => {
		expect(annee.filter((j) => classe(j.rang) === 1)).toHaveLength(34);
		expect(annee.filter((j) => classe(j.rang) === 2)).toHaveLength(33);
	});
});

describe('solennite : les degrés de l’ornement', () => {
	it('le rang se voit : fête de 1re classe, de 2e classe, jour ordinaire', () => {
		expect(solennite(du('2026-12-25'))).toBe('premiere'); // Noël
		expect(solennite(du('2027-05-16'))).toBe('premiere'); // Pentecôte, en rouge
		expect(solennite(du('2027-02-02'))).toBe('deuxieme'); // Purification
		expect(solennite(du('2027-01-12'))).toBe('ordinaire'); // semi-double en blanc : le blanc seul n'orne plus
		expect(solennite(du('2027-01-14'))).toBe('ordinaire'); // double en blanc
	});
	it('le Triduum sacré est nu, jeudi saint compris, bien que de 1re classe', () => {
		for (const d of ['2027-03-25', '2027-03-26', '2027-03-27']) {
			expect(du(d).rang).toBe('1re cl.');
			expect(solennite(du(d))).toBe('nue');
		}
		for (const f of readdirSync(dossier).filter((x) => x.endsWith('.json'))) {
			const nus = lire(f).filter((j) => solennite(j) === 'nue');
			expect(nus.map((j) => j.office)).toEqual(['Jeudi saint', 'Vendredi saint', 'Samedi saint']);
		}
	});
	it('ni le violet ni le noir ne portent d’ornement de fête, quel que soit le rang', () => {
		expect(solennite(du('2027-02-14'))).toBe('ordinaire'); // 1er dimanche de Carême, de 1re classe
		expect(solennite(du('2026-11-29'))).toBe('ordinaire'); // 1er dimanche de l'Avent
		expect(solennite(du('2026-12-24'))).toBe('ordinaire'); // vigile de Noël
		expect(solennite(du('2026-12-28'))).toBe('ordinaire'); // Ss. Innocents, 2e classe en violet
		expect(solennite({ rang: '1re cl.', couleur: 'noir', tempora: null })).toBe('ordinaire');
		for (const j of annee) if (['violet', 'noir'].includes(j.couleur)) expect(['ordinaire', 'nue']).toContain(solennite(j));
	});
	it('les dimanches et les vigiles restent ordinaires', () => {
		expect(solennite(du('2027-04-04'))).toBe('ordinaire'); // Quasimodo, dimanche de 1re classe en blanc
		expect(solennite(du('2027-03-07'))).toBe('ordinaire'); // Lætare, en rose
		expect(solennite(du('2027-05-15'))).toBe('ordinaire'); // vigile de la Pentecôte, en rouge
	});
	it('2026-2027 : 31 jours de 1re classe ornés (34 moins le Triduum), 32 de 2e classe (33 moins les Ss. Innocents)', () => {
		expect(compte(annee, 'premiere')).toBe(31);
		expect(compte(annee, 'nue')).toBe(3);
		expect(compte(annee, 'deuxieme')).toBe(32);
		expect(compte(annee, 'ordinaire')).toBe(annee.length - 66);
	});
	it('est une fonction du jour seul : même jour, même degré', () => {
		for (const j of annee) expect(solennite({ ...j })).toBe(solennite(j));
	});
});

describe('teinte : l’or des fêtes de 1re classe en blanc', () => {
	it('Noël en or, le Jeudi saint en blanc, la Pentecôte en rouge', () => {
		expect(teinte(du('2026-12-25'))).toBe('var(--hs-lit-or)');
		expect(teinte(du('2027-03-25'))).toBe('var(--hs-lit-blanc)');
		expect(teinte(du('2027-05-16'))).toBe('var(--hs-lit-rouge)');
		expect(teinte(du('2027-01-12'))).toBe('var(--hs-lit-blanc)');
	});
});
