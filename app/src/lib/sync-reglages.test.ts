/** Aucune clé de `meta` ni de `localStorage` ne reste hors du compte sans qu'on l'ait décidé. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCAL_APPAREIL, LOCAL_DU_COMPTE, META_DU_COMPTE, META_LIVRAISON, propreALAppareil } from './sync-reglages.ts';

const sources = readdirSync('src', { recursive: true, encoding: 'utf-8' })
	.filter((f) => /\.(ts|svelte)$/.test(f) && !f.includes('.test.'))
	.map((f) => ({ f, texte: readFileSync(join('src', f), 'utf-8') }));

/** Clés littérales, ou constantes du même fichier (ou exportées) nommées dans l'appel. */
const constantes = (texte: string) => new Map([...texte.matchAll(/const (\w+) = '([^']+)'/g)].map((m) => [m[1], m[2]]));
const exportees = new Map(
	sources.flatMap(({ texte }) => [...texte.matchAll(/export const (\w+) = '([^']+)'/g)].map((m) => [m[1], m[2]] as const))
);
function cles(motif: RegExp): Map<string, string> {
	const trouvees = new Map<string, string>();
	for (const { f, texte } of sources) {
		const ici = constantes(texte);
		for (const m of texte.matchAll(motif)) {
			const x = m[1];
			const k = x.startsWith("'") ? x.slice(1, -1) : x.startsWith('`') ? x.slice(1).split('${')[0] : (ici.get(x) ?? exportees.get(x));
			if (k) trouvees.set(k, f);
		}
	}
	return trouvees;
}

describe('inventaire de ce que l’app garde hors des tables', () => {
	it('meta', () => {
		const vues = cles(/db\.meta\.(?:get|put|delete)\((?:\{ cle: )?('[^']+'|[A-Z_]+\b)/g);
		expect(vues.size).toBeGreaterThan(15);
		const connue = (k: string) => ([...META_DU_COMPTE, ...META_LIVRAISON] as string[]).includes(k) || propreALAppareil(k);
		expect([...vues].filter(([k]) => !connue(k))).toEqual([]);
	});
	it('localStorage', () => {
		const vues = cles(/(?<!session)(?:localStorage\.setItem|garder)\(('[^']+'|`[^`]+`|[A-Z_]+\b)/g);
		expect(vues.size).toBeGreaterThan(10);
		const connue = (k: string) => k.replace(/:$/, '') in LOCAL_DU_COMPTE || (LOCAL_APPAREIL as readonly string[]).includes(k);
		expect([...vues].filter(([k]) => !connue(k))).toEqual([]);
	});
	it('les clés du compte servent encore', () => {
		const tout = sources
			.filter(({ f }) => !f.endsWith('sync-reglages.ts'))
			.map((s) => s.texte)
			.join('\n');
		for (const k of [...META_DU_COMPTE, ...Object.keys(LOCAL_DU_COMPTE)]) expect(tout, k).toMatch(new RegExp(`['\`]${k}['\`:]`));
	});
});
