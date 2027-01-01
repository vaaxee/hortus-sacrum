import { beforeEach, expect, it, vi } from 'vitest';
import { etat } from './pratiques.ts';
import { ECARTES, QUATRE } from './choix.ts';
import { lignesAuRang } from './programme/compte.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';
import { reponsesDuJour } from './reponses.ts';
import { departDesQuatre, poserDepart, poserSeuilHabituel, seuilDu } from './seuil.ts';
import { commencerTreve, finirTreve, lireTreves, treveAVenir, treveDu } from './treve.ts';
import type { Pratique } from './types.ts';

const boite = new Map<string, string>();
vi.stubGlobal('localStorage', {
	getItem: (k: string) => boite.get(k) ?? null,
	setItem: (k: string, v: string) => void boite.set(k, v),
	removeItem: (k: string) => void boite.delete(k)
});
beforeEach(() => boite.clear());

it('l’essentiel pendant la trêve, le choix habituel avant et après ; le choix du jour passe devant', () => {
	boite.set('seuil-habituel', 'supererogatoria');
	commencerTreve({ genre: 'malade', de: '2027-01-10', a: '2027-01-12' }, '2027-01-10');
	expect(['09', '10', '12', '13'].map((j) => seuilDu(`2027-01-${j}`))).toEqual([
		'supererogatoria',
		'praecipua',
		'praecipua',
		'supererogatoria'
	]);
	boite.set('seuil:2027-01-11', 'pia');
	expect(seuilDu('2027-01-11')).toBe('pia');
});

it('reprendre : hier est le dernier jour ; les jours passés restent excusés', () => {
	commencerTreve({ genre: 'voyage', de: '2027-01-10' }, '2027-01-10');
	expect(treveDu('2028-01-01')?.genre).toBe('voyage');
	finirTreve('2027-01-14');
	expect(lireTreves()).toEqual([{ genre: 'voyage', de: '2027-01-10', a: '2027-01-13' }]);
	expect(treveAVenir('2027-01-14')).toBeUndefined();
	// la suivante s'ajoute, sans effacer celle d'avant
	commencerTreve({ genre: 'malade', de: '2027-01-20' }, '2027-01-14');
	expect(lireTreves()).toHaveLength(2);
	finirTreve('2027-01-14');
	expect(lireTreves()).toHaveLength(1);
});

it('reprise le jour même : rien ne reste ; une fin d’avant le début est oubliée, une valeur abîmée aussi', () => {
	commencerTreve({ genre: 'malade', de: '2027-01-10', a: '2027-01-02' }, '2027-01-10');
	expect(lireTreves()).toEqual([{ genre: 'malade', de: '2027-01-10' }]);
	finirTreve('2027-01-10');
	expect(boite.has('treves')).toBe(false);
	boite.set('treves', '[{"genre":"malade"},3]');
	expect(lireTreves()).toEqual([]);
	boite.set('treves', '{');
	expect(seuilDu('2027-01-10')).toBe('supererogatoria');
});

it('une série suivie pendant la trêve n’est pas dite interrompue ces jours-là', () => {
	const p = { id: 'x', regle: { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: '2027-01-08' } } as unknown as Pratique;
	const faits = new Set(['2027-01-08', '2027-01-09']);
	expect(etat(p, '2027-01-13', faits).manquees).toHaveLength(3);
	const treves = [{ genre: 'malade', de: '2027-01-10', a: '2027-01-11' }] as const;
	expect(etat(p, '2027-01-13', faits, (d) => !!treveDu(d, [...treves])).manquees.map((o) => o.date)).toEqual(['2027-01-12']);
});

it('le départ des quatre prières reste juste avant, pendant et après une trêve ; un temps choisi aussi', () => {
	const jours = ['2027-01-09', '2027-01-10', '2027-01-12', '2027-01-13'];
	const vues = (d: string) => {
		const jour = CALENDRIER.find((j) => j.date === d)!;
		const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses: reponsesDuJour(undefined, d) });
		return { lignes: lignesAuRang(jr, PLAN, seuilDu(d)).map((l) => l.id), lectures: jr.lectures.length };
	};
	const quatre = { lignes: QUATRE, lectures: 0 };
	poserDepart(true);
	commencerTreve({ genre: 'malade', de: '2027-01-10', a: '2027-01-12' }, '2027-01-10');
	for (const d of jours) expect(vues(d), d).toEqual(quatre);
	finirTreve('2027-01-12');
	expect(departDesQuatre()).toBe(true);
	expect(reponsesDuJour(undefined, '2027-01-12')).toEqual(ECARTES.essentiel);
	for (const d of jours) expect(vues(d), d).toEqual(quatre);
	// « Tout » choisi ensuite : les jours de la trêve restent à l'essentiel, les autres montrent tout
	poserSeuilHabituel('supererogatoria');
	expect(jours.map(seuilDu)).toEqual(['supererogatoria', 'praecipua', 'supererogatoria', 'supererogatoria']);
});
