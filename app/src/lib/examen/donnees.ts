/**
 * Examens particuliers livrés (data/examens/tronson.json, engine/recueils/tronson1857/construire.py), copiés par
 * scripts/seed.mjs dans static/data/examens. Lecture seule : les choix de l'utilisateur vivent dans la table `examens`.
 */

export interface QuestionExamen {
	n: number;
	corps: string;
}

export interface ExamenLivre {
	id: string;
	/** Numéro romain dans Migne (« CXXV »). */
	numero: string;
	rang: number;
	titre: string;
	/** « Charité envers le prochain », « Humilité », « Orgueil ». */
	groupe: string;
	/** Rang dans la série, tel qu'imprimé (« Iᵉʳ de la charité envers le prochain. »). */
	serie: string;
	colonnes: string;
	/** I. Point : adoration. */
	adoration: string;
	/** II. Point : phrase qui introduit les questions. */
	intro_questions: string;
	questions_numerotees: boolean;
	questions: QuestionExamen[];
	/** Ce qui suit les questions, s'il y en a. */
	apres_questions?: string;
	/** III. Point : résolution du livre. */
	resolution: string;
	/** Notes latines, par numéro d'appel `[n]`. */
	notes: Record<string, string>;
}

export interface Examens {
	source: { ouvrage: string; edition: string; url: string; [k: string]: unknown };
	examens: ExamenLivre[];
}

let cache: Promise<Examens | null> | undefined;

export function chargerExamens(fetchFn: typeof fetch = fetch): Promise<Examens | null> {
	cache ??= fetchFn('/data/examens/tronson.json')
		.then((r) => (r.ok ? (r.json() as Promise<Examens>) : null))
		.catch(() => null)
		.then((x) => {
			if (!x) cache = undefined; // hors ligne au premier lancement : on réessaiera
			return x;
		});
	return cache;
}

/** Groupes dans l'ordre du livre (rang du premier examen). */
export function parGroupe(examens: ExamenLivre[]): [string, ExamenLivre[]][] {
	const m = new Map<string, ExamenLivre[]>();
	for (const e of [...examens].sort((a, b) => a.rang - b.rang)) m.set(e.groupe, [...(m.get(e.groupe) ?? []), e]);
	return [...m];
}

/** Retire les appels de note `[n]` d'un passage (les notes s'affichent à part). */
export const sansAppels = (s: string) => s.replace(/\s*\[\d+∗?\]/g, '');

/** Appels de note `[n]` (après `rendre`) changés en exposants qui mènent à la note sous l'examen. */
export const avecAppels = (html: string, examenId: string) =>
	html.replace(/\[(\d+∗?)\]/g, (_, n) => `<sup class="appel"><a href="#note-${examenId.replace(/\W/g, '-')}-${n}">${n}</a></sup>`);
