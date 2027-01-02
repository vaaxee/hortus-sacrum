import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const RECUEILS = new URL('../../../data/recueils/', import.meta.url);
const lire = (f: string) => readFileSync(new URL(f, RECUEILS), 'utf-8');

describe('« Cour » lu par la machine pour « Cœur » ou « pour »', () => {
	it('dans les recueils, il ne reste que la cour d’un roi', () => {
		const fichiers = [
			...readdirSync(RECUEILS).filter((f) => f.endsWith('.json')),
			...readdirSync(new URL('gueranger/', RECUEILS)).map((f) => `gueranger/${f}`)
		];
		const restes = fichiers.flatMap((f) => [...lire(f).matchAll(/(?<!\p{L})Cour(?!\p{L}).{0,14}/gu)].map((m) => `${f} : ${m[0]}`));
		expect(restes.sort()).toEqual([
			'gueranger/v01.json : Cour du grand Roi,',
			"gueranger/v03.json : Cour de l'Emmanuel",
			'gueranger/v03.json : Cour du Roi nouvea',
			'gueranger/v10.json : Cour céleste. Puis'
		]);
	});
	it('passages rétablis d’après l’image', () => {
		expect(lire('gueranger/v12.json')).toContain('si grand personnage, pour sa sainteté et ses nombreux miracles, fut approuvé');
		expect(lire('gueranger/v13.json')).toContain("l'âme de ceux pour lesquels le Christ a voulu");
		expect(lire('gueranger/v13.json')).toContain('du monde, pour illustrer comme elles le méritent');
		expect(lire('hamon.json')).toContain('tous les mouvements de ce grand Cœur ; voilà');
	});
});

describe('L’Année liturgique : l’édition de chaque tome est celle de sa page de titre', () => {
	const { editions } = JSON.parse(lire('gueranger/index.json')) as { editions: Record<string, string> };
	it('quinze tomes, chez Oudin', () => {
		expect(Object.keys(editions)).toHaveLength(15);
		for (const e of Object.values(editions)) expect(e).toMatch(/^Paris et Poitiers, H\. Oudin, /);
	});
	it('la date d’archive.org n’est donnée comme telle que là où la page de titre manque', () => {
		const sans = Object.keys(editions).filter((t) => editions[t].includes('d’après archive.org'));
		expect(sans).toEqual(['3', '14']);
		expect([editions['7'], editions['13'], editions['15']].map((e) => /\d{4}/.exec(e)?.[0])).toEqual(['1909', '1913', '1909']);
	});
});
