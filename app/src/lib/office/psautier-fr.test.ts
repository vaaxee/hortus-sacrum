/**
 * Psautier de Fillion en regard du latin du Bréviaire romain : textes mot pour mot (copiés de l'édition de 1917, relus
 * sur le scan) et alignement sur les données réelles (data/office/breviaire/2026-2027, data/office/breviaire-fr).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rendreEnFrancais } from './hugueny-fr.ts';
import { jourDuBreviaire, type CommunsBreviaire, type FichierJour } from './breviaire.ts';
import { aligner, etiquettesDeLaPartie, indexer, rendreParagraphe, type PsautierFr } from './psautier-fr.ts';

const data = new URL('../../../../data/office/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf-8')) as T;
const fillion = lire<PsautierFr>('breviaire-fr/psautier-fillion.json');
const communs = lire<CommunsBreviaire>('breviaire/2026-2027/communs.json');
const idx = indexer(fillion);
const verset = (ps: number, n: number) => idx.psaumes.get(ps)!.versets.find((v) => v.n === n)!.fr;

describe('Psautier de Fillion : textes mot pour mot', () => {
	it('déclare son édition et son approbation', () => {
		expect(fillion.source.edition).toMatch(/^Septième édition soigneusement revue, Paris, Librairie Victor Lecoffre, J\. Gabalda/);
		expect(fillion.source.approbation).toContain('Imprimatur : Parisiis, die 4a junii 1912, P. Thomas');
		expect(fillion.psaumes).toHaveLength(150);
		expect(fillion.cantiques).toHaveLength(17);
	});

	it('Ps 1, 1 ; Ps 50, 3 ; Ps 109, 1 ; Ps 129, 1 ; Ps 150, 6', () => {
		// copiés de data/office/breviaire-fr/psautier-fillion.json
		expect(verset(1, 1)).toBe(
			"Heureux l'homme qui n'a point marché dans le conseil des impies, qui ne s'est pas arrêté dans la voie des pécheurs, et qui ne s'est point assis dans la chaire de pestilence ;"
		);
		expect(verset(50, 3)).toBe(
			'Ayez pitié de moi, ô Dieu, selon votre grande miséricorde, et selon la multitude de vos bontés, effacez mon iniquité.'
		);
		expect(verset(109, 1)).toBe(
			"Le Seigneur a dit à mon Seigneur : Asseyez-vous à ma droite, jusqu'à ce que je fasse de vos ennemis l'escabeau de vos pieds."
		);
		expect(verset(129, 1)).toBe('Du fond des abîmes je crie vers vous, Seigneur ;');
		expect(verset(150, 6)).toBe('Que tout ce qui respire loue le Seigneur.');
	});

	it('Ps 132 (jeudi, Vêpres) et le cantique de Zacharie, entiers', () => {
		expect(idx.psaumes.get(132)!.versets.map((v) => v.fr)).toEqual([
			"Ah ! qu'il est bon et agréable pour des frères d'habiter ensemble !",
			"C'est comme le parfum répandu sur la tête, qui descend sur la barbe, la barbe d'Aaron ; qui descend sur le bord de son vêtement.",
			"C'est comme la rosée de l'Hermon, qui descend sur la montagne de Sion ;",
			"Car c'est là que le Seigneur envoie la bénédiction, et la vie à tout jamais."
		]);
		const zacharie = idx.cantiques.get('Psalm231')!;
		expect(zacharie.versets[0].fr).toMatch(/^Béni soit le Seigneur, le Dieu d'Israël,/);
		expect(zacharie.versets).toHaveLength(12);
	});
});

describe('Alignement sur le latin du Bréviaire', () => {
	it('une partie « Psalmus N(a-b) » prend les étiquettes de Divinum Officium comprises entre a et b', () => {
		const labs = idx.psaumes.get(144)!.lignes_la!;
		expect(etiquettesDeLaPartie(labs, '1', '13a').at(-1)).toBe('13a');
		expect(etiquettesDeLaPartie(labs, '13b', '21')[0]).toBe('13b');
	});

	it('Ps 4 (Complies du dimanche) : chaque verset en face de sa ligne latine', () => {
		const p = communs.paragraphes.find((x) => x.startsWith('[r]Psalmus 4[/r]'))!;
		const latin = p
			.split('\n')
			.slice(1)
			.filter((l) => !/^(℣\.|℟\.)/.test(l));
		const blocs = aligner(idx.psaumes.get(4)!, latin)!;
		expect(blocs[0].la[0]).toMatch(/^Cum invocárem/);
		expect(blocs[0].fr).toBe(verset(4, 2));
		expect(blocs.at(-1)!.fr).toBe(verset(4, 10));
	});

	it('tous les psaumes de l’année calculée sont alignés, sauf l’invitatoire', () => {
		const sans: string[] = [];
		let n = 0;
		for (const p of communs.paragraphes) {
			const m = /^\[r\]Psalmus (\d+)/m.exec(p);
			if (!m) continue;
			n++;
			const h = rendreParagraphe(p, idx);
			if (!h.includes('class="strophe"') && !h.includes('class="fr-bloc"')) sans.push(m[0]);
		}
		expect(n).toBeGreaterThan(400);
		expect(sans).toEqual([]);
	});

	it('un cantique coupé autrement que chez Fillion : le français en un bloc, après le latin', () => {
		const p = communs.paragraphes.find((x) => x.includes('[r]Exod. 15:1-22[/r]'))!;
		const h = rendreParagraphe(p, idx).replace(/\u00a0/g, ' '); // espaces rendues insécables à l'affichage
		expect(h).not.toContain('class="strophe"');
		expect(h.indexOf('Cantémus Dómino')).toBeLessThan(h.indexOf('class="fr-bloc"'));
		expect(h).toContain('Cantique de Moïse. Exod. xv, 1-19');
		expect(h).toContain('Chantons au Seigneur, car il a fait éclater sa gloire ; il a précipité dans la mer le cheval et le cavalier.');
	});

	it('1er dimanche de l’Avent, Laudes : le Ps 92 en regard, le Gloria en latin seul', () => {
		const j = jourDuBreviaire(communs, lire<FichierJour>('breviaire/2026-2027/11-29.json'));
		const laudes = j.corps.split('## Laudes')[1].split('## Prime')[0];
		const h = rendreEnFrancais(laudes, fillion, null).replace(/\u00a0/g, ' ');
		expect(h).toContain("Le Seigneur a régné, et s'est revêtu de gloire : le Seigneur s'est revêtu et s'est ceint de force.");
		expect(h).toContain('Dóminus regnávit');
		expect(h).toContain('Glória Patri');
		expect(h).not.toContain('[r]');
	});
});

describe('Un verset français n’est jamais une ligne trop bas (Ps 92 des Laudes de Noël, déc. 2026)', () => {
	const lignesDe = (tete: string) =>
		communs.paragraphes
			.find((x) => x.startsWith(tete))!
			.split('\n')
			.slice(1)
			.filter((l) => !/^(℣\.|℟\.|\[r\])/.test(l));

	it('Ps 92 : « Car il a affermi » en face de « Étenim firmávit », et ainsi de suite', () => {
		const blocs = aligner(idx.psaumes.get(92)!, lignesDe('[r]Psalmus 92[/r]'))!;
		expect(blocs.map((b) => [b.la[0].split(/[ ,:]/)[0], b.la.length, b.fr])).toEqual([
			['Dóminus', 1, verset(92, 1)],
			['Étenim', 1, verset(92, 2)],
			['Paráta', 2, verset(92, 3)],
			['Elevavérunt', 2, verset(92, 4)],
			['Testimónia', 1, verset(92, 5)]
		]);
	});

	it('Ps 97 : un verset qui commence au milieu d’une ligne est en face de cette ligne', () => {
		const blocs = aligner(idx.psaumes.get(97)!, lignesDe('[r]Psalmus 97[/r]'))!;
		const b = blocs.find((x) => x.la[0].startsWith('Flúmina plaudent'))!;
		expect(b.la[0]).toContain('a conspéctu Dómini');
		expect(b.fr).toBe(`${verset(97, 8)} ${verset(97, 9)}`);
	});

	it('une partie qui s’ouvre au milieu d’un verset redonne ce verset en tête', () => {
		const tetes = new Set(communs.paragraphes.flatMap((p) => p.match(/^\[r\]Psalmus \d+\(.*\)\[\/r\]$/gm) ?? []));
		expect(tetes.size).toBeGreaterThan(50);
		for (const t of tetes) {
			const [, n, de, a] = /(\d+)\((\w+)-(\w+)\)/.exec(t)!;
			const p = communs.paragraphes.find((x) => x.includes(t))!;
			const suite = p.slice(p.indexOf(t) + t.length + 1).split('\n');
			const fin = suite.findIndex((l) => /^(℣\.|℟\.|\[r\]|&|\$)/.test(l));
			const blocs = aligner(idx.psaumes.get(Number(n))!, fin < 0 ? suite : suite.slice(0, fin), de, a);
			expect(blocs?.[0].fr, t).toBeTruthy();
		}
	});

	// les 149 psaumes, parties comprises, sont contrôlés par engine/office/test_psautier_fr.py
	it('psaumes dits d’un seul tenant : chaque verset en face de la ligne où la Vulgate le fait commencer', () => {
		const vulgate = (
			JSON.parse(readFileSync(new URL('../ecriture/ps.json', data), 'utf-8')) as { chapitres: { n: number; la: [number, string][] }[] }
		).chapitres;
		const mots = (t: string) =>
			t
				.toLowerCase()
				.replace(/[æǽ]/g, 'ae')
				.replace(/œ/g, 'oe')
				.replace(/j/g, 'i')
				.normalize('NFD')
				.replace(/\p{M}/gu, '')
				.match(/[a-z]+/g) ?? [];
		// numérotés autrement par Fillion ou par la Vulgate livrée : vus un à un (aligner.py, FILLION)
		const VUS = new Set(['15 11', '92 2', '92 3', '92 4', '132 3', '132 4']);
		const ecarts: string[] = [];
		const psaumesVus = new Set<number>();
		let versets = 0;
		for (const p of communs.paragraphes) {
			const m = /^\[r\]Psalmus (\d+)\[\/r\]$/m.exec(p);
			if (!m || psaumesVus.has(Number(m[1]))) continue;
			const n = Number(m[1]);
			const suite = p.slice(m.index + m[0].length + 1).split('\n');
			const fin = suite.findIndex((l) => /^(℣\.|℟\.|\[r\]|&|\$)/.test(l));
			const latin = fin < 0 ? suite : suite.slice(0, fin);
			const blocs = aligner(idx.psaumes.get(n)!, latin);
			if (!blocs) continue;
			psaumesVus.add(n);
			for (const v of idx.psaumes.get(n)!.versets) {
				if (v.n === 1 || VUS.has(`${n} ${v.n}`)) continue;
				const debut = mots(vulgate.find((c) => c.n === n)!.la.find(([k]) => k === v.n)![1]).slice(0, 3);
				const i = blocs.findIndex((b) => b.fr?.includes(v.fr));
				// la première ligne en regard doit porter le début du verset (deux mots sur trois : graphies diverses)
				const ligne = new Set(mots(blocs[i].la[0]));
				versets++;
				if (debut.filter((x) => ligne.has(x)).length < Math.min(2, debut.length)) ecarts.push(`Ps ${n}, ${v.n} : ${debut.join(' ')}`);
			}
		}
		expect(ecarts).toEqual([]);
		expect(psaumesVus.size).toBeGreaterThan(100);
		expect(versets).toBeGreaterThan(1200);
	});
});
