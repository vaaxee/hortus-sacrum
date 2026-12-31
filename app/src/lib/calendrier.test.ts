import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { separer } from '../../scripts/martyrologe.mjs';
import {
	anneesPossibles,
	avecReports,
	CALENDRIER_LIVRE,
	fetesDes,
	horsDuCalendrier,
	jourDu,
	moisDu,
	noteDuReport,
	observances,
	RANG,
	rangAffiche,
	rangLisible,
	type Jour
} from './calendrier.ts';

/** Un faux serveur : chaque année liturgique y a ses propres jours ; note les fichiers demandés. */
function serveur(annees: Record<string, string[]>) {
	const lus: string[] = [];
	const f = (async (u: string) => {
		if (u.includes('/martyrologe/')) return { ok: true, json: async () => ({ eloges: [], jours: {} }) };
		const a = u.match(/(\d{4}-\d{4})\.json$/)![1];
		lus.push(a);
		return annees[a] ? { ok: true, json: async () => annees[a].map((date) => ({ date })) } : { ok: false };
	}) as unknown as typeof fetch;
	return { f, lus };
}

describe('années livrées', () => {
	it('les bornes annoncées sont celles des fichiers', () => {
		const dossier = new URL('../../../data/calendar/', import.meta.url);
		const fichiers = readdirSync(dossier)
			.filter((f) => /^\d{4}-\d{4}\.json$/.test(f))
			.sort();
		const jours = (f: string) => JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[];
		expect(CALENDRIER_LIVRE).toEqual({ debut: jours(fichiers[0])[0].date, fin: jours(fichiers.at(-1)!).at(-1)!.date });
		expect(['2025-11-29', '2025-11-30', '2031-11-29', '2031-11-30'].map(horsDuCalendrier)).toEqual([true, false, false, true]);
	});
	it('un réseau coupé n’est pas gardé pour une absence : la demande suivante réessaie', async () => {
		const coupe = (async () => {
			throw new TypeError('Failed to fetch');
		}) as unknown as typeof fetch;
		expect(await jourDu('2030-06-01', coupe)).toBeUndefined();
		expect((await jourDu('2030-06-01', serveur({ '2029-2030': ['2030-06-01'] }).f))?.date).toBe('2030-06-01');
	});
});

describe('jourDu : une seule année lue quand une suffit', () => {
	it('commence par l’année liturgique probable', () => {
		expect(anneesPossibles('2026-12-24')).toEqual([2026, 2025]);
		expect(anneesPossibles('2027-01-01')).toEqual([2026, 2027]);
		expect(anneesPossibles('2026-11-26')).toEqual([2025, 2026]);
	});
	// le cache est par année : chaque essai prend des années à lui
	it('en décembre, ne lit pas l’année qui finit', async () => {
		const { f, lus } = serveur({ '2101-2102': ['2101-12-24'] });
		expect((await jourDu('2101-12-24', f))?.date).toBe('2101-12-24');
		expect(lus).toEqual(['2101-2102']);
	});
	it('fin novembre et début décembre, passe à l’autre année si le jour n’est pas dans la première', async () => {
		const { f, lus } = serveur({ '2110-2111': ['2111-11-28'], '2111-2112': ['2111-11-29', '2111-12-03'] });
		expect((await jourDu('2111-11-28', f))?.date).toBe('2111-11-28');
		expect((await jourDu('2111-12-03', f))?.date).toBe('2111-12-03');
		expect(lus).toEqual(['2110-2111', '2111-2112']);
	});
	it('rend undefined hors des années générées', async () => {
		expect(await jourDu('2121-12-24', serveur({}).f)).toBeUndefined();
	});
	it('moisDu : un mois d’octobre ne lit qu’une année, novembre les deux', async () => {
		const { f, lus } = serveur({ '2130-2131': ['2131-10-01', '2131-11-27'], '2131-2132': ['2131-11-30'] });
		expect(await moisDu(2131, 10, f)).toHaveLength(1);
		expect(lus).toEqual(['2130-2131']);
		expect(await moisDu(2131, 11, f)).toHaveLength(2);
	});
});

