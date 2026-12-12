/**
 * Examens particuliers livrés (data/examens/tronson.json, engine/recueils/tronson1857/construire.py), copiés par
 * scripts/seed.mjs dans static/data/examens. Lecture seule : les choix de l'utilisateur vivent dans la table `examens`.
 */
import { rendre } from '../markup.ts';

export interface QuestionExamen {
	n: number;
	corps: string;
	/** Paragraphe imprimé sans numéro à la suite d'articles numérotés (« Enfin… ») : son rang sert de clé, sans être affiché. */
	sans_numero?: true;
}

export interface ExamenLivre {
	id: string;
	/** Numéro romain dans Migne (« CXXV »). */
	numero: string;
	rang: number;
	titre: string;
	/** « Charité envers Dieu », « Charité envers le prochain », « Humilité », « Orgueil », « Oisiveté et tiédeur ». */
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
export const sansAppels = (s: string) => s.replace(/\s*\[\d+\*?\]/g, '');

/** Ancre d'une note sous l'examen ; « 142* » est une note imprimée avec astérisque. */
export const ancreNote = (examenId: string, n: string) => `note-${examenId.replace(/\W/g, '-')}-${n.replace('*', 'bis')}`;

/** Appels de note `[n]` (après `rendre`) changés en exposants qui mènent à la note sous l'examen ; `[142bis]` est l'appel
 * « 142* » protégé de l'italique par `rendreExamen`. */
export const avecAppels = (html: string, examenId: string) =>
	html.replace(/\[(\d+)(\*|bis)?\]/g, (_, n: string, bis?: string) => {
		const id = bis ? `${n}*` : n;
		return `<sup class="appel"><a href="#${ancreNote(examenId, id)}">${id}</a></sup>`;
	});

/** Texte de l'examen en HTML, avec ses appels de note (l'astérisque d'un appel n'ouvre pas d'italique). */
export const rendreExamen = (s: string, examenId: string) => avecAppels(rendre(s.replace(/\[(\d+)\*\]/g, '[$1bis]')), examenId);
