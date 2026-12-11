/**
 * Examens particuliers de Tronson (data/examens/tronson.json, livré ; copié dans static/data par scripts/seed.mjs).
 * Textes sourcés, jamais réécrits : l'app n'en choisit que des parties (questions par numéro, résolution).
 */
import { rendre } from '../markup.ts';

export interface QuestionExamen {
	n: number;
	corps: string;
}

export interface Examen {
	id: string;
	numero: string;
	rang: number;
	titre: string;
	groupe: string;
	serie?: string;
	colonnes: string;
	adoration: string;
	intro_questions?: string;
	questions_numerotees?: boolean;
	questions: QuestionExamen[];
	apres_questions?: string | string[];
	resolution: string;
	notes: Record<string, string>;
}

export interface RecueilExamens {
	source: { auteur: string; ouvrage: string; edition: string; url: string; methode?: string };
	examens: Examen[];
}

let cache: Promise<RecueilExamens | null> | undefined;
export function chargerExamens(fetchFn: typeof fetch = fetch): Promise<RecueilExamens | null> {
	cache ??= fetchFn('/data/examens/tronson.json')
		.then((r) => (r.ok ? (r.json() as Promise<RecueilExamens>) : null))
		.catch(() => null)
		.then((x) => {
			if (!x) cache = undefined; // hors ligne au premier lancement : on réessaiera
			return x;
		});
	return cache;
}

/** Les examens par série du livre (« Charité envers le prochain »…), dans l'ordre du livre. */
export function parGroupe(examens: Examen[]): [string, Examen[]][] {
	const m = new Map<string, Examen[]>();
	for (const e of [...examens].sort((a, b) => a.rang - b.rang)) m.set(e.groupe, [...(m.get(e.groupe) ?? []), e]);
	return [...m];
}

/** Paragraphes qui suivent les questions (le livre en met parfois un ou plusieurs). */
export const apresQuestions = (e: Examen): string[] => [e.apres_questions ?? []].flat();

/** Les numéros d'appel de note présents dans un passage, dans l'ordre. */
export const appels = (t: string): string[] => [...new Set([...t.matchAll(/\[(\d+)\]/g)].map((m) => m[1]))];

/** Rend un passage de Tronson ; les appels de note « [89] » deviennent des renvois à la note. */
export function rendreExamen(t: string, prefixe = 'note'): string {
	return rendre(t).replace(/\[(\d+)\]/g, (_m, n: string) => `<sup><a href="#${prefixe}-${n}" class="appel">${n}</a></sup>`);
}

/** Recherche sans accents dans le titre et la série. */
export function filtrer(examens: Examen[], q: string): Examen[] {
	const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	const n = norm(q.trim());
	return n ? examens.filter((e) => norm(`${e.groupe} ${e.titre} ${e.numero}`).includes(n)) : examens;
}
