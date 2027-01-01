import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';

const dossier = new URL('../../../data/calendar/', import.meta.url);
const annees = readdirSync(dossier).filter((f) => f.endsWith('.json'));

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
});
