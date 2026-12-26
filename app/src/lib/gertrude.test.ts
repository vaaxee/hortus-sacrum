import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { avecLeNom, PRIERES_PROPRES, priereDuSaint } from './gertrude.ts';

describe('prière de sainte Gertrude au saint du jour', () => {
	it('choisit la prière selon la catégorie', () => {
		expect(priereDuSaint('Ste Bibiane, Vierge et Martyre', true)).toEqual({ id: 'gertrude:a-une-vierge-et-martyre', nom: 'Bibiane' });
		expect(priereDuSaint('Ste Lucie, Vierge', true)?.id).toBe('gertrude:a-une-vierge');
		expect(priereDuSaint('S. Clément Ier, Pape et Martyr', true)).toEqual({ id: 'gertrude:a-un-martyr', nom: 'Clément Ier' });
		expect(priereDuSaint('S. Pierre Chrysologue, Évêque, Confesseur et Docteur de l’Église', true)?.id).toBe('gertrude:a-un-confesseur');
		expect(priereDuSaint('S. André, Apôtre', true)).toEqual({ id: 'gertrude:saint-du-jour', nom: '' });
		expect(priereDuSaint('SS. Simon et Jude, Apôtres', true)?.id).toBe('gertrude:saint-du-jour');
		// le calendrier écrit « Ss. » : la prière générale, et non plus rien
		expect(priereDuSaint('Ss. Philippe et Jacques, Apôtres', true)).toEqual({ id: 'gertrude:saint-du-jour', nom: '' });
	});
	it('les fêtes de saints au titre sans « S. » en tête : la prière générale', () => {
		for (const o of [
			'Les Ss. Apôtres Pierre et Paul',
			'Nativité de Saint Jean-Baptiste',
			'Conversion de S. Paul, Apôtre',
			'Chaire de S. Pierre à Rome',
			'Les Saints Innocents',
			'Octave de saint Étienne',
			'Les Quarante Martyrs',
			'Sept Saints Fondateurs de l’Ordre des Servites de la Bse Vierge Marie',
			'Impression des Stigmates de Saint François'
		])
			expect(priereDuSaint(o, true)?.id, o).toBe('gertrude:saint-du-jour');
		for (const o of [
			'Dédicace des Basiliques des Ss. Pierre et Paul',
			'Vigile de S. Jacques, Apôtre',
			'Toussaint',
			'Cinquième jour dans l’octave de la Toussaint',
			'Commémoraison de tous les fidèles défunts',
			'Purification de la Bienheureuse Vierge Marie',
			'Exaltation de la Sainte Croix',
			'Samedi dans l’octave de la Nativité de la Sainte Vierge'
		])
			expect(priereDuSaint(o, true), o).toBeNull();
	});
	it('rien pour une fête du Seigneur ou de la sainte Vierge', () => {
		expect(priereDuSaint('Immaculée Conception de la Bienheureuse Vierge Marie', true)).toBeNull();
		expect(priereDuSaint('Férie', false)).toBeNull();
	});
	it('met le nom à la place de « N... »', () => {
		expect(avecLeNom("très-saint Martyr de Jésus-Christ, saint N... J'adore", 'Georges')).toBe(
			"très-saint Martyr de Jésus-Christ, saint Georges. J'adore"
		);
		expect(avecLeNom('Je vous salue, saint N..., illustre Confesseur', 'François-Xavier')).toBe(
			'Je vous salue, saint François-Xavier, illustre Confesseur'
		);
	});
	it('la prière propre quand le livre en donne une', () => {
		const cas: [string, string][] = [
			['Dédicace de S. Michel Archange', 'gertrude:a-saint-michel'],
			['L’Apparition de S. Michel Archange', 'gertrude:a-saint-michel'],
			['Les Saints Anges gardiens', 'gertrude:a-l-ange-gardien'],
			['S. Jean, Apôtre et Évangéliste', 'gertrude:a-saint-jean-evangeliste'],
			['S. Benoît, Abbé', 'gertrude:a-saint-benoit'],
			['Ste Anne, Mère de la Bienheureuse Vierge Marie', 'gertrude:a-sainte-anne'],
			['Ste Marie-Madeleine, pénitente', 'gertrude:a-sainte-marie-madeleine'],
			['Ste Gertrude, Vierge', 'gertrude:demande-par-sainte-gertrude']
		];
		for (const [o, id] of cas) expect(priereDuSaint(o, true), o).toEqual({ id, nom: '' });
		// Ste Marie-Madeleine de Pazzi n'est pas la pénitente
		expect(priereDuSaint('Ste Marie-Madeleine de Pazzi, Vierge', true)?.id).toBe('gertrude:a-une-vierge');
		expect(priereDuSaint('S. Benoît, Abbé', false)).toBeNull();
	});

	it('chaque fête propre existe au calendrier, et chaque prière propre dans les textes', () => {
		// toutes les années livrées : une fête peut manquer une année (S. Benoît, dimanche de la Passion 2027)
		const cal = ['2025-2026', '2026-2027', '2027-2028', '2028-2029', '2029-2030', '2030-2031'].flatMap(
			(a) => JSON.parse(readFileSync(new URL(`../../../data/calendar/${a}.json`, import.meta.url), 'utf-8')) as { office: string }[]
		);
		const ids = new Set(
			(
				JSON.parse(readFileSync(new URL('../../../data/prieres/sources.json', import.meta.url), 'utf-8')) as { pieces: { id: string }[] }
			).pieces.map((p) => p.id)
		);
		for (const [r, id] of PRIERES_PROPRES) {
			expect(
				cal.some((j) => r.test(j.office)),
				String(r)
			).toBe(true);
			expect(ids.has(id), id).toBe(true);
		}
	});
});
