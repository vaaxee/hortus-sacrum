import { describe, expect, it } from 'vitest';
import {
	actif,
	ajouter,
	avancement,
	combatDuJour,
	archives,
	commencer,
	comparaisons,
	decaler,
	derniersJours,
	ecart,
	jourPrecedent,
	noter,
	prolonger,
	questionsRetenues,
	semaines,
	tendance,
	terminer,
	total,
	valider,
	type CombatExamen
} from './carnet.ts';

const Q = '2026-12-11T10:00:00.000Z';
const vide = (debut = '2026-12-01', id = 'c1'): CombatExamen => ({
	id,
	examenId: 'tronson:charite-defauts',
	questions: [],
	resolution: { livre: true },
	debut,
	comptes: {},
	creeLe: Q,
	modifieLe: Q
});

describe('dates', () => {
	it('décale à travers les mois et les années', () => {
		expect(decaler('2026-12-31', 1)).toBe('2027-01-01');
		expect(decaler('2027-03-01', -1)).toBe('2027-02-28');
		expect(ecart('2026-12-25', '2027-01-01')).toBe(7);
	});
	it('passe le changement d’heure sans perdre de jour', () => {
		expect(decaler('2027-03-27', 1)).toBe('2027-03-28');
		expect(decaler('2027-03-28', 1)).toBe('2027-03-29');
		expect(ecart('2027-03-27', '2027-03-29')).toBe(2);
	});
});

describe('comptes', () => {
	it('total : null si rien de noté, sinon midi + soir', () => {
		expect(total(undefined)).toBeNull();
		expect(total({ midi: null, soir: null })).toBeNull();
		expect(total({ midi: 3, soir: null })).toBe(3);
		expect(total({ midi: 3, soir: 2 })).toBe(5);
	});
	it('noter borne, arrondit, ne modifie pas l’original et date la modification', () => {
		const c = vide();
		const d = noter(c, '2026-12-02', 'midi', 4.6, '2026-12-02T12:00:00.000Z');
		expect(d.comptes['2026-12-02']).toEqual({ midi: 5, soir: null });
		expect(d.modifieLe).toBe('2026-12-02T12:00:00.000Z');
		expect(c.comptes).toEqual({});
		expect(noter(c, '2026-12-02', 'soir', -3, Q).comptes['2026-12-02'].soir).toBe(0);
		expect(noter(c, '2026-12-02', 'soir', 500, Q).comptes['2026-12-02'].soir).toBe(99);
		expect(noter(c, '2026-12-02', 'soir', Number.NaN, Q).comptes['2026-12-02'].soir).toBeNull();
	});
	it('+ et − partent de zéro et ne descendent pas sous zéro', () => {
		let c = ajouter(vide(), '2026-12-02', 'midi', 1, Q);
		c = ajouter(c, '2026-12-02', 'midi', 1, Q);
		expect(c.comptes['2026-12-02'].midi).toBe(2);
		c = ajouter(ajouter(ajouter(c, '2026-12-02', 'midi', -1, Q), '2026-12-02', 'midi', -1, Q), '2026-12-02', 'midi', -1, Q);
		expect(c.comptes['2026-12-02'].midi).toBe(0);
	});
});

