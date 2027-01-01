/**
 * Propre de France dans l'app, sur toutes les dates où il change un office (données réelles). Les dates et les rangs
 * eux-mêmes sont prouvés par engine/tests/test_propre_france.py, un test par fête avec sa source.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { anneeLiturgique, dansLAnnee, RANG, type Jour } from './calendrier.ts';
import { breviaireDuJour, horsDuBreviaire, oraisonDuJour } from './office/breviaire.ts';
import { journee } from './programme/journee.ts';
import { calendrierDe, calendrierDeFrance, corps, planDe, PROGRAMME } from './programme/donnees-de-test.ts';
import { avecFrance, franceActive, manquesDuBreviaire, noteDeRemise, officeAVenir, sansDoublon } from './propre-de-france.ts';

const ANNEES = readdirSync('../data/calendar')
	.filter((f) => /^\d{4}-\d{4}\.json$/.test(f))
	.map((f) => f.replace('.json', ''));
const UNIVERSEL = new Map(ANNEES.flatMap((a) => calendrierDe(a).map((j) => [j.date, j] as const)));
const FRANCE = new Map(ANNEES.flatMap((a) => calendrierDeFrance(a).map((j) => [j.date, j] as const)));
const CHANGES = [...FRANCE.values()].filter((j) => j.universel);
const lendemain = (d: string) => new Date(Date.parse(d + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
const clair = (r: string) => RANG[r] ?? r;
const manques = (d: string) => manquesDuBreviaire(FRANCE.get(d), FRANCE.get(lendemain(d)), clair);

/** Ce que l'app servirait : les années jointes comme par seed.mjs, et le Bréviaire livré. */
const servir = (async (u: string) => {
	const a = /calendar\/(\d{4}-\d{4})\.json$/.exec(u)?.[1];
	try {
		if (a) {
			const { jours } = JSON.parse(readFileSync(`../data/calendar-france/${a}.json`, 'utf-8'));
			const annee = JSON.parse(readFileSync(`../data/calendar/${a}.json`, 'utf-8')) as Jour[];
			return { ok: true, json: async () => annee.map((j) => ({ ...j, france: jours[j.date] })) };
		}
		const texte = readFileSync(`..${u}`, 'utf-8');
		return { ok: true, json: async () => JSON.parse(texte) };
	} catch {
		return { ok: false };
	}
}) as unknown as typeof fetch;

describe('la couche se pose et s’ôte', () => {
	it('49 jours changent en six ans ; le réglage éteint rend le calendrier universel, jour pour jour', () => {
		expect(CHANGES).toHaveLength(49);
		for (const a of ANNEES) {
			const universel = JSON.parse(readFileSync(`../data/calendar/${a}.json`, 'utf-8')) as Jour[];
			const jointe = universel.map((j) => ({ ...j, france: { office: 'autre' } }));
			expect(avecFrance(jointe, false)).toEqual(universel);
		}
	});
	it('le réglage vaut aussitôt, sans rouvrir l’app', async () => {
		const office = async () => (await dansLAnnee('2027-06-07', servir))?.office;
		expect(await office()).toBe('Ste Jeanne d’Arc, Vierge');
		franceActive.set(false);
		expect(await office()).toBe(UNIVERSEL.get('2027-06-07')!.office);
		expect((await anneeLiturgique(2026, servir))!.some((j) => j.france || j.universel || j.fete_propre)).toBe(false);
		franceActive.set(true);
		expect(await office()).toBe('Ste Jeanne d’Arc, Vierge');
	});
});

describe('la journée de prière, les jours changés', () => {
	it('les mêmes lignes qu’au calendrier universel, sans conflit : l’unicité déjà gardée vaut aussi en France', () => {
		for (const a of ANNEES) {
			const pratiques = planDe(calendrierDe(a));
			expect(planDe(calendrierDeFrance(a)), a).toEqual(pratiques);
			for (const jour of calendrierDeFrance(a).filter((j) => j.universel)) {
				const textes = (j: Jour) => {
					const r = journee(PROGRAMME, { jour: j, pratiques, corps });
					expect(r.conflits, j.date).toEqual([]);
					return r.lignes.map((l) => [l.id, l.sections.map((s) => s.texte ?? s.contenu)]);
				};
				expect(textes(jour), jour.date).toEqual(textes(UNIVERSEL.get(jour.date)!));
			}
		}
	}, 60_000);
});

