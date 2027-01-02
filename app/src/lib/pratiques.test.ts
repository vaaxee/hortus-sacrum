import { describe, expect, it } from 'vitest';
import { etat, occurrences, recommencer, regleEnClair } from './pratiques.ts';
import type { Pratique, Regle } from './types.ts';

const dates = (r: Regle, de: string, a: string) => occurrences(r, de, a).map((o) => o.date);
const pratique = (regle: Regle): Pratique => ({
	id: 'p',
	origine: 'personnel',
	titre: 'Essai',
	type: 'jours_comptes',
	regle,
	textes: [],
	promesses: '',
	indulgence: '',
	source: { ouvrage: '', edition: '', page: '', url: '' },
	notes: '',
	active: true,
	creeLe: '',
	modifieLe: ''
});

describe('occurrences', () => {
	it('sept dimanches avant le 19 mars 2027 (plan accepté : 31 janv. – 14 mars)', () => {
		const r: Regle = { genre: 'avant_fete', nombre: 7, jourSemaine: 0, mois: 3, jour: 19 };
		const d = dates(r, '2027-01-01', '2027-12-31');
		expect(d[0]).toBe('2027-01-31');
		expect(d[6]).toBe('2027-03-14');
		expect(d).toHaveLength(7);
	});
	it('neuvaine : les neuf jours avant le 8 décembre', () => {
		const r: Regle = { genre: 'avant_fete', nombre: 9, jourSemaine: null, mois: 12, jour: 8 };
		expect(dates(r, '2026-11-01', '2026-12-31')).toEqual([
			'2026-11-29',
			'2026-11-30',
			'2026-12-01',
			'2026-12-02',
			'2026-12-03',
			'2026-12-04',
			'2026-12-05',
			'2026-12-06',
			'2026-12-07'
		]);
	});
	it('treize mardis de suite à partir du 16 mars 2027 (finit le 8 juin)', () => {
		const r: Regle = { genre: 'consecutifs', nombre: 13, jourSemaine: 2, debut: '2027-03-16' };
		const o = occurrences(r, '2027-01-01', '2027-12-31');
		expect(o[0]).toEqual({ date: '2027-03-16', rang: 1, total: 13 });
		expect(o[12].date).toBe('2027-06-08');
	});
	it('neuf premiers vendredis à partir de décembre 2026', () => {
		const r: Regle = { genre: 'mensuel', rang: 1, jourSemaine: 5, nombre: 9, debut: '2026-12-04' };
		const d = dates(r, '2026-11-01', '2027-12-31');
		expect(d.slice(0, 3)).toEqual(['2026-12-04', '2027-01-01', '2027-02-05']);
		expect(d).toHaveLength(9);
		expect(d[8]).toBe('2027-08-06');
	});
	it('veille du premier vendredi (Heure sainte)', () => {
		const r: Regle = { genre: 'mensuel', rang: 1, jourSemaine: 5, decalage: -1 };
		// le 31 décembre est la veille du premier vendredi de janvier 2027
		expect(dates(r, '2026-12-01', '2026-12-31')).toEqual(['2026-12-03', '2026-12-31']);
	});
	it('trentain : trente jours de suite', () => {
		const r: Regle = { genre: 'consecutifs', nombre: 30, jourSemaine: null, debut: '2026-11-13' };
		const o = occurrences(r, '2026-11-01', '2026-12-31');
		expect(o).toHaveLength(30);
		expect(o[29]).toEqual({ date: '2026-12-12', rang: 30, total: 30 });
	});
});

describe('etat', () => {
	const r: Regle = { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: '2026-11-10' };
	it('compte les jours faits et repère les jours manqués', () => {
		const e = etat(pratique(r), '2026-11-13', new Set(['2026-11-10', '2026-11-12']));
		expect(e.phase).toBe('en_cours');
		expect(e.faites).toBe(2);
		expect(e.manquees.map((o) => o.date)).toEqual(['2026-11-11']);
		expect(e.prochaine?.rang).toBe(4);
	});
	it('pas de jour manqué avant le premier jour coché', () => {
		expect(etat(pratique(r), '2026-11-13', new Set()).manquees).toEqual([]);
		expect(etat(pratique(r), '2026-11-13', new Set(['2026-11-11'])).manquees.map((o) => o.date)).toEqual(['2026-11-12']);
	});
	it('série à venir, puis terminée', () => {
		expect(etat(pratique(r), '2026-11-01', new Set()).phase).toBe('a_venir');
		expect(etat(pratique(r), '2026-11-10', new Set()).phase).toBe('en_cours'); // premier jour : encore à temps
		expect(etat(pratique(r), '2026-12-01', new Set()).phase).toBe('terminee');
	});
	it('recommencer repart d’aujourd’hui', () => {
		const n = recommencer(r, '2026-11-13');
		expect(occurrences(n, '2026-11-01', '2026-12-31')[0].date).toBe('2026-11-13');
	});
});

describe('regleEnClair', () => {
	it('dit la règle en français', () => {
		expect(regleEnClair({ genre: 'avant_fete', nombre: 7, jourSemaine: 0, mois: 3, jour: 19 })).toBe('les 7 dimanches avant le 19 mars');
		expect(regleEnClair({ genre: 'mensuel', rang: 1, jourSemaine: 5 })).toBe('le premier vendredi de chaque mois');
	});
});

describe('données anciennes ou incomplètes', () => {
	it('une règle absente ou sans jour de semaine valide ne plante ni ne boucle', async () => {
		const { occurrences } = await import('./pratiques.ts');
		expect(occurrences(undefined, '2026-01-01', '2026-12-31')).toEqual([]);
		const r = { genre: 'avant_fete', mois: 12, jour: 8, nombre: 9 } as unknown as Parameters<typeof occurrences>[0];
		expect(() => occurrences(r, '2026-01-01', '2026-12-31')).not.toThrow();
	});
});

