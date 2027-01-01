import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { ECARTES, NIVEAUX, CLE_TEMPS } from './choix.ts';
import { contenu, db } from './db.ts';
import { dessinDuJardin } from './design/jardin-dessin.ts';
import {
	annulerRenouvellement,
	anniversaire,
	consacrer,
	CONSECRATION,
	etatDuJardin,
	lireJardin,
	lirePratiques,
	moisDuDessin,
	prevoir,
	pratiquesDuJardin,
	PREPARATION,
	renouveler,
	type CarnetDuJardin
} from './jardin.ts';
import { pratiquesDuPlan } from './plan.ts';
import { occurrenceDu, occurrences } from './pratiques.ts';
import { journee } from './programme/journee.ts';
import { lignesAuRang } from './programme/compte.ts';
import type { Programme } from './programme/types.ts';
import { fusionnerReponses } from './reponses.ts';
import type { Pratique, Rang } from './types.ts';

const carnet = (v: Record<string, string>, le = '2020-01-01T00:00:00.000Z'): CarnetDuJardin => ({
	date: le,
	reponses: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, { v: x, le }]))
});
const jardin = (v: Record<string, string>, a: string) => {
	const e = etatDuJardin(carnet(v), a);
	if (e.phase !== 'jardin') throw new Error(e.phase);
	return e;
};
const lire = (f: string) => JSON.parse(readFileSync(`../data/${f}`, 'utf-8'));

describe('état du jardin', () => {
	it('sans date, le seuil ; une date à venir ou illisible ne consacre personne', () => {
		expect(etatDuJardin(undefined, '2030-01-01')).toEqual({ phase: 'seuil' });
		for (const date of ['2030-06-01', '2029-02-30', 'hier', '']) expect(etatDuJardin(carnet({ date }), '2030-01-01').phase).toBe('seuil');
	});
	it('préparation : trente-trois jours, puis l’app attend le geste sans rien présumer', () => {
		const p = (a: string) => etatDuJardin(carnet({ prevue: '2030-06-10' }), a);
		expect(p('2030-05-07')).toMatchObject({ dans: 34, rang: 0 });
		expect(p('2030-05-08')).toMatchObject({ dans: 33, rang: 1 });
		expect(p('2030-06-09')).toMatchObject({ dans: 1, rang: 33 });
		expect(p('2030-06-10')).toMatchObject({ phase: 'preparation', dans: 0, rang: 0 });
		expect(p('2031-06-10')).toMatchObject({ phase: 'preparation', dans: -365 });
	});
	it('les mois passent, puis le jardin attend, même des années', () => {
		const v = { date: '2030-03-25' };
		expect(jardin(v, '2030-03-25')).toMatchObject({ annee: 1, voie: 0, tour: 0, mois: 0, attente: false, prochain: '2031-03-25' });
		expect(jardin(v, '2030-04-24').mois).toBe(0);
		expect(jardin(v, '2030-04-25').mois).toBe(1);
		expect(jardin(v, '2031-03-24')).toMatchObject({ mois: 11, attente: false });
		expect(jardin(v, '2031-03-25')).toMatchObject({ annee: 1, mois: 12, attente: true });
		expect(jardin(v, '2036-01-01')).toMatchObject({ annee: 1, mois: 12, attente: true });
	});
	it('un geste par anniversaire ; une année manquée ne retire rien', () => {
		const v = { date: '2030-03-25', 'renouvelee:2031': 'oui', 'renouvelee:2034': 'oui' };
		expect(jardin(v, '2034-03-25')).toMatchObject({ annee: 3, voie: 2, tour: 0, mois: 0, dernier: 2034, prochain: '2035-03-25' });
		expect(jardin({ ...v, 'renouvelee:2035': 'oui' }, '2035-04-01')).toMatchObject({ annee: 4, voie: 0, tour: 1 });
	});
	it('après neuf ans, le jardin reste entier et continue', () => {
		const v = Object.fromEntries([['date', '2030-03-25'], ...Array.from({ length: 9 }, (_, i) => [`renouvelee:${2031 + i}`, 'oui'])]);
		const e = jardin(v, '2039-04-25');
		expect(e).toMatchObject({ annee: 10, tour: 2, voie: 0 });
		expect(moisDuDessin(e)).toBe(108);
	});
	it('29 février : 1er mars les années communes', () => {
		expect(anniversaire('2028-02-29', 2029)).toBe('2029-03-01');
		expect(jardin({ date: '2028-02-29' }, '2029-02-28').attente).toBe(false);
		expect(jardin({ date: '2028-02-29' }, '2029-03-01').attente).toBe(true);
	});
	it('un renouvellement d’avant la date corrigée, ou annulé, ne compte pas', () => {
		const v = { date: '2032-03-25', 'renouvelee:2031': 'oui', 'renouvelee:2033': '' };
		expect(jardin(v, '2033-04-01').annee).toBe(1);
	});
});

