import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { pratiquesDuPlan, regleAJour } from './plan.ts';
import { occurrences, regleEnClair } from './pratiques.ts';
import type { Pratique } from './types.ts';

const annee = JSON.parse(readFileSync('../data/calendar/2026-2027.json', 'utf-8')) as Jour[];
const pratiques = pratiquesDuPlan(annee, []);
const debut = annee[0].date;
const fin = annee[annee.length - 1].date;

/** Dates où le calendrier inscrit une dévotion dont le libellé commence par ce titre. */
const datesDuCalendrier = (prefixe: string) =>
	annee.filter((j) => j.devotions.some((d) => d.libelle.startsWith(prefixe))).map((j) => j.date);
const de = (titre: string) => pratiques.find((p) => p.titre === titre)!;
const dates = (titre: string) => occurrences(de(titre).regle, debut, fin).map((o) => o.date);

describe('pratiquesDuPlan (plan accepté 2026-2027)', () => {
	it('retrouve chaque série hebdomadaire aux mêmes dates que le calendrier papier', () => {
		for (const t of [
			'Sept dimanches de S. Joseph',
			'Treize mardis de S. Antoine',
			'Quinze samedis du Rosaire',
			'Treize vendredis de S. François de Paule',
			'Dix dimanches de S. Ignace',
			'Sept vendredis des Douleurs'
		]) {
			expect(dates(t), t).toEqual(datesDuCalendrier(t));
		}
	});
	it('retrouve les neuvaines, fixes et mobiles', () => {
		for (const t of [
			'Neuvaine à l’Immaculée Conception',
			'Neuvaine de Noël',
			'Neuvaine au Saint-Esprit, avant la Pentecôte',
			'Neuvaine au Sacré-Cœur'
		]) {
			expect(dates(t), t).toEqual(datesDuCalendrier(t));
		}
	});
	it('préparation de Montfort : 33 jours du 3 mars au 4 avril 2027', () => {
		const d = dates('Préparation à la consécration de Montfort');
		expect(d).toHaveLength(33);
		expect([d[0], d[32]]).toEqual(['2027-03-03', '2027-04-04']);
	});
	it('neuf premiers vendredis et veille (Heure sainte)', () => {
		expect(dates('Neuf premiers vendredis du mois')).toEqual(datesDuCalendrier('Premier vendredi du mois —'));
		expect(dates('Heure sainte (veille du premier vendredi)')).toEqual(datesDuCalendrier('Heure sainte'));
	});
	it('sept samedis de la Merci : du 7 août au 18 septembre 2027, avec le premier des douze samedis', () => {
		const d = dates('Sept samedis de N.-D. de la Merci');
		expect([d.length, d[0], d[6]]).toEqual([7, '2027-08-07', '2027-09-18']);
		expect(dates('Douze samedis avant l’Immaculée Conception')[0]).toBe('2027-09-18');
	});
	it('neuvaine à saint Joseph : les années paires seulement', () => {
		const r = de('Neuvaine à S. Joseph').regle;
		const d = (an: number) => occurrences(r, `${an}-01-01`, `${an}-12-31`).map((o) => o.date);
		expect(d(2027)).toEqual([]);
		expect(d(2028)).toHaveLength(9);
		expect([d(2028)[0], d(2028)[8]]).toEqual(['2028-03-10', '2028-03-18']);
		expect(regleEnClair(r)).toBe('les 9 jours avant le 19 mars, les années paires');
	});
	it('identifiants uniques', () => {
		expect(new Set(pratiques.map((p) => p.id)).size).toBe(pratiques.length);
	});
});

describe('regleAJour : dates corrigées d’une pratique du plan déjà importée', () => {
	const merci = de('Sept samedis de N.-D. de la Merci');
	const enBase = (extra: Partial<Pratique> = {}): Pratique => ({
		...merci,
		regle: { genre: 'consecutifs', nombre: 7, jourSemaine: 6, debut: '2027-07-31' },
		creeLe: '',
		modifieLe: '',
		...extra
	});
	it('reçoit la nouvelle règle si l’utilisateur n’y a pas touché', () => {
		expect(regleAJour(enBase(), merci, true, '2026-12-25')).toEqual(merci.regle);
	});
	it('rien si elle est modifiée, supprimée, arrêtée, déjà à jour, ou commencée', () => {
		expect(regleAJour(undefined, merci, true, '2026-12-25')).toBeNull();
		expect(regleAJour(enBase(), merci, false, '2026-12-25')).toBeNull();
		expect(regleAJour(enBase({ supprimeLe: '2026-12-01' }), merci, true, '2026-12-25')).toBeNull();
		expect(regleAJour(enBase({ active: false }), merci, true, '2026-12-25')).toBeNull();
		expect(regleAJour(enBase({ regle: merci.regle }), merci, true, '2026-12-25')).toBeNull();
		expect(regleAJour(enBase(), merci, true, '2027-08-01')).toBeNull();
	});
});
