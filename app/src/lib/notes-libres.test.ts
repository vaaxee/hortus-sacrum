import { describe, expect, it } from 'vitest';
import { fondre } from './notes-libres.ts';

describe('deux versions d’une note', () => {
	it.each([
		['A', 'B', '', 'A\n\nB'],
		['A', 'A', '', 'A'],
		['', 'B', '', 'B'],
		['x', 'x\ny', '', 'x\ny'],
		// un mot contenu dans un autre n'est pas la même note
		['Marie', 'Mar', '', 'Marie\n\nMar'],
		['x\nA', 'x\nB', 'x', 'x\nB\nA'],
		['A\nx', 'B', 'x', 'A\nB'],
		// changé d'un seul côté ; effacé d'un seul côté
		['x', 'B', 'x', 'B'],
		['A', 'x', 'x', 'A'],
		['x', '', 'x', ''],
		// effacé d'un côté, changé de l'autre : ce qui est écrit reste
		['A', '', 'x', 'A'],
		// une ligne continuée d'un côté après un premier envoi : le début commun n'est pas répété
		['Matin.\nOrdi\nTel', 'Matin.\nTel et suite', 'Matin.', 'Matin.\nTel et suite\nOrdi\nTel'],
		['un\ndeux\ntrois', 'UN\ndeux\n3', 'un\ndeux\n3', 'UN\ndeux\ntrois'],
		['a\nb\nc', 'a\nB\nc', 'a\nx\nc', 'a\nB\nb\nc'],
		['A $& $1', 'B', 'x', 'A $& $1\n\nB']
	])('%j et %j, depuis %j', (autre, ici, base, attendu) => expect(fondre(autre, ici, base)).toBe(attendu));
	it('récrites des deux côtés : les deux entières', () => expect(fondre('abc', 'abd', 'ab')).toBe('abc\n\nabd'));
});
