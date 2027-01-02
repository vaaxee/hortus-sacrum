import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const lire = (chemin: string) => JSON.parse(readFileSync(new URL(`../../../data/${chemin}`, import.meta.url), 'utf-8'));

describe('itinéraire : le Cantique de Zacharie en français', () => {
	it('est celui du Petit office de 1905, mot pour mot, et sa source est dite dessous', () => {
		const texte: string = lire('prieres/sources.json').pieces.find((t: { id: string }) => t.id === 'heuresnoailles1762:itineraire').corps;
		const lignes: string[] = lire('office/parvum-fr.json').paragraphes[59].fr.split('\n').slice(2, -1);
		expect(lignes[0]).toMatch(/^Béni soit le Seigneur/);
		expect(texte).toContain(`${lignes.join('\n')}\n\n*Ce français du cantique : Petit office de la Sainte Vierge, Montréal, 1905`);
	});
});
