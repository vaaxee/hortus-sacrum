/**
 * Livraison en deux temps (scripts/lots.mjs) : avec les seuls textes du lot « jour », la journée est la même qu'avec tous.
 * Seules peuvent manquer, en attendant la suite, les prières proposées sous les manques (volet fermé).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decouper, JOUR, textesCites } from '../../../scripts/lots.mjs';
import { calendrierDe, CLASSEMENTS, CYCLES, PLAN, planDe, PROGRAMME, TEXTES, VOCABULAIRE } from './donnees-de-test.ts';
import { dimensionsEffectives } from '../dimensions.ts';
import { journee } from './journee.ts';

const { pieces } = JSON.parse(readFileSync('../data/prieres/sources.json', 'utf-8')) as { pieces: { id: string }[] };
const { manifeste, lots } = decouper(pieces, textesCites('..'));
const attendus = new Set(pieces.map((p) => p.id).filter((id) => manifeste.lot[id] !== JOUR));

describe('lots des textes sourcés', () => {
	it('chaque texte est dans un lot et un seul, et le manifeste garde l’ordre du fichier', () => {
		const ids = Object.values(lots).flatMap((l) => l.map((p) => p.id));
		expect(ids.sort()).toEqual(pieces.map((p) => p.id).sort());
		expect(Object.keys(manifeste.pieces)).toEqual(pieces.map((p) => p.id));
		expect(attendus.size).toBeGreaterThan(pieces.length / 2);
	});
	it.each(['2026-2027', '2027-2028'])(
		'la journée ne demande aucun texte de la suite (%s)',
		(annee) => {
			const jours = calendrierDe(annee);
			const plan = annee === '2026-2027' ? PLAN : planDe(jours);
			const demandes = new Set<string>();
			const calculer = (partiel: boolean, jour: (typeof jours)[number]) => {
				const texte = (id: string) => {
					if (!partiel || !attendus.has(id)) return TEXTES.get(id);
					demandes.add(id);
				};
				const { lignes, lectures } = journee(PROGRAMME, {
					jour,
					pratiques: plan,
					corps: (id) => texte(id)?.corps,
					cycles: CYCLES,
					vocabulaire: VOCABULAIRE,
					dimensions: (id) => {
						const t = texte(id);
						return t ? dimensionsEffectives(t, CLASSEMENTS[id]).valeurs : undefined;
					},
					examenActif: true
				});
				return { lignes, lectures };
			};
			// un jour sur trois suffit pour comparer ; `demandes` nomme le texte en faute
			for (const j of jours.filter((_, i) => i % 3 === 0)) expect(calculer(true, j), j.date).toEqual(calculer(false, j));
			expect([...demandes]).toEqual([]);
		},
		120_000
	);
});
