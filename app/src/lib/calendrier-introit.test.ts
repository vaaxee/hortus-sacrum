import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';

const dossier = new URL('../../../data/calendar/', import.meta.url);
const annees = readdirSync(dossier).filter((f) => f.endsWith('.json'));

/** Divinum Officium y donne le français d'un autre Introït : docs/audits/INTROITS_PAPES_2027-01-01.md, à décider. */
const AUTRE_INTROIT = [
	'Sancti/01-08g',
	'Sancti/03-07',
	'Sancti/04-27',
	'Sancti/05-27',
	'Sancti/06-13',
	'Sancti/06-18',
	'Sancti/07-21',
	'Sancti/08-20',
	'Sancti/09-30',
	'Sancti/10-27',
	'Sancti/11-24',
	'Sancti/12-13',
	'Tempora/Nat1-0a',
	'Tempora/Pasc6-5',
	'Tempora/Pasc6-6'
];
/** Même texte dans les deux langues ; seule la référence est mal écrite dans l'une. */
const REFERENCE_MAL_ECRITE = [
	'Sancti/01-05',
	'Sancti/01-13',
	'Sancti/02-23o',
	'Sancti/03-25',
	'Sancti/05-06',
	'Sancti/07-24',
	'Sancti/09-27',
	'Sancti/12-03',
	'Tempora/Pasc0-6',
	'Tempora/Pent05-0',
	'Tempora/Pent05-3',
	'Tempora/Pent10-0',
	'Tempora/Quad3-3',
	'Tempora/Quadp3-4'
];

describe('Introït du jour (data/calendar)', () => {
	it.each(annees)('%s : ni le Vendredi saint ni le Samedi saint n’en ont ; le reste de la Semaine sainte, si', (f) => {
		const jours = JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[];
		const sainte = jours.filter((j) => j.tempora?.startsWith('Quad6-'));
		expect(sainte).toHaveLength(7);
		for (const j of sainte) {
			const sans = j.tempora === 'Quad6-5' || j.tempora === 'Quad6-6';
			expect([j.date, !!j.introit_incipit, !!j.introit]).toEqual([j.date, !sans, !sans]);
		}
	});

	it.each(annees)('%s : tout autre jour a son Introït, avec son texte', (f) => {
		const jours = JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[];
		const sansTexte = jours
			.filter((j) => j.tempora !== 'Quad6-5' && j.tempora !== 'Quad6-6')
			.filter((j) => !j.introit_incipit || !j.introit?.la.some((l) => l.startsWith('v. ')))
			.map((j) => `${j.date} ${j.office}`);
		expect(sansTexte).toEqual([]);
	});

	/** Livre et nombres d'une référence : « !Gn 28:17. » et « !Gen 28:17 » se valent. */
	const AUTRE_NOM: Record<string, string> = { gn: 'gen', act: 'acta', acts: 'acta', esd: 'esdr', joannes: 'joann', isa: 'is' };
	const refs = (lignes: string[]) =>
		lignes
			.filter((l) => /^!.*\w/.test(l))
			.map((l) => {
				const [, n = '', livre, reste] = /^!\s*(\d(?= ?[A-Z]))? ?([A-Za-z]*)\.? *(.*)$/.exec(l)!;
				const nom = livre.toLowerCase();
				return [n + (AUTRE_NOM[nom] ?? nom), ...(/^(?:[\d:;,.\- ]|et)*/.exec(reste)![0].match(/\d+/g) ?? [])].join(' ');
			});

	it('le français rend le même Introït que le latin', () => {
		const ecarts = new Set(
			annees
				.flatMap((f) => JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[])
				.filter((j) => j.introit?.fr && String(refs(j.introit.la)) !== String(refs(j.introit.fr)))
				.map((j) => j.fichier_divinum_officium!)
		);
		expect([...ecarts].sort()).toEqual([...AUTRE_INTROIT, ...REFERENCE_MAL_ECRITE].sort());
	});
});
