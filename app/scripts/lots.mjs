// Découpe des textes sourcés (data/prieres/sources.json) en lots, livrés à l'app en deux temps (src/lib/seed.ts) :
// « jour », ce que la journée peut montrer, avant le premier écran ; les autres, juste après.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Lot lu avant le premier écran. */
export const JOUR = 'jour';
/** Nombre de lots de la suite : une correction ne fait relire que le sien, et les autres restent dans le cache. */
const SUITE = 8;

/**
 * Lot d'un texte de la suite : tout un ouvrage (début de l'identifiant) ensemble, toujours dans le même lot.
 * @param {string} id
 */
function lotDe(id) {
	let h = 0;
	for (const c of id.split(':')[0]) h = (h * 31 + c.charCodeAt(0)) >>> 0;
	return `suite-${h % SUITE}`;
}

/**
 * Fichiers sous `dossier` dont le nom passe `garder`.
 * @param {string} dossier
 * @param {(f: string) => boolean} garder
 */
const fichiers = (dossier, garder) =>
	readdirSync(dossier, { recursive: true, encoding: 'utf-8' })
		.filter(garder)
		.map((f) => join(dossier, f));

/**
 * Identifiants que nomme, entre guillemets, le programme, ses données ou le code de l'app : tout ce qu'une journée peut
 * montrer. Rien n'est déclaré à la main : un texte nouvellement cité change de lot de lui-même (lots.test.ts le vérifie
 * en comparant les journées de l'année).
 * @param {string} racine racine du dépôt
 */
export function textesCites(racine) {
	const lus = [
		...['programme', 'communion', 'cycles'].map((f) => join(racine, 'data', 'programme', `${f}.json`)),
		join(racine, 'data', 'roues.json'),
		...fichiers(join(racine, 'app', 'src'), (f) => /\.(ts|svelte)$/.test(f) && !f.endsWith('.test.ts'))
	];
	/** @type {Set<string>} */
	const cites = new Set();
	for (const f of lus) for (const m of readFileSync(f, 'utf-8').matchAll(/["'`]([\w-]+:[\w.-]+)["'`]/g)) cites.add(m[1]);
	return cites;
}

/**
 * Le manifeste garde l'ordre des pièces, qui est leur rang dans la liste des prières.
 * @template {{ id: string, revision?: number }} P
 * @param {P[]} pieces
 * @param {Set<string>} cites
 */
export function decouper(pieces, cites) {
	/** @type {Record<string, P[]>} */
	const lots = { [JOUR]: [] };
	/** @type {Record<string, string>} */
	const lot = {};
	for (const p of pieces) {
		lot[p.id] = cites.has(p.id) ? JOUR : lotDe(p.id);
		(lots[lot[p.id]] ??= []).push(p);
	}
	return { manifeste: { pieces: Object.fromEntries(pieces.map((p) => [p.id, p.revision ?? 0])), lot }, lots };
}
