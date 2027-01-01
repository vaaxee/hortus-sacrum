/** Récollection du mois (décisions du 31 déc. 2026) : le jour choisi, l'exercice du mois, les textes. Dates inventées. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ECARTES, type Niveau } from './choix.ts';
import { corps, CALENDRIER, PLAN, PROGRAMME } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';
import { dateDuMois, EXERCICES, exerciceDuMois, jourChoisi, prochaine, recollectionDu } from './recollection.ts';
import { fusionnerReponses, reponsesDu } from './reponses.ts';

describe('le jour choisi', () => {
	it('une date, ou un jour de la semaine ; le 31 passe au dernier jour d’un mois plus court', () => {
		expect(dateDuMois('2027-03', '15')).toBe('2027-03-15');
		expect(dateDuMois('2027-02', '31')).toBe('2027-02-28');
		expect(dateDuMois('2028-02', '30')).toBe('2028-02-29');
		expect(dateDuMois('2027-03', '1-6')).toBe('2027-03-06');
		expect(dateDuMois('2027-05', '1-6')).toBe('2027-05-01');
		expect(dateDuMois('2027-05', '4-5')).toBe('2027-05-28');
		for (const v of [undefined, '', '0', '32', '5-1', '1-7', 'demain']) expect(jourChoisi(v), v).toBeNull();
	});

	it('une fois par mois, chaque mois, avec sa veille', () => {
		for (const v of ['1', '15', '31', '1-0', '4-6'])
			for (const deux of [false, true]) {
				const r = { 'recollection-jour': v, ...(deux && { 'recollection-jours': '2' }) };
				const temps = CALENDRIER.map((j) => recollectionDu(j.date, r)?.temps);
				const n = (t: string) => temps.filter((x) => x === t).length;
				expect(n(deux ? 'premier' : 'seul'), v).toBeGreaterThanOrEqual(11);
				expect(Math.abs(n('veille') - n(deux ? 'premier' : 'seul')), v).toBeLessThanOrEqual(1);
				expect(n('second') > 0).toBe(deux);
			}
	});

	it('le second jour garde l’exercice du mois où la récollection commence', () => {
		const r = { 'recollection-jour': '31', 'recollection-jours': '2' };
		expect(recollectionDu('2027-02-28', r)).toMatchObject({ temps: 'premier', exercice: { cle: 'fondement' } });
		expect(recollectionDu('2027-03-01', r)).toMatchObject({ temps: 'second', exercice: { cle: 'fondement' } });
		expect(recollectionDu('2026-12-31', { 'recollection-jour': '1' })).toMatchObject({ temps: 'veille', mois: '2027-01' });
	});

	it('l’exercice changé ne vaut que pour son mois ; une clé inconnue laisse celui du tableau', () => {
		const r = { 'recollection-2027-03': 'louange', 'recollection-2027-04': 'inconnu' };
		expect(exerciceDuMois('2027-03', r).cle).toBe('louange');
		expect(exerciceDuMois('2028-03', r).cle).toBe('passion');
		expect(exerciceDuMois('2027-04', r).cle).toBe('amour-divin');
		expect(EXERCICES.map((_, i) => exerciceDuMois(`2027-${String(i + 1).padStart(2, '0')}`).cle)).toEqual(EXERCICES.map((e) => e.cle));
	});

	it('la prochaine : aujourd’hui compris, sinon le mois suivant', () => {
		expect(prochaine('2027-03-15', { 'recollection-jour': '15' })?.date).toBe('2027-03-15');
		expect(prochaine('2027-12-16', { 'recollection-jour': '15' })).toMatchObject({ date: '2028-01-15', exercice: { cle: 'bapteme' } });
		expect(prochaine('2027-03-15', {})).toBeNull();
	});

	it('choisie aujourd’hui, elle ne change pas les jours passés', () => {
		const p = { date: '', reponses: { 'recollection-jour': { v: '15', le: '2027-03-10T12:00:00Z' } } };
		expect(reponsesDu(p, '2027-02-15')).toBeUndefined();
		expect(reponsesDu(p, '2027-03-15')).toMatchObject({ recollection: 'seul', 'recollection-exercice': 'passion' });
		expect(reponsesDu(p, '2027-03-16')).toEqual({ 'recollection-jour': '15' });
	});

	it('changer de jour garde les récollections passées, sur deux appareils aussi', () => {
		const le = (j: string) => `${j}T10:00:00.000Z`;
		const ancien = { date: le('2027-01-02'), reponses: { 'recollection-jour': { v: '15', le: le('2027-01-02') } } };
		const neuf = { date: le('2027-04-20'), reponses: { 'recollection-jour': { v: '1-6', le: le('2027-04-20') } } };
		for (const p of [fusionnerReponses(ancien, neuf), fusionnerReponses(neuf, ancien)]) {
			expect(reponsesDu(p, '2027-03-15')).toMatchObject({ recollection: 'seul' });
			expect(reponsesDu(p, '2027-05-01')).toMatchObject({ recollection: 'seul' });
			expect(reponsesDu(p, '2027-05-15')?.recollection).toBeUndefined();
			expect(reponsesDu(p, '2027-01-01')).toBeUndefined();
		}
	});
});

describe('les textes', () => {
	it('le cadre est le texte de Chaignon déjà dans le recueil, mot pour mot', () => {
		const lire = (f: string) => JSON.parse(readFileSync(new URL(`../../../data/${f}`, import.meta.url), 'utf8'));
		const trouver = (x: unknown): { corps?: string } | undefined => {
			if (!x || typeof x !== 'object') return undefined;
			if ((x as { cle?: string }).cle === 'L:140') return x;
			for (const v of Object.values(x)) {
				const r = trouver(v);
				if (r) return r;
			}
		};
		const l140 = trouver(lire('recueils/chaignon.json'));
		expect(l140?.corps).toBeTruthy();
		expect(corps('chaignon:retraite-du-mois')).toBe(l140!.corps);
	});

	const sectionsLe = (temps: string, cle: string) => {
		const jour = CALENDRIER.find((j) => j.date === '2027-07-14')!;
		const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses: { recollection: temps, 'recollection-exercice': cle } });
		const p = jr.proposees.filter((l) => l.dans === 'aujourdhui');
		expect(p.map((l) => l.id)).toEqual(['prog:recollection']);
		expect(jr.lignes.some((l) => l.id.startsWith('prog:recollection'))).toBe(false);
		return p[0].sections.filter((s) => s.texte);
	};
	it.each(EXERCICES.map((e) => e.cle))('%s : un jour dit tout ; deux jours disent la même chose, sans rien répéter', (cle) => {
		const nom = (s: ReturnType<typeof sectionsLe>[number]) => s.texte!;
		const [seul, premier, second] = ['seul', 'premier', 'second'].map((t) => sectionsLe(t, cle));
		expect(seul.length).toBeGreaterThan(2);
		expect(premier.length && second.length).toBeTruthy();
		expect(new Set([...premier, ...second].map(nom))).toEqual(new Set(seul.map(nom)));
		const morceaux = [...premier, ...second].map((s) => JSON.stringify([s.texte, s.extrait]));
		expect(new Set(morceaux).size).toBe(morceaux.length);
	});

	it('novembre : la préparation à la mort de saint Jean Eudes remplace celle de Chaignon', () => {
		const parties = (cle: string) => {
			const jour = CALENDRIER.find((j) => j.date === '2027-07-14')!;
			const reponses = { recollection: 'seul', 'recollection-exercice': cle };
			return journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses })
				.proposees.find((l) => l.id === 'prog:recollection')!
				.sections.filter((s) => s.extrait?.de === '## Exercice de la préparation à la mort.').length;
		};
		expect([parties('mort'), parties('louange')]).toEqual([0, 1]);
	});
	it('aucune exception « sauf » hors de « quand », où rien ne la lirait', () => {
		for (const e of PROGRAMME.entrees)
			for (const s of [...(e.page?.sections ?? []), ...(e.lecture?.sections ?? [])]) expect(s, e.id).not.toHaveProperty('sauf');
	});

	it('litanies de la bonne mort : toujours, sauf les jours où la prière du matin en dit une part', () => {
		for (const jour of CALENDRIER) {
			const reponses = { recollection: 'seul', 'recollection-exercice': 'vertus' };
			const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses });
			const matin = jr.textes.has('beringer:pour-une-bonne-mort');
			const ici = jr.proposees.some((l) => l.sections.some((s) => s.extrait?.de === '## Litanies de la bonne mort.'));
			expect(ici, jour.date).toBe(!matin);
		}
	});

	it('sans jour choisi, rien n’est proposé de l’année', () => {
		for (const jour of CALENDRIER.filter((_, i) => i % 7 === 0))
			expect(journee(PROGRAMME, { jour, pratiques: PLAN, corps }).proposees.some((l) => l.dans === 'aujourdhui')).toBe(false);
	});

	it('les cases de « Choisir mes prières » ne l’écartent pas, quel que soit le temps choisi', () => {
		for (const n of Object.keys(ECARTES) as Niveau[])
			for (const jour of CALENDRIER) {
				const reponses = { ...ECARTES[n], recollection: 'seul', 'recollection-exercice': 'vertus' };
				const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses });
				const ici = jr.proposees.filter((l) => l.dans === 'aujourdhui');
				expect(ici.length, `${n} ${jour.date}`).toBe(1);
				const litanies = ici[0].sections.some((s) => s.extrait?.de === '## Litanies de la bonne mort.');
				expect(litanies, `${n} ${jour.date}`).toBe(!jr.textes.has('beringer:pour-une-bonne-mort'));
			}
	});
});
