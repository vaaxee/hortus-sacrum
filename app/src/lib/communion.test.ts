/**
 * Cartes de communion : chaque prière se retrouve mot pour mot dans un texte livré, la prière tourne selon la date, et les
 * motifs suivent le calendrier et le programme sur toute l'année 2026-2027.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	corpsDeLaPriere,
	motifsDuJour,
	plenieresDuJour,
	prieresDuJour,
	type DonneesCommunion,
	type GenreDeCarte,
	type PriereDeCarte
} from './communion.ts';
import type { Recueil } from './meditations.ts';
import { CALENDRIER, corps, CYCLES, dimensions, PLAN, PROGRAMME, TEXTES, VOCABULAIRE } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';
import { normaliser } from './programme/texte.ts';

const lire = (c: string) => readFileSync(new URL(`../../../${c}`, import.meta.url), 'utf-8');
const D = JSON.parse(lire('data/programme/communion.json')) as DonneesCommunion;
const recueils = new Map<string, Recueil>();
function hote(p: PriereDeCarte): string | undefined {
	if (p.texte) return corps(p.texte);
	if (!recueils.has(p.recueil!)) recueils.set(p.recueil!, JSON.parse(lire(`data/recueils/${p.recueil}.json`)) as Recueil);
	return recueils.get(p.recueil!)!.entrees.find((e) => e.cle === p.cle)?.corps;
}
const jourDe = (date: string) => CALENDRIER.find((j) => j.date === date)!;
function motifs(date: string, plan = true) {
	const jour = jourDe(date);
	const pratiques = plan ? PLAN : [];
	const jr = journee(PROGRAMME, { jour, pratiques, corps, cycles: CYCLES, dimensions, vocabulaire: VOCABULAIRE });
	return motifsDuJour({ jour, jr, programme: PROGRAMME, pratiques, cycles: CYCLES });
}

describe('prières de la carte', () => {
	for (const genre of ['communion', 'spirituelle'] as GenreDeCarte[]) {
		it(`${genre} : chaque extrait existe, commence et finit proprement`, () => {
			for (const p of D[genre]) {
				const t = corpsDeLaPriere(p, hote(p));
				expect(t, p.id).toBeTruthy();
				expect(t!.length, p.id).toBeGreaterThan(200);
				expect(t, p.id).toMatch(/^\p{Lu}/u);
				expect(t, p.id).toMatch(/[.!?]$/);
				// ni consigne, ni titre, ni appel de note dans la prière
				expect(t, p.id).not.toMatch(/^#|\*|[¹²³⁴⁵⁶]/m);
			}
			expect(new Set(D[genre].map((p) => p.id)).size).toBe(D[genre].length);
		});
		it(`${genre} : une autre prière chaque jour, la même pour la même date`, () => {
			for (let i = 1; i < CALENDRIER.length; i++) {
				const [veille, jour] = [CALENDRIER[i - 1], CALENDRIER[i]].map((j) => prieresDuJour(D[genre], j)[0].id);
				// le jour des Morts garde la formule du lundi, quand il tombe un mardi
				if (CALENDRIER[i].date !== '2027-11-02') expect(jour, CALENDRIER[i].date).not.toBe(veille);
				expect(prieresDuJour(D[genre], CALENDRIER[i])[0].id).toBe(jour);
			}
			// toutes servent dans l'année
			expect(new Set(CALENDRIER.map((j) => prieresDuJour(D[genre], j)[0].id)).size).toBe(D[genre].length);
		});
	}
	it('le jour passe avant la rotation', () => {
		expect(prieresDuJour(D.communion, jourDe('2026-12-12'))[0].id).toBe('liguori-marie');
		expect(prieresDuJour(D.communion, jourDe('2026-12-11'))[0].id).toBe('liguori-douleur');
		expect(prieresDuJour(D.spirituelle, jourDe('2026-12-14'))[0].id).toBe('purgatoire');
	});
});

describe('citations', () => {
	it('fins, exergue et intentions sont mot pour mot dans leur texte', () => {
		expect(Object.keys(D.fins).sort()).toEqual([...VOCABULAIRE.fins_principales].sort());
		for (const c of [D.exergue, D.intentions, ...Object.values(D.fins)]) expect(corps(c.texte), c.phrase).toContain(c.phrase);
		expect(TEXTES.get(D.indulgence_spirituelle)?.indulgence).toContain('Acte de communion spirituelle, quelle qu’en soit la formule');
	});
	it('les conditions sont celles de l’avis du livret', () => {
		const nu = (s: string) => normaliser(s.replace(/\\textit\{([^}]*)\}/g, '$1').replace(/~/g, ' '));
		const avis = nu(lire('docs/livret/source/recueil.tex'));
		for (const c of D.conditions.ordinaires) expect(avis).toContain(nu(c));
		// l'état requis : la même phrase, sans son renvoi à une prière du livret (entre parenthèses)
		const sansRenvoi = lire('docs/livret/source/recueil.tex').replace(
			' (c’est l’objet de l’\\textit{Intention d’indulgences} du matin)',
			''
		);
		expect(nu(sansRenvoi)).toContain(nu(D.conditions.etat));
	});
});

describe('motifs du jour', () => {
	it('un samedi de l’Avent, dans l’octave de l’Immaculée Conception', () => {
		const m = motifs('2026-12-12', false);
		expect(m.map((x) => x.genre)).toEqual(['Octave', 'Temps', 'Semaine', 'Mois']);
		expect(m[0].texte).toBe('5e jour dans l’octave de l’Immaculée Conception');
		expect(m[2].texte).toBe('Samedi, la sainte Vierge');
	});
	it('le rang de l’office n’est pas dit deux fois', () => {
		expect(motifs('2026-12-24', false)[0]).toEqual({
			genre: 'Vigile',
			texte: 'Vigile de la Nativité de Notre-Seigneur',
			detail: 'de 1re classe'
		});
	});
	it('une neuvaine en cours, avec son rang', () => {
		const m = motifs('2027-07-20', false).find((x) => x.genre === 'Neuvaine' && /Anne/.test(x.texte));
		expect(m?.detail).toBe('4e jour');
		// dix méditations, de l'Ascension à la vigile de la Pentecôte : pas de rang plutôt qu'un rang faux
		expect(motifs('2027-05-10', false).find((x) => /Saint-Esprit/.test(x.texte))?.detail).toBeUndefined();
		// le plan, lui, compte ses neuf jours
		expect(motifs('2027-05-10').find((x) => /Saint-Esprit/.test(x.texte))?.detail).toBe('4e jour');
		// règle à plusieurs fenêtres : le rang est celui de la fenêtre du jour, jamais plus de neuf
		expect(motifs('2027-07-20', false).find((x) => /Auxiliaires/.test(x.texte))?.detail).toMatch(/^[1-9]e jour$/);
	});
	it('toute l’année : au moins le temps, la semaine et le mois, sans doublon', () => {
		for (const j of CALENDRIER) {
			const m = motifs(j.date);
			for (const g of ['Temps', 'Semaine', 'Mois']) expect(m.filter((x) => x.genre === g).length, `${j.date} ${g}`).toBe(1);
			expect(new Set(m.map((x) => x.texte)).size, `${j.date} : ${m.map((x) => x.texte).join(' | ')}`).toBe(m.length);
		}
	});
});

it('plénières : la seule part de la mention qui en parle, de l’Enchiridion de 1952', () => {
	const p = plenieresDuJour([D.indulgence_spirituelle, 'gertrude:communion-a-jesus-christ'], TEXTES);
	expect(p).toHaveLength(1);
	expect(p[0].mention).toMatch(/^Plénière, aux conditions ordinaires/);
	expect(p[0].mention).not.toContain('3 ans');
});