describe('semaines et comparaisons (quatre additions)', () => {
	let c = vide('2026-12-01');
	for (const [d, m, s] of [
		['2026-12-01', 4, 3],
		['2026-12-02', 3, 3],
		['2026-12-08', 2, 1],
		['2026-12-09', 1, null]
	] as const) {
		c = noter(c, d, 'midi', m, Q);
		if (s !== null) c = noter(c, d, 'soir', s, Q);
	}
	it('semaines de sept jours depuis le début, moyenne par jour noté', () => {
		const s = semaines(c, '2026-12-09');
		expect(s.map((x) => [x.rang, x.du, x.au, x.total, x.joursNotes])).toEqual([
			[1, '2026-12-01', '2026-12-07', 13, 2],
			[2, '2026-12-08', '2026-12-14', 4, 2]
		]);
		expect(s[0].moyenne).toBe(6.5);
		expect(s[1].moyenne).toBe(2);
	});
	it('un combat terminé s’arrête à sa fin', () => {
		expect(semaines({ ...c, fin: '2026-12-03' }, '2027-01-30')).toHaveLength(1);
	});
	it('jour précédent : le dernier jour noté avant, pas la veille', () => {
		expect(jourPrecedent(c, '2026-12-08')).toBe('2026-12-02');
		expect(jourPrecedent(c, '2026-12-01')).toBeNull();
	});
	it('tendance : moins de chutes = baisse', () => {
		expect(tendance(3, 1)).toBe('baisse');
		expect(tendance(1, 3)).toBe('hausse');
		expect(tendance(2, 2)).toBe('stable');
		expect(tendance(null, 2)).toBeNull();
	});
	it('les trois comparaisons d’un jour', () => {
		expect(comparaisons(c, '2026-12-08')).toEqual({
			dansLeJour: 'baisse',
			jourPrecedent: '2026-12-02',
			dUnJourALautre: 'baisse',
			dUneSemaineALautre: 'baisse'
		});
		const premier = comparaisons(c, '2026-12-01');
		expect(premier.dUnJourALautre).toBeNull();
		expect(premier.dUneSemaineALautre).toBeNull();
	});
	it('les quatorze derniers jours, sans remonter avant le début', () => {
		const j = derniersJours(c, '2026-12-09');
		expect(j).toHaveLength(9);
		expect(j[0].date).toBe('2026-12-01');
		expect(j.at(-1)).toEqual({ date: '2026-12-09', compte: { midi: 1, soir: null }, total: 1 });
		expect(derniersJours(c, '2026-12-30')).toHaveLength(14);
	});
});

describe('un seul combat actif', () => {
	it('commencer archive le combat en cours sans l’effacer', () => {
		const ancien = vide('2026-11-01', 'ancien');
		const { nouveau, archives: a } = commencer(
			[ancien],
			{ id: 'neuf', examenId: 'tronson:humilite-en-general', questions: [3, 1, 3], resolution: { perso: '  Me taire.  ' } },
			'2026-12-11',
			Q
		);
		expect(nouveau).toMatchObject({ id: 'neuf', debut: '2026-12-11', questions: [1, 3], resolution: { perso: 'Me taire.' }, comptes: {} });
		expect(a).toEqual([{ ...ancien, fin: '2026-12-11', modifieLe: Q }]);
		expect(actif([...a, nouveau])?.id).toBe('neuf');
		expect(archives([...a, nouveau]).map((x) => x.id)).toEqual(['ancien']);
	});
	it('deux combats actifs (deux appareils hors ligne) : le plus récent l’emporte, l’autre reste visible', () => {
		const a = vide('2026-12-01', 'a');
		const b = vide('2026-12-05', 'b');
		expect(actif([a, b])?.id).toBe('b');
		expect(archives([a, b]).map((x) => x.id)).toEqual(['a']);
		expect(
			commencer([a, b], { id: 'c', examenId: 'x', questions: [], resolution: { livre: true } }, '2026-12-11', Q).archives
		).toHaveLength(2);
	});
	it('une résolution personnelle vide est refusée', () => {
		expect(() => commencer([], { id: 'c', examenId: 'x', questions: [], resolution: { perso: ' ' } }, '2026-12-11', Q)).toThrow();
	});
	it('terminer ne change pas un combat déjà terminé', () => {
		const t = terminer(vide(), '2026-12-11', Q);
		expect(t.fin).toBe('2026-12-11');
		expect(terminer(t, '2026-12-20', 'plus tard')).toBe(t);
	});
	it('la corbeille sort un combat des listes', () => {
		expect(actif([{ ...vide(), supprimeLe: Q }])).toBeUndefined();
		expect(archives([{ ...vide(), fin: '2026-12-02', supprimeLe: Q }])).toEqual([]);
	});
});

