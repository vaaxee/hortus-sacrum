/**
 * L'app est montrée publiquement (décision du 26 déc. 2026) : aucune mention affichée ne renvoie à une personne, à une
 * demande ou à une décision du projet. « Votre » reste permis pour ce que chacun règle lui-même (son profil, ses choix).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHOIX } from './choix.ts';

const lire = (f: string) => JSON.parse(readFileSync(`../data/${f}`, 'utf-8'));
const PERSONNEL =
	/utilisateur|votre (livret|programme|demande)|que vous avez (donné|fourni)|(décision|demande|arbitrage) du \d|fournis? par|docs\/|\bSPEC\b|\baudit\b|non branché/iu;

/** Les prières qu'on ajoute soi-même au questionnaire. */
const AJOUTEES = new Set(CHOIX.filter((c) => c.ajoutee).flatMap((c) => c.entrees));

describe('mentions affichées', () => {
	it('bibliothèque : usage, indulgence, titre et source de chaque texte', () => {
		const { pieces } = lire('prieres/sources.json') as { pieces: Record<string, unknown>[] };
		const fautes = pieces.flatMap((p) => {
			const s = p.source as Record<string, string>;
			return [p.titre, p.partie, p.usage, p.indulgence, s.ouvrage, s.edition, s.page]
				.filter((v) => PERSONNEL.test(String(v ?? '')))
				.map((v) => `${p.id} : ${v}`);
		});
		expect(fautes).toEqual([]);
	});
	it('indulgences et recueils', () => {
		const ind = lire('prieres/indulgences.json') as { fiches: object; sans_compte: object };
		expect(JSON.stringify([ind.fiches, ind.sans_compte])).not.toMatch(PERSONNEL);
		for (const f of readdirSync('../data/recueils').filter((x) => x.endsWith('.json')))
			expect(String(lire(`recueils/${f}`).provenance), f).not.toMatch(PERSONNEL);
	});
	// l'examen particulier et le jour de la récollection : chacun les règle
	const CHOISIS = ['prog:examen-particulier', 'prog:recollection-veille', 'prog:recollection'];
	it('« Pourquoi aujourd’hui ? » : « votre choix » seulement pour ce que chacun a choisi', () => {
		const programme = lire('programme/programme.json') as { entrees: Record<string, unknown>[]; plan: Record<string, unknown> };
		const fautes: string[] = [];
		const parcourir = (o: unknown, id: string) => {
			if (Array.isArray(o)) o.forEach((x) => parcourir(x, id));
			else if (o && typeof o === 'object')
				for (const [k, v] of Object.entries(o)) {
					if (typeof v !== 'string') parcourir(v, id);
					else if (k === 'source' || k === 'texte') {
						if (/^utilisateur:[\w-]+$/.test(v)) continue; // identifiant d'un texte, jamais affiché
						if (PERSONNEL.test(v) || (/votre choix/i.test(v) && !CHOISIS.includes(id) && !AJOUTEES.has(id))) fautes.push(`${id} : ${v}`);
					}
				}
		};
		// la source d'une entrée (et non de sa phrase) est une note de travail, jamais affichée
		for (const { source: _s, ...e } of programme.entrees) parcourir(e, String(e.id));
		for (const [cle, r] of Object.entries(programme.plan)) parcourir(r, cle);
		expect(fautes).toEqual([]);
	});
});