describe('série jamais commencée (audit du 20 nov.)', () => {
	// « Douze samedis avant l'Immaculée Conception » : la série du plan s'ouvre le 19 septembre 2026
	const r: Regle = { genre: 'avant_fete', nombre: 12, jourSemaine: 6, mois: 12, jour: 8 };
	it('ouverte depuis septembre, aucune coche : non commencée, pas en cours', () => {
		const e = etat(pratique(r), '2026-11-20', new Set());
		expect(e.serie[0].date).toBe('2026-09-19');
		expect(e.faites).toBe(0);
		expect(e.phase).toBe('non_commencee');
		expect(e.manquees).toEqual([]);
	});
	it('un seul samedi coché suffit : en cours', () => {
		expect(etat(pratique(r), '2026-11-20', new Set(['2026-11-14'])).phase).toBe('en_cours');
	});
	it('le premier jour, rien n’est encore manqué : en cours', () => {
		expect(etat(pratique(r), '2026-09-19', new Set()).phase).toBe('en_cours');
	});
});

describe('neuvaine dite une année sur deux', () => {
	const r: Regle = { genre: 'avant_fete', nombre: 9, jourSemaine: null, mois: 3, jour: 19, annees: 'paires' };
	it('après l’avoir dite, la suivante est à venir, deux ans plus tard : elle n’est pas « passée »', () => {
		for (const jour of ['2026-12-26', '2027-03-12', '2026-03-19', '2028-03-19']) {
			const e = etat(pratique(r), jour, new Set());
			expect(e.phase).toBe('a_venir');
			expect(e.prochaine?.date).toBe(jour < '2028-03-10' ? '2028-03-10' : '2030-03-10');
		}
	});
});

describe('série mensuelle suivie de mois sans compteur (« ensuite », 28 déc. 2026)', () => {
	const r: Regle = { genre: 'mensuel', rang: 1, jourSemaine: 5, nombre: 9, debut: '2026-12-04', ensuite: 3 };
	const NEUF = [
		'2026-12-04',
		'2027-01-01',
		'2027-02-05',
		'2027-03-05',
		'2027-04-02',
		'2027-05-07',
		'2027-06-04',
		'2027-07-02',
		'2027-08-06'
	];
	it('neuf mois comptés, puis trois sans compteur, et rien après', () => {
		const o = occurrences(r, '2026-01-01', '2029-12-31');
		expect(o.map((x) => x.date)).toEqual([...NEUF, '2027-09-03', '2027-10-01', '2027-11-05']);
		expect(o.map((x) => x.rang)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 0, 0]);
		expect(o.map((x) => x.total)).toEqual([9, 9, 9, 9, 9, 9, 9, 9, 9, 0, 0, 0]);
	});
	it('sans « ensuite » (ou nul) : la série seule, comme avant', () => {
		const { ensuite: _, ...sans } = r as Regle & { ensuite?: number };
		void _;
		expect(dates(sans as Regle, '2026-01-01', '2029-12-31')).toEqual(NEUF);
		expect(dates({ ...r, ensuite: 0 } as Regle, '2026-01-01', '2029-12-31')).toEqual(NEUF);
	});
	it('après la série achevée : neuf sur neuf, aucun jour manqué, pratique permanente jusqu’au dernier mois', () => {
		const e = etat(pratique(r), '2027-09-10', new Set(NEUF));
		expect(e.faites).toBe(9);
		expect(e.serie).toHaveLength(9);
		expect(e.manquees).toEqual([]);
		expect(e.phase).toBe('permanente');
		expect(e.prochaine?.date).toBe('2027-10-01');
		expect(etat(pratique(r), '2027-12-01', new Set(NEUF)).phase).toBe('terminee');
	});
	it('les mois sans compteur ne sont jamais des jours manqués', () => {
		const e = etat(pratique(r), '2027-09-10', new Set(['2026-12-04']));
		expect(e.manquees.every((o) => o.total === 9)).toBe(true);
		expect(e.manquees.map((o) => o.date)).not.toContain('2027-09-03');
		// pendant la série : comme avant
		const enCours = etat(pratique(r), '2027-03-10', new Set(['2026-12-04', '2027-01-01']));
		expect([enCours.phase, enCours.faites, enCours.serie.length]).toEqual(['en_cours', 2, 9]);
		expect(enCours.manquees.map((o) => o.date)).toEqual(['2027-02-05', '2027-03-05']);
	});
	it('dite en clair, avec la suite', () => {
		expect(regleEnClair(r)).toBe(
			'le premier vendredi de chaque mois, 9 mois de suite à partir de décembre 2026, puis chaque mois jusqu’en novembre 2027'
		);
	});
	it('recommencée : la suite sans compteur est gardée', () => {
		expect(recommencer(r, '2027-02-10')).toEqual({ ...r, debut: '2027-02-10' });
	});
});

describe('occurrences et changement d’heure', () => {
	// un téléphone en France : d'un côté à l'autre du changement d'heure, le jour est le même
	it('la neuvaine de la Toussaint paraît chacun de ses neuf jours, à l’heure de Paris', () => {
		const avant = process.env.TZ;
		process.env.TZ = 'Europe/Paris';
		try {
			const toussaint: Regle = { genre: 'avant_fete', nombre: 9, jourSemaine: null, mois: 11, jour: 1 };
			for (let j = 23; j <= 31; j++) expect(dates(toussaint, `2027-10-${j}`, `2027-10-${j}`)).toEqual([`2027-10-${j}`]);
		} finally {
			if (avant === undefined) delete process.env.TZ;
			else process.env.TZ = avant;
		}
	});
});
