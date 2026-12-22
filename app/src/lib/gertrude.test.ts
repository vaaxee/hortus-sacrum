import { describe, expect, it } from 'vitest';
import { avecLeNom, priereDuSaint } from './gertrude.ts';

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
			'Dédicace de S. Michel Archange',
			'Les Saints Anges gardiens',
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
		expect(avecLeNom('Je vous salue, saint N..., illustre Confesseur', 'François-Xavier')).toBe(
			'Je vous salue, saint François-Xavier, illustre Confesseur'
		);
	});
});
