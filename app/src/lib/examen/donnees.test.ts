import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLLECTIONS } from '../sync.ts';
import { avecAppels, pagesMethode, rendreExamen, sansAppels } from './donnees.ts';

const racine = new URL('../../../../', import.meta.url);
const lire = (chemin: string) => readFileSync(new URL(chemin, racine), 'utf-8');

interface Examen {
	id: string;
	numero: string;
	rang: number;
	titre: string;
	groupe: string;
	colonnes: string;
	adoration: string;
	intro_questions?: string;
	apres_questions?: string | string[];
	questions_numerotees: boolean;
	questions: { n: number; corps: string; sans_numero?: true }[];
	resolution: string;
	notes: Record<string, string>;
}

describe('examens de Tronson (data/examens/tronson.json)', () => {
	const { examens } = JSON.parse(lire('data/examens/tronson.json')) as { examens: Examen[] };
	it('identifiants uniques, rangs croissants', () => {
		expect(new Set(examens.map((e) => e.id)).size).toBe(examens.length);
		const rangs = examens.map((e) => e.rang);
		expect([...rangs].sort((a, b) => a - b)).toEqual(rangs);
	});
	it('chaque examen a titre, groupe, colonnes, adoration, questions numérotées de 1 à n, résolution', () => {
		for (const e of examens) {
			expect(e.id, e.id).toMatch(/^tronson:[a-z0-9-]+$/);
			expect(e.titre.trim(), e.id).not.toBe('');
			expect(e.groupe.trim(), e.id).not.toBe('');
			expect(e.colonnes, e.id).toMatch(/^\d{3}(-\d{3})?$/);
			expect(e.adoration.trim(), e.id).not.toBe('');
			expect(e.resolution.trim(), e.id).not.toBe('');
			expect(e.questions.length, e.id).toBeGreaterThan(0);
			expect(
				e.questions.map((q) => q.n),
				e.id
			).toEqual(e.questions.map((_, i) => i + 1));
			for (const q of e.questions) expect(q.corps.trim(), `${e.id} ${q.n}`).not.toBe('');
		}
	});
	it('chaque appel de note a sa note, et chaque note son appel', () => {
		for (const e of examens) {
			const texte = [
				e.adoration,
				e.intro_questions ?? '',
				...e.questions.map((q) => q.corps),
				...[e.apres_questions ?? []].flat(),
				e.resolution
			].join(' ');
			const appels = new Set([...texte.matchAll(/\[(\d+\*?)\]/g)].map((m) => m[1]));
			expect([...appels].sort(), e.id).toEqual(Object.keys(e.notes).sort());
		}
	});
});

describe('particularités de l’édition', () => {
	const { examens } = JSON.parse(lire('data/examens/tronson.json')) as { examens: Examen[] };
	it('un article sans numéro après des articles numérotés garde son rang, sans numéro affiché', () => {
		const e = examens.find((x) => x.id === 'tronson:paresse-emploi-du-temps')!;
		expect(e.questions_numerotees).toBe(true);
		expect(e.questions.map((q) => [q.n, !!q.sans_numero])).toEqual([
			[1, false],
			[2, false],
			[3, false],
			[4, false],
			[5, false],
			[6, true]
		]);
	});
	it('les vers de l’hymne (CCV) gardent leurs retours à la ligne', () => {
		const e = examens.find((x) => x.id === 'tronson:patience-douceur')!;
		expect(e.resolution).toContain('Virgo singularis,\nInter omnes mitis,\nNos culpis solutos,\nMites fac et castos.');
		expect(rendreExamen(e.resolution, e.id)).toContain('Virgo singularis,<br>Inter omnes mitis,');
	});
	it('la note « 142* » a son appel et une ancre valide', () => {
		const e = examens.find((x) => x.id === 'tronson:paresse-tiedeur')!;
		expect(Object.keys(e.notes).sort()).toEqual(['142', '142*']);
		expect(avecAppels('malheurs [142*] ;', e.id)).toContain('href="#note-tronson-paresse-tiedeur-142bis">142*</a>');
		expect(sansAppels('malheurs [142*] ;')).toBe('malheurs ;');
		// l'astérisque de l'appel n'ouvre pas d'italique
		const h = rendreExamen('malheurs [142*] ; *Spiritu ferventes.* (*Rom.* XII, 11.)', e.id);
		expect(h).toContain('>142*</a>');
		expect(h).toContain('<em>Rom.</em>');
	});
	it('mortification de l’imagination (CLXIII) : « Enfin… » sans numéro ; sens (CLXVI-CLXVII) : notes 127 et 128', () => {
		const im = examens.find((x) => x.id === 'tronson:mortification-imagination')!;
		expect(im.questions.map((q) => [q.n, !!q.sans_numero])).toEqual([
			[1, false],
			[2, false],
			[3, true]
		]);
		expect(examens.find((x) => x.id === 'tronson:mortification-ouie')!.notes['127']).toContain('Confess.');
		const od = examens.find((x) => x.id === 'tronson:mortification-odorat')!;
		expect(od.notes['128']).toContain('Auximan.');
		expect(od.adoration.split('\n\n')).toHaveLength(2);
	});
	it('le Supplément garde sa propre numérotation, après la suite principale', () => {
		const e = examens.find((x) => x.id === 'tronson:charite-medisance')!;
		expect(e.numero).toBe('XXXVI du Supplément');
		expect(e.groupe).toBe('Charité envers le prochain');
		expect(Math.max(...examens.map((x) => x.rang))).toBe(e.rang);
		expect(e.questions).toHaveLength(3);
	});
});

describe('pages de la méthode', () => {
	const ids = ['a', 'b', 'c', 'd'];
	it('absentes de la base : lues dans les données du site, sans clé vide ni doublon', () => {
		const r = pagesMethode(ids, [undefined, undefined, { id: 'c' }, { id: 'd', supprimeLe: 'x' }], [{ id: 'a' }, { id: 'b' }]);
		expect(r.map((x) => [x.texte.id, x.enBase])).toEqual([
			['a', false],
			['b', false],
			['c', true]
		]);
		expect(pagesMethode(ids, [undefined, undefined, undefined, undefined], [])).toEqual([]);
	});
});

describe('méthode et page du Manuel (data/prieres/sources.json)', () => {
	const { pieces } = JSON.parse(lire('data/prieres/sources.json')) as {
		pieces: { id: string; partie: string; corps: string; source: { url: string } }[];
	};
	it('les quatre pièces de l’examen particulier sont livrées, avec leur source', () => {
		for (const id of [
			'ignace:examen-particulier',
			'ignace:quatre-additions',
			'manuel1813:examen',
			'manuel1813:penitences-conditionnelles'
		]) {
			const p = pieces.find((x) => x.id === id);
			expect(p, id).toBeDefined();
			expect(p!.partie).toBe('Examen particulier');
			expect(p!.corps.length).toBeGreaterThan(500);
			expect(p!.source.url).toMatch(/^https:\/\/archive\.org\/details\//);
		}
	});
});

describe('synchronisation : le serveur accepte chaque collection', () => {
	it('la dernière contrainte des migrations Supabase couvre COLLECTIONS', () => {
		const dossier = new URL('supabase/migrations/', racine);
		const sql = readdirSync(dossier)
			.sort()
			.map((f) => readFileSync(new URL(f, dossier), 'utf-8'))
			.join('\n');
		const contraintes = [...sql.matchAll(/check \(collection in \(([^)]*)\)/g)];
		const acceptees = new Set([...contraintes.at(-1)![1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]));
		for (const c of COLLECTIONS) expect(acceptees.has(c), c).toBe(true);
	});
});
