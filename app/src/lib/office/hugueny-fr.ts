/**
 * Ordinaire, Psautier et Commun du Bréviaire romain en français : P. É. Hugueny, O. P., avec la collaboration de l'abbé Obert, *Le
 * Bréviaire romain, textes latins et français*, Paris, Labergerie, 1934 (data/office/breviaire-fr/hugueny, préparé par heure dans
 * scripts/hugueny.mjs, contrôlé par engine/office/test_hugueny.py).
 *
 * Le latin reste le texte de l'office (CLAUDE.md § 15) : le français est posé en regard de la ligne ou de la strophe latine dont
 * il est la traduction, et de nulle autre. Une ligne que le livre n'a pas, ou pas encore, reste en latin. Les psaumes et les
 * cantiques sont de Fillion (psautier-fr.ts).
 */
import { rendre } from '../markup.ts';
import { indexer, rendreParagraphe, rendreRegard, type PsautierFr } from './psautier-fr.ts';

/** Le français d'une heure : latin d'une ligne → français ; `apres` : seulement quand la ligne d'avant est celle-là. */
export interface HeureFr {
	lignes: Record<string, string>;
	apres: Record<string, Record<string, string>>;
	/** Strophes (plusieurs lignes), la plus longue d'abord. */
	strophes: [string, string][];
}

/** Titres, références et consignes de Divinum Officium : ni traduits, ni comptés comme ligne d'avant (comme test_hugueny.py). */
const RUBRIQUE =
	/^(###|\[r\](?!Ant\.|Absolutio|Benedictio)|Extra Chorum|Deinde dicitur|Si post Completorium|secunda Domine|(Pater Noster|Credo) dicitur|In hac oratione, ad litteram|Et si tunc terminetur|Reliqua omittuntur)/;

/** Un passage latin et son français : de la ligne `de` à la ligne `a` (non comprise). */
export interface Passage {
	de: number;
	a: number;
	fr: string;
}

/** Les passages traduits d'un texte latin, par rang de leur première ligne. */
export function traduits(lignes: string[], h: HeureFr): Map<number, Passage> {
	const debuts = new Map<string, [string[], string][]>();
	for (const [la, fr] of h.strophes) {
		const l = la.split('\n');
		debuts.set(l[0], [...(debuts.get(l[0]) ?? []), [l, fr]]);
	}
	const out = new Map<number, Passage>();
	const poser = (de: number, la: string[], fr: string) => {
		const paires = la.join('\n').split('\n\n');
		const frs = fr.split('\n\n');
		if (paires.length !== frs.length) return void out.set(de, { de, a: de + la.length, fr });
		for (const [k, p] of paires.entries()) {
			const n = p.split('\n').length;
			out.set(de, { de, a: de + n, fr: frs[k] });
			de += n + 1;
		}
	};
	let avant = '';
	for (let i = 0; i < lignes.length; i++) {
		const x = lignes[i];
		if (!x || RUBRIQUE.test(x)) continue;
		const s = debuts.get(x)?.find(([l]) => l.every((y, k) => lignes[i + k] === y));
		if (s) {
			poser(i, ...s);
			i += s[0].length - 1;
		} else {
			const fr = h.apres[x]?.[avant] ?? h.lignes[x];
			if (fr) out.set(i, { de: i, a: i + 1, fr });
		}
		avant = lignes[i];
	}
	return out;
}

/** Au-delà, un passage suivi se coupe : au verset (℣.) s'il en a, sinon à chaque ligne (Te Deum, Pater et Ave à la suite). */
const LIGNES_ENSEMBLE = 6;
const LETTRES_ENSEMBLE = 400;

/** Les lignes `de` à `a` : ce qui se suit en français est mis en regard d'un seul tenant, le reste en latin seul. */
function rendreLignes(lignes: string[], t: Map<number, Passage>, de: number, a: number): string {
	const out: string[] = [];
	let seul: string[] = [];
	let suite: Passage[] = [];
	const vider = () => {
		if (seul.length) out.push(rendre(seul.join('\n')));
		seul = [];
		const versets = suite.some((p) => lignes[p.de].startsWith('℣.'));
		const lettres = suite.reduce((n, p) => n + lignes.slice(p.de, p.a).join(' ').length, 0);
		const longue = suite.length > LIGNES_ENSEMBLE || lettres > LETTRES_ENSEMBLE;
		const rangs: Passage[][] = [];
		for (const p of suite) {
			if (rangs.length && !(longue && (!versets || lignes[p.de].startsWith('℣.')))) rangs.at(-1)!.push(p);
			else rangs.push([p]);
		}
		if (rangs.length) {
			const blocs = rangs.map((r) => ({ la: lignes.slice(r[0].de, r.at(-1)!.a), fr: r.map((p) => p.fr).join('\n') }));
			out.push(rendreRegard(blocs));
		}
		suite = [];
	};
	for (let i = de; i < a; i++) {
		const p = t.get(i);
		if (p) {
			if (seul.length) vider();
			suite.push(p);
			i = p.a - 1;
		} else {
			if (suite.length) vider();
			seul.push(lignes[i]);
		}
	}
	vider();
	return out.join('\n');
}

/** Une heure en HTML : Fillion en regard des psaumes et des cantiques, Hugueny en regard du reste. */
export function rendreEnFrancais(corps: string, fillion: PsautierFr | null | undefined, h: HeureFr | null | undefined): string {
	const idx = indexer(fillion ?? { psaumes: [], cantiques: [] });
	const lignes = corps
		.replace(/\r\n?/g, '\n')
		.split('\n')
		.map((l) => l.trim());
	const t = h ? traduits(lignes, h) : new Map<number, Passage>();
	const out: string[] = [];
	for (let i = 0; i < lignes.length; i++) {
		if (!lignes[i]) continue;
		let fin = i;
		while (fin < lignes.length && lignes[fin]) fin++;
		// une antienne en deux strophes que le livre traduit d'un trait (« Ave, Regína cælórum »)
		for (let k = i; k < fin; k++) fin = Math.max(fin, t.get(k)?.a ?? 0);
		out.push(rendreParagraphe(lignes.slice(i, fin).join('\n'), idx, (de, a) => rendreLignes(lignes, t, i + de, i + a)));
		i = fin;
	}
	return out.join('\n');
}

const chargements = new Map<string, Promise<HeureFr | null>>();

/** Le français d'une heure (« laudes »), chargé une fois ; un échec n'est pas gardé. */
export function chargerHeureFr(cle: string, fetchFn: typeof fetch = fetch): Promise<HeureFr | null> {
	if (!chargements.has(cle)) {
		const p = fetchFn(`/data/office/breviaire-fr/hugueny/${cle}.json`)
			.then((r) => (r.ok ? (r.json() as Promise<HeureFr>) : null))
			.catch(() => null);
		chargements.set(cle, p);
		void p.then((d) => {
			if (!d) chargements.delete(cle);
		});
	}
	return chargements.get(cle)!;
}
