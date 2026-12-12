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
	it('bilieux : orgueil, puis colère (douceur, patience) et obstination (jugement et volonté propres)', () => {
		const ids = suggestions('C').map((x) => x.examenId);
		expect(ids.slice(0, 4)).toEqual([
			'tronson:orgueil-en-general',
			'tronson:orgueil-sentiments-du-chretien',
			'tronson:humilite-en-general',
			'tronson:humilite-estime-amour'
		]);
		expect(ids).toContain('tronson:patience-douceur');
		expect(ids).toContain('tronson:mortification-propre-volonte');
		expect(suggestions('C').find((x) => x.examenId === 'tronson:patience-douceur')?.pentes).toEqual(['Colère', 'Ressentiment']);
	});
	it('mélancolique : la paix intérieure et la confiance en Dieu contre la tristesse et le scrupule', () => {
		const s = suggestions('M');
		expect(s.find((x) => x.examenId === 'tronson:paix-confiance-en-dieu')?.pentes).toEqual([
			'Tristesse et découragement',
			'Irrésolution et pusillanimité',
			'Scrupule'
		]);
	});
	it('flegmatique : paresse, tiédeur, indifférence, faiblesse devant l’occasion', () => {
		const s = suggestions('P');
		expect(s.map((x) => x.examenId)).toEqual([
			'tronson:paresse-oisivete',
			'tronson:paresse-emploi-du-temps',
			'tronson:paresse-tiedeur',
			'tronson:dieu-charite',
			'tronson:dieu-complaisance',
			'tronson:dieu-bienveillance',
			// la recherche du plaisir, commune avec le sanguin, après les pentes propres
			'tronson:mortification-vue',
			'tronson:mortification-ouie',
			'tronson:mortification-odorat',
			'tronson:mortification-gout',
			'tronson:mortification-toucher'
		]);
		expect(s.find((x) => x.examenId === 'tronson:paresse-emploi-du-temps')?.pentes).toEqual(['Paresse', 'Faiblesse devant l’occasion']);
		expect(suggestions(undefined)).toEqual([]);
	});
});

describe('derniers examens transcrits', () => {
	it('la prudence contre la précipitation et l’irrésolution, les sens contre la recherche du plaisir', () => {
		expect(suggestions('C').find((x) => x.examenId === 'tronson:sagesse-prudence')?.pentes).toEqual(['Précipitation']);
		expect(suggestions('M').find((x) => x.examenId === 'tronson:sagesse-prudence')?.pentes).toEqual(['Irrésolution et pusillanimité']);
		const s = suggestions('S');
		expect(s.slice(0, 2).map((x) => x.examenId)).toEqual(['tronson:orgueil-vanite-1', 'tronson:orgueil-vanite-2']);
		expect(s.find((x) => x.examenId === 'tronson:mortification-imagination')?.pentes).toEqual(['Inconstance', 'Dissipation et curiosité']);
		expect(s.find((x) => x.examenId === 'tronson:mortification-gout')?.pentes).toEqual(['Recherche du plaisir']);
		expect(suggestions('M').map((x) => x.examenId)).toContain('tronson:mortification-amour-propre-2');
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
