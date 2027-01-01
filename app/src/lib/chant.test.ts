import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANTIENNES, antienneFinale, cleIntroit, partitionAntienne, partitionIntroit, type Antienne, type Chant } from './chant.ts';
import type { Jour } from './calendrier.ts';

const data = new URL('../../../data/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf-8')) as T;
const chant = lire<Chant>('chant/chant.json');
const jours = readdirSync(new URL('calendar/', data))
	.filter((f) => f.endsWith('.json'))
	.flatMap((f) => lire<Jour[]>(`calendar/${f}`));

/** Graphies qui ne changent pas le texte : accents, æ/œ, j/i, v/u, doubles consonnes des éditions. */
const norme = (s: string) =>
	s
		.toLowerCase()
		.replace(/[æœǽ]/g, 'e')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-z ]/g, ' ')
		.replace(/ae|oe/g, 'e')
		.replace(/j|y/g, 'i')
		.replace(/v/g, 'u')
		.replace(/sollemn/g, 'solemn')
		.replace(/umquam/g, 'unquam')
		.replace(/bracch/g, 'brach')
		.replace(/intelleg/g, 'intellig')
		.replace(/millia/g, 'milia')
		.replace(/repp/g, 'rep')
		.replace(/ +/g, '');
/** Paroles chantées, sans notes ni mentions en italique. */
const paroles = (gabc: string) =>
	gabc
		.replace(/^.*%%/s, '')
		.replace(/<sp>'?ae<\/sp>/g, 'æ')
		.replace(/<(i|sp)>.*?<\/\1>/g, '')
		.replace(/<[^>]*>|\([^)]*\)|[{}*]/g, '');

describe('partitions (data/chant/chant.json)', () => {
	it('chaque pièce nomme un livre d’avant 1955, et sa page ou son feuillet', () => {
		for (const l of Object.values(chant.livres)) expect(Number(l.match(/\d{4}$/)?.[0])).toBeLessThan(1955);
		for (const p of Object.values(chant.pieces)) {
			expect(chant.livres).toHaveProperty(p.livre);
			expect(p.page || p.ajout).toBeTruthy();
			expect(p.gabc).toMatch(/^\((c|f)b?\d\) /);
			// ce livre et les feuillets ajoutés (1926, 1932) ont des droits incertains : ses notes, jamais ses signes
			expect([p.incipit, p.signes === false]).toEqual([p.incipit, p.livre === 'lu1949' || !!p.ajout]);
			if (p.signes === false) expect([p.gabc, p.tp, p.suite].join(' ')).not.toMatch(/\([^)]*[._'][^)]*\)/);
		}
	});

	it('mot pour mot : les paroles chantées sont celles du Missel de l’app, aux écarts près, tous déclarés', () => {
		let vus = 0;
		for (const j of jours) {
			const p = j.introit && partitionIntroit(chant, j.introit, j.tempora);
			if (!p) continue;
			vus++;
			const [antienne, verset] = cleIntroit(j.introit!.la).split('|').map(norme);
			const [chantee, ...suite] = paroles(p.gabc.replace(/\(::\) <i>T\. P\.<\/i>/, '').replace(/\(::\)/g, '|')).split('|');
			let attendu = antienne + verset;
			let depuis = 0; // les écarts sont dans l'ordre du texte
			for (const [missel, autre] of p.ecart) {
				const i = attendu.indexOf(norme(missel), depuis);
				expect([missel, i]).not.toEqual([missel, -1]);
				attendu = attendu.slice(0, i) + norme(autre) + attendu.slice(i + norme(missel).length);
				depuis = i + norme(autre).length;
			}
			const sansAlleluia = (s: string) => s.replace(/alleluia/g, '');
			expect([j.date, sansAlleluia(norme(chantee + ' ' + suite[0]))]).toEqual([j.date, sansAlleluia(attendu)]);
		}
		expect(vus).toBeGreaterThan(2000);
	});

	it('tous les dimanches du Temps ont leur partition', () => {
		const sans = jours
			.filter((j) => new Date(j.date + 'T12:00Z').getUTCDay() === 0 && / dimanche |^Pâques|^Pentecôte/.test(j.office))
			.filter((j) => j.introit && !partitionIntroit(chant, j.introit, j.tempora))
			.map((j) => `${j.date} ${j.office}`);
		expect(sans).toEqual([]);
	});

	it('l’alléluia du temps pascal ne paraît qu’en son temps, et le Gloria se tait au temps de la Passion', () => {
		const du = (d: string) => {
			const j = jours.find((x) => x.date === d)!;
			return partitionIntroit(chant, j.introit!, j.tempora)!.gabc;
		};
		expect(du('2027-05-03')).toContain('T. P.');
		expect(du('2027-09-14')).not.toContain('T. P.');
		expect(du('2027-09-14')).toContain('Gló');
		expect(du('2027-03-25')).not.toContain('Gló'); // Jeudi saint
	});

	it('les quatre antiennes à la Sainte Vierge, mot pour mot', () => {
		const pieces = lire<{ pieces: { id: string; latin: string }[] }>('prieres/sources.json').pieces;
		for (const [id, a] of Object.entries(ANTIENNES)) {
			// « exilium » et « exsilium » : deux graphies
			const mots = (s: string) =>
				norme(s)
					.replace(/exs/g, 'ex')
					.replace(/h|c(?=h)/g, '');
			const latin = mots(pieces.find((p) => p.id === id)!.latin);
			expect(latin.startsWith(mots(paroles(partitionAntienne(chant, a).gabc)))).toBe(true);
			expect(antienneFinale(pieces.find((p) => p.id === id)!.latin)).toBe(a);
		}
		expect(antienneFinale('Deus, in adjutórium')).toBeUndefined();
		expect(antienneFinale('Regína cæli, lætáre… Salve, Regína')).toBe('salve' satisfies Antienne);
	});
});