describe('questions retenues face à l’édition', () => {
	it('sélection vide = toutes', () => {
		expect(questionsRetenues({ questions: [] }, [1, 2, 3])).toEqual({ valides: [1, 2, 3], retirees: [] });
	});
	it('une question disparue de l’édition est signalée, pas supprimée', () => {
		expect(questionsRetenues({ questions: [1, 4, 9] }, [1, 2, 3, 4])).toEqual({ valides: [1, 4], retirees: [9] });
	});
});

describe('valider', () => {
	it('accepte un combat bien formé, refuse le reste', () => {
		const c = noter(vide(), '2026-12-02', 'midi', 1, Q);
		expect(valider(c)).toBe(c);
		expect(valider({ ...c, resolution: { perso: 'x' } })).toBeTruthy();
		expect(valider(null)).toBeUndefined();
		expect(valider({ ...c, debut: '2 déc.' })).toBeUndefined();
		expect(valider({ ...c, fin: 3 })).toBeUndefined();
		expect(valider({ ...c, questions: ['1'] })).toBeUndefined();
		expect(valider({ ...c, resolution: {} })).toBeUndefined();
		expect(valider({ ...c, comptes: null })).toBeUndefined();
	});
});

describe('combat du jour', () => {
	const ancien = { ...vide('2026-11-01', 'ancien'), fin: '2026-12-01' };
	const neuf = vide('2026-12-01', 'neuf');
	it('le combat en cours à chaque date, le jour du changement allant au nouveau', () => {
		expect(combatDuJour([ancien, neuf], '2026-10-31')).toBeUndefined();
		expect(combatDuJour([ancien, neuf], '2026-11-30')?.id).toBe('ancien');
		expect(combatDuJour([ancien, neuf], '2026-12-01')?.id).toBe('neuf');
		expect(combatDuJour([ancien], '2026-12-01')).toBeUndefined();
		expect(combatDuJour([{ ...neuf, supprimeLe: Q }], '2026-12-05')).toBeUndefined();
	});
});

describe('libellés', async () => {
	const { enClair } = await import('./textes.ts');
	it('la tendance en clair', () => {
		expect(enClair('baisse')).toBe('moins de chutes');
		expect(enClair('hausse')).toBe('plus de chutes');
		expect(enClair('stable')).toBe('autant de chutes');
		expect(enClair(null)).toBe('');
	});
});

describe('durée : le même examen 1 à 3 semaines', () => {
	it('se choisit au départ et se suit semaine par semaine', () => {
		const { nouveau } = commencer([], { id: 'n', examenId: 'x', questions: [], resolution: { livre: true }, semaines: 3 }, '2026-12-13', Q);
		expect(nouveau.semaines).toBe(3);
		expect(avancement(nouveau, '2026-12-13')).toEqual({ semaine: 1, sur: 3, dernierJour: '2027-01-02', atteint: false });
		expect(avancement(nouveau, '2026-12-20')?.semaine).toBe(2);
		expect(avancement(nouveau, '2027-01-02')?.atteint).toBe(false);
		expect(avancement(nouveau, '2027-01-03')).toMatchObject({ semaine: 3, atteint: true });
	});
	it('à l’échéance rien ne change seul ; « une semaine de plus » prolonge depuis aujourd’hui', () => {
		const c = { ...vide('2026-12-01'), semaines: 1 };
		expect(actif([c])).toBe(c);
		expect(prolonger(c, '2026-12-08', Q).semaines).toBe(2);
		// reprise longtemps après l'échéance : une semaine à partir de la semaine en cours
		const p = prolonger(c, '2026-12-25', Q);
		expect(avancement(p, '2026-12-25')?.atteint).toBe(false);
		expect(avancement(p, '2026-12-25')?.dernierJour).toBe('2026-12-28');
	});
	it('sans durée (combats d’avant) : pas d’avancement ; une durée invalide est refusée à la relecture', () => {
		expect(avancement(vide(), '2026-12-13')).toBeUndefined();
		expect(
			commencer([], { id: 'n', examenId: 'x', questions: [], resolution: { livre: true } }, '2026-12-13', Q).nouveau.semaines
		).toBeUndefined();
		expect(valider({ ...vide(), semaines: 2 })).toBeDefined();
		expect(valider({ ...vide(), semaines: 0 })).toBeUndefined();
	});
});