describe('gestes', () => {
	beforeEach(async () => {
		await db.meta.clear();
		await db.pratiques.clear();
		await db.faits.clear();
	});
	it('prévoir, consacrer, renouveler en retard, annuler', async () => {
		await prevoir('2030-06-10');
		expect(etatDuJardin(await lireJardin(), '2030-06-10').phase).toBe('preparation');
		await consacrer('2030-06-10');
		await renouveler('2031-06-09'); // trop tôt : sans effet
		expect(etatDuJardin(await lireJardin(), '2031-06-10')).toMatchObject({ annee: 1, attente: true });
		await renouveler('2033-02-01'); // en retard : compte pour l'anniversaire de 2032
		await renouveler('2033-02-01'); // deux touchers : une seule année
		expect(etatDuJardin(await lireJardin(), '2033-02-01')).toMatchObject({ annee: 2, dernier: 2032, mois: 7 });
		await annulerRenouvellement(2032);
		expect(etatDuJardin(await lireJardin(), '2033-02-01')).toMatchObject({ annee: 1, attente: true });
	});
	it('deux appareils : les gestes se réunissent, l’annulation la plus récente l’emporte', () => {
		const a = carnet({ date: '2030-06-10', 'renouvelee:2031': 'oui' });
		const b = carnet({ 'renouvelee:2031': '', 'renouvelee:2032': 'oui' }, '2032-07-01T00:00:00.000Z');
		for (const c of [fusionnerReponses(a, b), fusionnerReponses(b, a)])
			expect(etatDuJardin(c, '2032-08-01')).toMatchObject({ annee: 2, dernier: 2032 });
	});
	it('sans jardin, les pratiques de la base sont rendues telles quelles', async () => {
		await db.pratiques.bulkPut(plan);
		expect(await lirePratiques()).toEqual(await db.pratiques.toArray());
	});
});

const annee = lire('calendar/2026-2027.json') as Jour[] | { jours: Jour[] };
const jours = Array.isArray(annee) ? annee : annee.jours;
const plan = pratiquesDuPlan(jours, []).map((b) => {
	const p = { ...b, creeLe: 'x', modifieLe: 'x' } as Pratique;
	return { ...p, original: contenu(p) } as Pratique;
});
const livree = plan.find((p) => /^plan:\d{4}:preparation-a-la-consecration/.test(p.id))!;
const renouvellement = plan.find((p) => /^plan:\d{4}:consecration-a-jesus/.test(p.id))!;
const AVANT = '2027-01-01';

describe('les trente-trois jours à la date de la personne', () => {
	const pour = (v: Record<string, string>, faits: { pratiqueId: string }[] = [], ps = plan, a = AVANT) =>
		pratiquesDuJardin(ps, carnet(v), faits, a);
	const ids = (ps: Pratique[]) => ps.map((p) => p.id);

	it('aucune date : la même liste', () => {
		expect(pratiquesDuJardin(plan, undefined, [], AVANT)).toBe(plan);
		expect(pour({ preparation: 'non' })).toBe(plan);
	});
	it('jour choisi : une seule fois, juste avant lui ; les autres pratiques ne bougent pas', () => {
		const ps = pour({ prevue: '2027-08-15' });
		expect(ids(ps)).not.toContain(livree.id);
		expect(ids(ps)).not.toContain(renouvellement.id);
		const p = ps.find((x) => x.id === PREPARATION)!;
		const o = occurrences(p.regle, '2027-01-01', '2029-12-31');
		expect([o.length, o[0].date, o.at(-1)!.date]).toEqual([33, '2027-07-13', '2027-08-14']);
		expect(
			occurrenceDu(
				ps.find((x) => x.id === CONSECRATION)!,
				'2027-08-15'
			)
		).toBeTruthy();
		expect(ps.filter((x) => plan.includes(x))).toEqual(plan.filter((x) => x !== livree && x !== renouvellement));
	});
	it('consécration faite : chaque année, avant l’anniversaire', () => {
		const p = pour({ date: '2025-12-08' }).find((x) => x.id === PREPARATION)!;
		expect(occurrences(p.regle, '2027-06-01', '2028-06-01').map((o) => o.date)).toMatchObject({ 0: '2027-11-05', 32: '2027-12-07' });
	});
	it('ce que l’utilisateur a réglé, masqué ou coché garde ses jours', () => {
		const masquee = plan.map((p) => (p === livree ? { ...p, active: false } : p));
		expect(ids(pour({ date: '2025-12-08' }, [], masquee))).toContain(livree.id);
		expect(ids(pour({ date: '2025-12-08' }, [], masquee))).not.toContain(PREPARATION);
		expect(ids(pour({ date: '2025-12-08' }, [{ pratiqueId: livree.id }]))).toContain(livree.id);
		expect(ids(pour({ date: '2025-12-08' }, [], plan, '2027-07-01'))).toContain(livree.id);
	});
	it('« ne pas montrer » : ni à sa date, ni à celle de tous', () => {
		const ps = ids(pour({ date: '2025-12-08', preparation: 'non' }));
		expect(ps).not.toContain(PREPARATION);
		expect(ps).not.toContain(livree.id);
		expect(ps).toContain(CONSECRATION);
	});
	it('journee() dit les mêmes pages qu’à la date de tous, au même rang', () => {
		const programme = lire('programme/programme.json') as Programme;
		const debut = (livree.regle as { debut: string }).debut;
		const pages = (ps: Pratique[], date: string, id: string) =>
			journee(programme, { jour: { date }, pratiques: ps })
				.lignes.find((l) => l.id === id)
				?.sections.map(({ origine: _o, ...s }) => s);
		const miennes = pour({ prevue: '2027-08-15' });
		const plus = (s: string, n: number) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
		for (const n of [0, 12, 19, 26, 32]) {
			const attendu = pages(plan, plus(debut, n), livree.id);
			expect(attendu?.length, String(n)).toBeGreaterThan(0);
			expect(pages(miennes, plus('2027-07-13', n), PREPARATION), String(n)).toEqual(attendu);
		}
	});
});

