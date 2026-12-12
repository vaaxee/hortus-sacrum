import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ecrireTemperament, lireTemperament, PENTES, suggestions } from './temperaments.ts';

const { examens } = JSON.parse(readFileSync(new URL('../../../../data/examens/tronson.json', import.meta.url), 'utf-8')) as {
	examens: { id: string }[];
};

describe('examens proposés selon le tempérament', () => {
	it('chaque examen proposé est transcrit', () => {
		const ids = new Set(examens.map((e) => e.id));
		for (const p of PENTES) for (const id of p.examens) expect(ids.has(id), `${p.id} → ${id}`).toBe(true);
	});
	it('la dominante d’abord, puis la composante, sans doublon', () => {
		const s = suggestions('S', 'M');
		expect(s.slice(0, 2).map((x) => x.examenId)).toEqual(['tronson:orgueil-vanite-1', 'tronson:orgueil-vanite-2']);
		expect(new Set(s.map((x) => x.examenId)).size).toBe(s.length);
		// les défauts contre la charité : proposés par deux pentes, une seule fois
		expect(s.find((x) => x.examenId === 'tronson:charite-defauts')?.pentes).toEqual(['Jugements hâtifs', 'Esprit critique']);
	});
	it('un mélancolique-bilieux : charité envers le prochain, humilité, orgueil', () => {
		const ids = suggestions('M', 'C').map((x) => x.examenId);
		expect(ids).toContain('tronson:charite-amour-ennemis');
		expect(ids).toContain('tronson:humilite-aimer-son-abjection');
		expect(ids).toContain('tronson:orgueil-en-general');
	});
	it('flegmatique : paresse, tiédeur, indifférence, faiblesse devant l’occasion', () => {
		const s = suggestions('P');
		expect(s.map((x) => x.examenId)).toEqual([
			'tronson:paresse-oisivete',
			'tronson:paresse-emploi-du-temps',
			'tronson:paresse-tiedeur',
			'tronson:dieu-charite',
			'tronson:dieu-complaisance',
			'tronson:dieu-bienveillance'
		]);
		expect(s.find((x) => x.examenId === 'tronson:paresse-emploi-du-temps')?.pentes).toEqual(['Paresse', 'Faiblesse devant l’occasion']);
		expect(suggestions(undefined)).toEqual([]);
	});
});

describe('tempérament enregistré', () => {
	it('se relit, refuse le reste, ignore une composante égale à la dominante', () => {
		expect(lireTemperament({ corps: ecrireTemperament({ dominante: 'M', composante: 'C' }) })).toEqual({ dominante: 'M', composante: 'C' });
		expect(lireTemperament({ corps: '{"dominante":"X"}' })).toEqual({});
		expect(lireTemperament({ corps: 'pas du json' })).toEqual({});
		expect(lireTemperament(undefined)).toEqual({});
		expect(lireTemperament({ corps: '{"dominante":"M","composante":"M"}' })).toEqual({ dominante: 'M' });
		expect(lireTemperament({ corps: '{"composante":"C"}' })).toEqual({});
	});
});