describe('martyrologe à part (scripts/martyrologe.mjs)', () => {
	const dossier = new URL('../../../data/calendar/', import.meta.url);
	const livrees = Object.fromEntries(
		readdirSync(dossier).map((f) => [f, JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[]])
	);
	const { annees, mois } = separer(livrees);
	const site = (async (u: string) => {
		const nom = u.split('/').pop()!;
		const x = u.includes('/martyrologe/') ? mois[nom.slice(0, 2)] : annees[nom];
		return x ? { ok: true, json: async () => structuredClone(x) } : { ok: false };
	}) as unknown as typeof fetch;

	it('chaque jour des années livrées se relit tel que le moteur l’a écrit, mot pour mot', async () => {
		vi.resetModules();
		const neuf = await import('./calendrier.ts');
		let n = 0;
		for (const j of Object.values(livrees).flat()) {
			const { fetes: _f, report: _r, ...lu } = (await neuf.jourDu(j.date, site))!;
			if (JSON.stringify(lu.martyrologe) !== JSON.stringify(j.martyrologe)) expect(lu.martyrologe, j.date).toEqual(j.martyrologe);
			expect({ ...lu, martyrologe: 0 }, j.date).toEqual({ ...j, martyrologe: 0 });
			n++;
		}
		expect(n).toBeGreaterThan(2180);
	});
	it('éloges illisibles faute de réseau : le jour manque, et la demande suivante réessaie', async () => {
		vi.resetModules();
		const neuf = await import('./calendrier.ts');
		const coupe = (async (u: string) => {
			if (u.includes('/martyrologe/')) throw new TypeError('Failed to fetch');
			return site(u);
		}) as unknown as typeof fetch;
		expect(await neuf.jourDu('2027-01-20', coupe)).toBeUndefined();
		expect((await neuf.jourDu('2027-01-20', site))?.martyrologe.length).toBeGreaterThan(0);
	});
});

describe('fetesDes : dates où les fêtes sont célébrées, translation comprise', () => {
	it('réunit les années liturgiques touchées, chacune une fois ; le sanctoral seulement', async () => {
		const annees: Record<string, object[]> = {
			'2140-2141': [
				{ date: '2141-03-25', fichier_divinum_officium: 'Tempora/Quad6-0' },
				{ date: '2141-04-09', fichier_divinum_officium: 'Sancti/03-25' }
			],
			'2141-2142': [{ date: '2142-03-25', fichier_divinum_officium: 'Sancti/03-25' }]
		};
		const f = (async (u: string) => {
			const l = annees[u.match(/(\d{4}-\d{4})\.json$/)![1]];
			return l ? { ok: true, json: async () => l } : { ok: false };
		}) as unknown as typeof fetch;
		expect(await fetesDes(['2141-03-25', '2141-04-09', '2142-03-25', '2151-01-01'], f)).toEqual({
			'Sancti/03-25': ['2141-04-09', '2142-03-25']
		});
	});
});

describe('observances : jeûnes et abstinences du mois, lus dans le calendrier', () => {
	const annee = JSON.parse(readFileSync(new URL('../../../data/calendar/2026-2027.json', import.meta.url), 'utf-8')) as Jour[];
	const mois = (m: string) => observances(annee.filter((j) => j.date.startsWith(m)));
	const jours = (o: { dates: string[] }) => o.dates.map((d) => Number(d.slice(8)));

	it('décembre 2026 : jeûne avec abstinence et abstinence séparés, pas d’abstinence le vendredi de Noël', () => {
		const o = mois('2026-12');
		expect(o.map((x) => [x.id, x.libelle, jours(x)])).toEqual([
			['JA', 'Jeûne et abstinence', [16, 18, 19, 24]],
			['A', 'Abstinence', [4, 11]]
		]);
		expect(new Date('2026-12-25T12:00:00').getDay()).toBe(5);
		expect(o.flatMap((x) => x.dates)).not.toContain('2026-12-25');
	});
	it('janvier 2027 : le libellé nuancé du 1er garde sa ligne, mot pour mot', () => {
		expect(mois('2027-01').map((x) => [x.id, x.libelle, jours(x)])).toEqual([
			['A', 'Abstinence (sauf là où la Circoncision est fête de précepte)', [1]],
			['A-2', 'Abstinence', [8, 15, 22, 29]]
		]);
	});
	it('mars 2027 : trois lignes, le Samedi saint à part', () => {
		expect(mois('2027-03').map((x) => [x.id, x.libelle, jours(x)])).toEqual([
			['JA', 'Jeûne et abstinence', [5, 6, 12, 13, 19, 20, 26]],
			['JA-2', 'Jeûne et abstinence jusqu’à midi', [27]],
			['J', 'Jeûne', [1, 2, 3, 4, 8, 9, 10, 11, 15, 16, 17, 18, 22, 23, 24, 25]]
		]);
	});
	it('chaque jour marqué du calendrier figure une fois, sous son libellé ; identifiants uniques', () => {
		for (let m = 1; m <= 12; m++) {
			const du = annee.filter((j) => Number(j.date.slice(5, 7)) === m);
			const o = observances(du);
			expect(new Set(o.map((x) => x.id)).size).toBe(o.length);
			const attendu = du.filter((j) => j.jeune_abstinence).map((j) => `${j.date} ${j.jeune_abstinence!.libelle}`);
			expect(o.flatMap((x) => x.dates.map((d) => `${d} ${x.libelle}`)).sort()).toEqual(attendu.sort());
		}
	});
	it('un mois sans observance : rien', () => {
		expect(observances([{ date: '2027-04-04', jeune_abstinence: null }])).toEqual([]);
	});
});

