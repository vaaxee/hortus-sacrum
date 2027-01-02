// Coquilles de la bibliothèque (29 déc. 2026) : ce qui a été corrigé sur l'image du livre ne revient pas,
// et ce qui a été gardé (graphie ancienne) n'est pas modernisé.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const racine = new URL('../../../', import.meta.url);
const dossier = new URL('engine/recueils/relecture/bibliotheque/', racine);
const lire = (u: URL) => readFileSync(u, 'utf-8');
type Piece = { id: string; titre: string; usage?: string; latin?: string; corps: string; revision?: number };
const { pieces } = JSON.parse(lire(new URL('data/prieres/sources.json', racine))) as { pieces: Piece[] };
const parId = new Map(pieces.map((p) => [p.id, p]));
const formes = JSON.parse(lire(new URL('formes.json', dossier))) as {
	impossibles: string[];
	gardees: Record<string, string[]>;
	a_voir: Record<string, string[]>;
	a_soumettre: Record<string, string[]>;
};
const decisions = readdirSync(dossier)
	.filter((f) => /^decisions_.*\.tsv$/.test(f))
	.flatMap((f) => lire(new URL(f, dossier)).split('\n'))
	.filter((l) => l && !l.startsWith('#'))
	.map((l) => l.replaceAll('\\n', '\n').split('\t'));

describe('coquilles de la bibliothèque', () => {
	it('chaque passage corrigé se lit dans sa pièce, l’ancien n’y est plus, et la correction est livrée', () => {
		expect(decisions.length).toBeGreaterThan(80);
		for (const [id, , avant, apres] of decisions) {
			const p = parId.get(id)!;
			expect(p.corps, id).toContain(apres);
			if (!apres.includes(avant)) expect(p.corps, id).not.toContain(avant);
			expect(p.revision ?? 1, id).toBeGreaterThan(1);
		}
	});
	it('aucune forme impossible dans les prières, hors des pages encore à voir', () => {
		const trouves: Record<string, string[]> = {};
		for (const f of formes.impossibles) {
			const mot = new RegExp(`(?<![\\p{L}\\p{N}’'-])${f}(?!\\p{L})`, 'u');
			const ids = pieces.filter((p) => mot.test([p.titre, p.usage, p.latin, p.corps].join('\n'))).map((p) => p.id);
			const nouveaux = ids.filter((id) => !formes.a_voir[f]?.includes(id) && !formes.a_soumettre[f]?.includes(id));
			if (nouveaux.length) trouves[f] = nouveaux.sort();
		}
		expect(trouves).toEqual({});
	});
	it('les graphies vues et gardées sont toujours là', () => {
		for (const [id, mots] of Object.entries(formes.gardees)) for (const m of mots) expect(parId.get(id)?.corps, id).toContain(m);
	});
});