describe('le temps choisi ne cache pas la date choisie', () => {
	const programme = lire('programme/programme.json') as Programme;
	const parus = (date: string, v: Record<string, string> | undefined, reponses: Record<string, string>, rang: Rang) => {
		const ps = pratiquesDuJardin(plan, v && carnet(v), [], date);
		const jr = journee(programme, { pratiques: ps, jour: jours.find((j) => j.date === date)!, reponses });
		return lignesAuRang(jr, ps, rang)
			.map((l) => l.id)
			.filter((id) => /consecration/.test(id));
	};
	// ceux qui ont commencé par les quatre prières seules, puis les trois temps
	const temps: [string, Record<string, string>, Rang][] = [
		['quatre', ECARTES.essentiel, 'praecipua'],
		...NIVEAUX.map((n): [string, Record<string, string>, Rang] => [n.id, { ...ECARTES[n.id], [CLE_TEMPS]: n.id }, n.rang])
	];
	it.each(temps)('%s', (nom, reponses, rang) => {
		for (const v of [{ prevue: '2027-08-15' }, { date: '2026-08-15' }] as Record<string, string>[]) {
			expect(parus('2027-07-20', v, reponses, rang)).toEqual([PREPARATION]);
			expect(parus('2027-08-15', v, reponses, rang)).toEqual([CONSECRATION]);
			// la case ne retire que les trente-trois jours
			expect(parus('2027-07-20', { ...v, preparation: 'non' }, reponses, rang)).toEqual([]);
			expect(parus('2027-08-15', { ...v, preparation: 'non' }, reponses, rang)).toEqual([CONSECRATION]);
		}
		// sans date au jardin, la série du plan suit le temps choisi, comme avant
		expect(parus('2027-03-03', undefined, reponses, rang)).toHaveLength(nom === 'quatre' || nom === 'essentiel' ? 0 : 1);
	});
});

describe('dessin et lectures', () => {
	it('même mois, même image ; chaque mois pousse ; rien d’illisible', () => {
		const vues = Array.from({ length: 109 }, (_, m) => dessinDuJardin(m, 'x'));
		expect(dessinDuJardin(55, 'x')).toBe(vues[55]);
		expect(new Set(vues).size).toBe(109);
		for (const v of vues) expect(v).not.toMatch(/NaN|undefined|Infinity/);
	});
	it('toutes les couleurs du dessin sont définies, de jour', () => {
		const css = readFileSync('src/lib/design/jardin.css', 'utf-8');
		const utiles = new Set([0, 20, 60, 108].flatMap((m) => [...dessinDuJardin(m, 'x').matchAll(/var\((--j-[\w-]+)\)/g)].map((x) => x[1])));
		expect([...utiles].filter((v) => !css.includes(`${v}:`))).toEqual([]);
	});
	it('cent huit lectures, chacune une seule fois, toutes dans leur recueil', () => {
		type L = { tome: number; page: number; titre: string; minutes: number; corps?: string };
		const d = lire('programme/jardin.json') as { tours: { recueil: string; lectures: L[][] }[] };
		expect(d.tours.map((t) => t.lectures.map((l) => l.length))).toEqual(Array(3).fill([12, 12, 12]));
		const vues = new Set<string>();
		for (const { recueil, lectures } of d.tours) {
			const entrees = lire(`recueils/${recueil}.json`).entrees as L[];
			for (const l of lectures.flat()) {
				vues.add(`${recueil}|${l.tome}|${l.page}|${l.titre}`);
				const e = entrees.filter((x) => x.tome === l.tome && x.page === l.page && x.titre === l.titre);
				expect(e.length, l.titre).toBe(1);
				expect(l.minutes, l.titre).toBe(Math.round(e[0].corps!.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length / 200));
			}
		}
		expect(vues.size).toBe(108);
	});
});