describe('dimanche dans l’octave de Noël dit le 30 décembre', () => {
	const dossier = new URL('../../../data/calendar/', import.meta.url);
	const annees = readdirSync(dossier)
		.filter((f) => f.endsWith('.json'))
		.sort()
		.map((f) => JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[]);
	const jours = annees.flatMap(avecReports);
	const enSemaine = (j: Jour) => new Date(j.date + 'T12:00:00').getDay() !== 0;

	it('toutes les années livrées : la note le 30 décembre de 2025, 2026 et 2027, et nul autre jour', () => {
		expect(jours.filter((j) => noteDuReport(j)).map((j) => [j.date, noteDuReport(j)])).toEqual([
			[
				'2025-12-30',
				'Le dimanche 28 décembre est pris par une fête double de 2e classe (Les Saints Innocents)\u00a0: l’office du dimanche dans l’octave de Noël se dit le 30 décembre.'
			],
			[
				'2026-12-30',
				'Le dimanche 27 décembre est pris par une fête double de 2e classe (S. Jean, Apôtre et Évangéliste)\u00a0: l’office du dimanche dans l’octave de Noël se dit le 30 décembre.'
			],
			[
				'2027-12-30',
				'Le dimanche 26 décembre est pris par une fête double de 2e classe (S. Étienne, Protomartyr)\u00a0: l’office du dimanche dans l’octave de Noël se dit le 30 décembre.'
			]
		]);
	});
	it('Noël un dimanche (hors des années livrées) : la fête de 1re classe est nommée', () => {
		const jour = (date: string, office: string, rang: string, fichier: string) =>
			({ date, office, rang, fichier_divinum_officium: fichier }) as Jour;
		const [, , trente] = avecReports([
			jour('2033-12-25', 'Nativité de Notre-Seigneur Jésus-Christ', '1re cl.', 'Sancti/12-25'),
			jour('2033-12-26', 'S. Étienne, Protomartyr', '2e cl.', 'Sancti/12-26'),
			jour('2033-12-30', 'Dimanche dans l’octave de Noël', 'dim.', 'Tempora/Nat1-0')
		]);
		expect(noteDuReport(trente)).toContain('Le dimanche 25 décembre est pris par une fête double de 1re classe (Nativité');
	});
	it('l’office d’un dimanche dit en semaine se montre semi-double, le dimanche même reste « dimanche »', () => {
		const autres = jours.filter((j) => rangAffiche(j) !== j.rang);
		// trois 30 décembre, et les dimanches après l'Épiphanie anticipés au samedi
		expect(autres.map((j) => j.date)).toEqual([
			'2025-12-30',
			'2026-01-31',
			'2026-12-30',
			'2027-01-23',
			'2027-12-30',
			'2028-02-12',
			'2030-02-16',
			'2031-02-08'
		]);
		for (const j of autres) expect(rangLisible(j)).toBe('semi-double');
		for (const j of jours.filter((x) => !autres.includes(x))) expect(rangLisible(j)).toBe(RANG[j.rang] ?? j.rang);
		for (const j of jours.filter(enSemaine)) expect(rangLisible(j), j.date).not.toBe('dimanche');
	});
	it('n’ajoute que `report` : le nom, le rang et le reste du jour ne changent pas', () => {
		expect(jours.map(({ report: _, ...j }) => j)).toEqual(annees.flat());
	});
});