describe('le Bréviaire ne contredit jamais la date', () => {
	it('un autre office en France : ni heures ni oraison de l’universel ; sinon, ce qui manque est dit', async () => {
		const annee = CHANGES.filter((j) => j.date >= '2026-11-29' && j.date <= '2027-11-27');
		expect(annee).toHaveLength(9);
		const retenus: string[] = [];
		for (const j of annee) {
			const office = await breviaireDuJour(j.date, servir);
			expect(!office, j.date).toBe(officeAVenir(j));
			if (office) expect(manques(j.date), j.date).not.toEqual([]);
			else {
				retenus.push(j.date);
				expect(await oraisonDuJour(j.date, servir), j.date).toBeNull();
				expect(await horsDuBreviaire(j.date, servir), j.date).toBe(false);
			}
		}
		expect(retenus).toEqual(['2027-06-07', '2027-10-01', '2027-10-03', '2027-10-09']);
	});
	it('réglage éteint, les heures de l’universel reviennent', async () => {
		franceActive.set(false);
		expect(await breviaireDuJour('2027-06-07', servir)).not.toBeNull();
		franceActive.set(true);
	});
	it('la veille d’une fête de France, les vêpres sont signalées ; les autres jours, rien', () => {
		for (const j of CHANGES) {
			const veille = new Date(Date.parse(j.date + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
			const fete = officeAVenir(j) || j.rang !== j.universel!.rang;
			expect(
				manques(veille).some((m) => m.startsWith('Demain')),
				veille
			).toBe(fete);
		}
		const touches = new Set(
			CHANGES.flatMap((j) => [j.date, new Date(Date.parse(j.date + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)])
		);
		for (const d of FRANCE.keys()) if (!touches.has(d)) expect(manques(d), d).toEqual([]);
	});
});

describe('fête remise', () => {
	it('seule sainte Jeanne d’Arc l’est, trois fois en six ans ; 2027 dit son doute en une ligne', () => {
		const dites = [...FRANCE.values()].flatMap((j) => (noteDeRemise(j) ? [[j.date, noteDeRemise(j)]] : []));
		expect(dites).toEqual([
			['2026-06-02', 'Fête du 30 mai, remise au premier jour libre.'],
			['2027-06-07', 'Fête du 30 mai, remise après Marie Reine ; cet ordre n’est pas certain.'],
			['2030-06-01', 'Fête du 30 mai, remise au premier jour libre.']
		]);
	});
});

describe('fêtes personnelles', () => {
	const f = (titre: string, profil?: string) => ({ titre, profil });
	const jeanne = FRANCE.get('2028-05-30')!;
	it('la sainte déjà ajoutée ne fait pas une seconde ligne ; les autres fêtes restent', () => {
		const siennes = [
			f('Sainte Jeanne d’Arc'),
			f("Ste Jeanne d'Arc, patronne"),
			f('Sainte Jeanne'),
			f('Anniversaire de Jeanne'),
			f('Jeanne d’Arc', 'patron')
		];
		expect(sansDoublon(siennes, jeanne)).toEqual(siennes.slice(2));
	});
	it('un autre jour, ou au calendrier universel, rien n’est ôté', () => {
		const sienne = [f('Sainte Jeanne d’Arc')];
		expect(sansDoublon(sienne, FRANCE.get('2027-05-30'))).toEqual(sienne);
		expect(sansDoublon(sienne, UNIVERSEL.get('2028-05-30'))).toEqual(sienne);
		expect(sansDoublon(sienne, undefined)).toEqual(sienne);
	});
});
