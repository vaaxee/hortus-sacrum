import { beforeEach, expect, it, vi } from 'vitest';
import { gracesIlYAUnAn, gracesRecues, importerGraces, lireGraces, noterGrace, oterGrace } from './graces.ts';

let garde: Map<string, string>;
let plein = false;
beforeEach(() => {
	garde = new Map();
	plein = false;
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => garde.get(k) ?? null,
		setItem: (k: string, v: string) => {
			if (plein) throw new Error('plein');
			garde.set(k, v);
		},
		removeItem: (k: string) => garde.delete(k)
	});
});
const A = { date: '2027-01-14', texte: 'La paix.' };
const B = { date: '2027-02-02', texte: 'Une réconciliation.' };

it('notée, relue la plus récente d’abord, ôtée ; rien de vide, rien en double', () => {
	expect(noterGrace(A)).toBe(true);
	expect(noterGrace({ ...B, texte: '  Une réconciliation. ' })).toBe(true);
	expect(noterGrace(A)).toBe(true);
	expect(noterGrace({ date: '2027-02-03', texte: '  ' })).toBe(false);
	expect(lireGraces()).toEqual([B, A]);
	oterGrace(B);
	expect(lireGraces()).toEqual([A]);
	oterGrace(A);
	expect(garde.has('graces')).toBe(false);
});
it('appareil plein : on le dit, et ce qui était gardé reste', () => {
	noterGrace(A);
	plein = true;
	expect(noterGrace(B)).toBe(false);
	expect(lireGraces()).toEqual([A]);
});
it('revient un an après, ce jour-là seulement ; le 29 février revient le 28', () => {
	expect(gracesIlYAUnAn('2028-01-14', [A, B])).toEqual([A]);
	for (const d of ['2027-01-14', '2028-01-13', '2028-01-15', '2029-01-14']) expect(gracesIlYAUnAn(d, [A, B])).toEqual([]);
	const bis = { date: '2028-02-29', texte: 'x' };
	expect(gracesIlYAUnAn('2029-02-28', [bis])).toEqual([bis]);
	expect(gracesIlYAUnAn('2029-03-01', [bis])).toEqual([]);
});
it('sauvegarde : fusionner ajoute, remplacer remplace, un vieux fichier ou un fichier abîmé n’ôte rien', () => {
	noterGrace(A);
	importerGraces(undefined, true);
	expect(lireGraces()).toEqual([A]);
	importerGraces([A, B, null, { date: 'x', texte: 'y' }], false);
	expect(lireGraces()).toEqual([B, A]);
	importerGraces([B], true);
	expect(lireGraces()).toEqual([B]);
});
it.each([true, false])('sauvegarde sur un appareil plein : ce qui était là reste, et l’import le sait (remplacer : %s)', (remplacer) => {
	noterGrace(A);
	plein = true;
	importerGraces([B], remplacer);
	expect(lireGraces()).toEqual([A]);
	expect(gracesRecues([B])).toBe(false);
	plein = false;
	importerGraces([B], remplacer);
	expect(gracesRecues([B, null])).toBe(true);
	expect(gracesRecues(undefined)).toBe(true);
});
