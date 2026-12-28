import { describe, expect, it } from 'vitest';
import {
	choixTient,
	delai,
	derniereBascule,
	minutes,
	prochaineBascule,
	themeEnVigueur,
	themeSelonHeure,
	type BasculeHoraire
} from './theme-heure.ts';

const le = (heure: string, jour = '2026-12-28') => new Date(`${jour}T${heure}:00`);
const B: BasculeHoraire = { actif: true, soir: '17:00', matin: '07:00' };

describe('thème selon l’heure', () => {
	it('sombre à 17 h, clair à 7 h', () => {
		expect(themeSelonHeure(le('16:59'), '17:00', '07:00')).toBe('jour');
		expect(themeSelonHeure(le('17:00'), '17:00', '07:00')).toBe('nuit');
		expect(themeSelonHeure(le('23:59'), '17:00', '07:00')).toBe('nuit');
		expect(themeSelonHeure(le('00:00'), '17:00', '07:00')).toBe('nuit');
		expect(themeSelonHeure(le('06:59'), '17:00', '07:00')).toBe('nuit');
		expect(themeSelonHeure(le('07:00'), '17:00', '07:00')).toBe('jour');
		expect(themeSelonHeure(le('12:00'), '17:00', '07:00')).toBe('jour');
	});
	it('heures réglées, même quand le soir tombe après minuit', () => {
		expect(themeSelonHeure(le('20:29'), '20:30', '05:15')).toBe('jour');
		expect(themeSelonHeure(le('20:30'), '20:30', '05:15')).toBe('nuit');
		expect(themeSelonHeure(le('05:15'), '20:30', '05:15')).toBe('jour');
		expect(themeSelonHeure(le('00:30'), '01:00', '09:00')).toBe('jour');
		expect(themeSelonHeure(le('01:00'), '01:00', '09:00')).toBe('nuit');
		expect(themeSelonHeure(le('09:00'), '01:00', '09:00')).toBe('jour');
	});
	it('une heure illisible vaut celle d’office ; deux heures égales : toujours clair', () => {
		expect(minutes('', '17:00')).toBe(1020);
		expect(minutes('25:00', '07:00')).toBe(420);
		expect(themeSelonHeure(le('18:00'), '', '')).toBe('nuit');
		expect(themeSelonHeure(le('18:00'), '08:00', '08:00')).toBe('jour');
	});
	it('dernière et prochaine bascule, par-dessus minuit', () => {
		expect(derniereBascule(le('10:00'), '17:00', '07:00')).toBe(le('07:00').getTime());
		expect(prochaineBascule(le('10:00'), '17:00', '07:00')).toBe(le('17:00').getTime());
		expect(derniereBascule(le('03:00'), '17:00', '07:00')).toBe(le('17:00', '2026-12-27').getTime());
		expect(prochaineBascule(le('23:00'), '17:00', '07:00')).toBe(le('07:00', '2026-12-29').getTime());
		expect(derniereBascule(le('17:00'), '17:00', '07:00')).toBe(le('17:00').getTime());
		expect(prochaineBascule(le('17:00'), '17:00', '07:00')).toBe(le('07:00', '2026-12-29').getTime());
	});
	it('un thème choisi à la main vaut jusqu’à la bascule suivante', () => {
		const choisi = le('10:00').toISOString();
		expect(themeEnVigueur('nuit', choisi, le('10:01'), B)).toBe('nuit');
		expect(themeEnVigueur('nuit', choisi, le('16:59'), B)).toBe('nuit');
		// à 17 h l'heure reprend la main (ici elle veut aussi le sombre), et à 7 h le clair revient
		expect(choixTient(choisi, le('17:00'), B)).toBe(false);
		expect(themeEnVigueur('nuit', choisi, le('07:00', '2026-12-29'), B)).toBe('jour');
		const soir = le('18:00').toISOString();
		expect(themeEnVigueur('jour', soir, le('23:30'), B)).toBe('jour');
		expect(themeEnVigueur('jour', soir, le('06:59', '2026-12-29'), B)).toBe('jour');
		expect(themeEnVigueur('jour', soir, le('17:00', '2026-12-29'), B)).toBe('nuit');
	});
	it('un choix d’avant la mise à jour (sans date) cède à l’heure, et revient si l’on éteint l’option', () => {
		expect(themeEnVigueur('jour', null, le('18:00'), B)).toBe('nuit');
		expect(themeEnVigueur('nuit', null, le('10:00'), B)).toBe('jour');
		expect(themeEnVigueur('jour', null, le('18:00'), { ...B, actif: false })).toBe('jour');
		expect(themeEnVigueur('auto', null, le('18:00'), { ...B, actif: false })).toBe('auto');
		expect(themeEnVigueur('auto', le('17:30').toISOString(), le('18:00'), B)).toBe('nuit');
	});
	it('la minuterie vise la bascule, et revient au plus tard dans la minute', () => {
		expect(delai(le('10:00'), B)).toBe(60_000);
		expect(delai(new Date(le('17:00').getTime() - 20_000), B)).toBe(20_000);
		expect(delai(new Date(le('17:00').getTime() - 1), B)).toBe(50);
	});
});
