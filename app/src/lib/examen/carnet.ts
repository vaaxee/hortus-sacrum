/**
 * Carnet de l'examen particulier (docs/conception/EXAMEN_PARTICULIER_2026-12-11.md, § 5-6).
 *
 * Méthode de saint Ignace (Exercices, « Examen particulier et quotidien » et « Quatre additions », pièces
 * `ignace:examen-particulier` et `ignace:quatre-additions`) : résolution au lever ; un compte après le dîner (midi) pour
 * la matinée, un après le souper (soir) pour l'après-midi ; on compare les deux comptes du jour, chaque jour au
 * précédent, chaque semaine à la précédente.
 *
 * Un combat par examen choisi ; un seul actif à la fois, les autres archivés (`fin` rempli), jamais effacés sans le dire.
 * Le même examen se garde plusieurs semaines (durée choisie au départ, 1 à 3) : à l'échéance, rien ne change seul ; l'app
 * propose de continuer une semaine de plus ou de choisir le suivant.
 * Logique reprise de Temperamentum (src/examen/journal.ts), réécrite pour le modèle d'Hortus. Module pur : ni Dexie ni DOM.
 */

/** Comptes d'un jour : nombre de chutes notées à midi et le soir (null = pas encore noté). */
export interface Compte {
	midi: number | null;
	soir: number | null;
}

export type Resolution = { livre: true } | { perso: string };

/** Un combat d'examen particulier : une ligne de la table Dexie `examens`, collection synchronisée `examens`. */
export interface CombatExamen {
	id: string;
	/** Examen de data/examens (« tronson:charite-defauts »). */
	examenId: string;
	/** Numéros des questions retenues ; vide = toutes. */
	questions: number[];
	resolution: Resolution;
	/** AAAA-MM-JJ, jour local. */
	debut: string;
	/** Rempli à l'archivage. */
	fin?: string;
	/** Durée prévue en semaines (1 à 3 au choix, prolongeable) ; absente sur les combats d'avant ce réglage. */
	semaines?: number;
	comptes: Record<string, Compte>;
	creeLe: string;
	modifieLe: string;
	supprimeLe?: string;
}

export type Moment = keyof Compte;

export function decaler(cle: string, n: number): string {
	const [a, m, j] = cle.split('-').map(Number);
	const d = new Date(a, m - 1, j + n);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Nombre de jours de a à b (b − a). */
export function ecart(a: string, b: string): number {
	const [a1, m1, j1] = a.split('-').map(Number);
	const [a2, m2, j2] = b.split('-').map(Number);
	return Math.round((Date.UTC(a2, m2 - 1, j2) - Date.UTC(a1, m1 - 1, j1)) / 86400000);
}

/** Total d'un jour, ou null si rien n'a été noté. */
export function total(c: Compte | undefined): number | null {
	if (!c || (c.midi === null && c.soir === null)) return null;
	return (c.midi ?? 0) + (c.soir ?? 0);
}

/** Note un compte (borné à 0-99, entier) ; null efface ce compte. Renvoie un nouveau combat. */
export function noter(c: CombatExamen, date: string, moment: Moment, valeur: number | null, quand: string): CombatExamen {
	const v = valeur === null || !Number.isFinite(valeur) ? null : Math.max(0, Math.min(99, Math.round(valeur)));
	const jour = c.comptes[date] ?? { midi: null, soir: null };
	return { ...c, comptes: { ...c.comptes, [date]: { ...jour, [moment]: v } }, modifieLe: quand };
}

/** Ajoute ou retire une chute (boutons + et −). */
export function ajouter(c: CombatExamen, date: string, moment: Moment, pas: 1 | -1, quand: string): CombatExamen {
	const actuel = c.comptes[date]?.[moment] ?? 0;
	return noter(c, date, moment, actuel + pas, quand);
}

/**
 * Le même combat noté sur deux appareils : `recent` l'emporte, mais les comptes que l'autre est seul à avoir restent. `base`, la
 * version commune si elle est connue, dit ce qui a été effacé et ne doit pas revenir.
 */
export function reunirCombats(recent: CombatExamen, ancien: CombatExamen, base?: CombatExamen): CombatExamen {
	const comptes: Record<string, Compte> = {};
	for (const jour of [...new Set([...Object.keys(ancien.comptes ?? {}), ...Object.keys(recent.comptes ?? {})])].sort()) {
		const un = (m: Moment) => {
			const [r, a, b] = [recent, ancien, base].map((c) => c?.comptes?.[jour]?.[m] ?? null);
			if (base && r === b) return a;
			if (base && a === b) return r;
			return r ?? a;
		};
		comptes[jour] = { midi: un('midi'), soir: un('soir') };
	}
	const reste = { ...recent } as unknown as Record<string, unknown>;
	if (base) {
		// changé d'un seul côté (fin du combat, résolution, durée) : ce changement reste
		const [r, a, b] = [recent, ancien, base] as unknown as Record<string, unknown>[];
		const egal = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
		for (const k of new Set([...Object.keys(r), ...Object.keys(a)])) {
			if (k === 'modifieLe' || !egal(r[k], b[k])) continue;
			if (a[k] === undefined) delete reste[k];
			else reste[k] = a[k];
		}
	}
	return { ...(reste as unknown as CombatExamen), comptes };
}

export interface Semaine {
	/** 1 = première semaine du combat. */
	rang: number;
	du: string;
	au: string;
	total: number;
	joursNotes: number;
	/** Moyenne par jour noté : compare des semaines incomplètes. */
	moyenne: number | null;
}

/** Semaines de sept jours depuis le début du combat, jusqu'à `aujourdhui` (ou la fin) incluse. */
export function semaines(c: CombatExamen, aujourdhui: string): Semaine[] {
	const fin = c.fin ?? aujourdhui;
	const n = Math.max(0, ecart(c.debut, fin));
	const out: Semaine[] = [];
	for (let w = 0; w * 7 <= n; w++) {
		const du = decaler(c.debut, w * 7);
		let somme = 0;
		let notes = 0;
		for (let k = 0; k < 7 && w * 7 + k <= n; k++) {
			const t = total(c.comptes[decaler(du, k)]);
			if (t !== null) {
				somme += t;
				notes++;
			}
		}
		out.push({ rang: w + 1, du, au: decaler(du, 6), total: somme, joursNotes: notes, moyenne: notes ? somme / notes : null });
	}
	return out;
}

/** Les `n` derniers jours jusqu'à `aujourdhui` (le plus ancien d'abord), sans remonter avant le début du combat. */
export function derniersJours(
	c: CombatExamen,
	aujourdhui: string,
	n = 14
): { date: string; compte: Compte | undefined; total: number | null }[] {
	const fin = c.fin ?? aujourdhui;
	const out = [];
	for (let k = n - 1; k >= 0; k--) {
		const date = decaler(fin, -k);
		if (date < c.debut) continue;
		out.push({ date, compte: c.comptes[date], total: total(c.comptes[date]) });
	}
	return out;
}

/** Moins de chutes = « baisse » : c'est le progrès recherché. */
export type Tendance = 'baisse' | 'stable' | 'hausse' | null;

export function tendance(avant: number | null, apres: number | null): Tendance {
	if (avant === null || apres === null) return null;
	if (apres < avant) return 'baisse';
	if (apres > avant) return 'hausse';
	return 'stable';
}

/** Dernier jour noté strictement avant `date` (troisième addition : comparer au jour précédent). */
export function jourPrecedent(c: CombatExamen, date: string): string | null {
	const cles = Object.keys(c.comptes)
		.filter((k) => k < date && total(c.comptes[k]) !== null)
		.sort();
	return cles.at(-1) ?? null;
}

/** Les trois comparaisons d'Ignace pour un jour : midi → soir, jour précédent → ce jour, semaine précédente → celle-ci. */
export function comparaisons(c: CombatExamen, date: string) {
	const jour = c.comptes[date];
	const prec = jourPrecedent(c, date);
	const sem = semaines(c, date);
	const cette = sem.at(-1);
	const avant = sem.length > 1 ? sem.at(-2) : undefined;
	return {
		dansLeJour: tendance(jour?.midi ?? null, jour?.soir ?? null),
		jourPrecedent: prec,
		dUnJourALautre: tendance(prec ? total(c.comptes[prec]) : null, total(jour)),
		dUneSemaineALautre: tendance(avant?.moyenne ?? null, cette?.moyenne ?? null)
	};
}

/** Le combat actif : le plus récent sans fin, hors corbeille. */
export function actif(combats: CombatExamen[]): CombatExamen | undefined {
	return combats
		.filter((c) => !c.fin && !c.supprimeLe)
		.sort((a, b) => b.debut.localeCompare(a.debut) || b.creeLe.localeCompare(a.creeLe))[0];
}

/**
 * Le combat en cours à une date : commencé ce jour-là ou avant, pas encore terminé (le jour de `fin` appartient au
 * combat suivant, commencé ce même jour). Sert à la journée (insertions du programme) et à l'historique.
 */
export function combatDuJour(combats: CombatExamen[], date: string): CombatExamen | undefined {
	return combats
		.filter((c) => !c.supprimeLe && c.debut <= date && (!c.fin || date < c.fin))
		.sort((a, b) => b.debut.localeCompare(a.debut) || b.creeLe.localeCompare(a.creeLe))[0];
}

/** Durées proposées au départ, en semaines. */
export const DUREES = [1, 2, 3] as const;
export const DUREE_PAR_DEFAUT = 2;
const dureeValide = (n: number) => Math.min(52, Math.max(1, Math.round(n)));

/** Où en est le combat par rapport à sa durée prévue ; undefined sans durée. `atteint` : la durée est écoulée. */
export function avancement(
	c: Pick<CombatExamen, 'debut' | 'semaines'>,
	aujourdhui: string
): { semaine: number; sur: number; dernierJour: string; atteint: boolean } | undefined {
	if (!c.semaines) return;
	const sur = c.semaines;
	const dernierJour = decaler(c.debut, sur * 7 - 1);
	const semaine = Math.floor(Math.max(0, ecart(c.debut, aujourdhui)) / 7) + 1;
	return { semaine: Math.min(semaine, sur), sur, dernierJour, atteint: aujourdhui > dernierJour };
}

/** Une semaine de plus (ou une durée fixée, si le combat n'en avait pas : jusqu'à la fin de la semaine en cours). */
export function prolonger(c: CombatExamen, aujourdhui: string, quand: string): CombatExamen {
	const ecoulees = Math.floor(Math.max(0, ecart(c.debut, aujourdhui)) / 7) + 1;
	const semaines = c.semaines ? Math.max(c.semaines, ecoulees - 1) + 1 : ecoulees;
	return { ...c, semaines: dureeValide(semaines), modifieLe: quand };
}

/** Combats terminés, le plus récent d'abord. */
export function archives(combats: CombatExamen[]): CombatExamen[] {
	const a = actif(combats);
	return combats.filter((c) => c !== a && !c.supprimeLe).sort((x, y) => (y.fin ?? y.debut).localeCompare(x.fin ?? x.debut));
}

/**
 * Commencer un combat : le nouveau combat, et les combats actifs à archiver (en principe un seul ; deux appareils
 * hors ligne ont pu en commencer chacun un : tous sont archivés, rien n'est effacé).
 */
export function commencer(
	combats: CombatExamen[],
	choix: { id: string; examenId: string; questions: number[]; resolution: Resolution; semaines?: number },
	aujourdhui: string,
	quand: string
): { nouveau: CombatExamen; archives: CombatExamen[] } {
	const questions = [...new Set(choix.questions)].sort((a, b) => a - b);
	const resolution: Resolution = 'perso' in choix.resolution ? { perso: choix.resolution.perso.trim() } : { livre: true };
	if ('perso' in resolution && !resolution.perso) throw new Error('La résolution personnelle est vide.');
	return {
		nouveau: {
			id: choix.id,
			examenId: choix.examenId,
			questions,
			resolution,
			...(choix.semaines && { semaines: dureeValide(choix.semaines) }),
			debut: aujourdhui,
			comptes: {},
			creeLe: quand,
			modifieLe: quand
		},
		archives: combats.filter((c) => !c.fin && !c.supprimeLe).map((c) => ({ ...c, fin: aujourdhui, modifieLe: quand }))
	};
}

export function terminer(c: CombatExamen, aujourdhui: string, quand: string): CombatExamen {
	return c.fin ? c : { ...c, fin: aujourdhui, modifieLe: quand };
}

/**
 * Questions retenues face aux numéros de l'édition livrée : `valides` à afficher, `retirees` à signaler (« question
 * retirée de l'édition »), jamais supprimées de la sélection sans le dire. Sélection vide = toutes les questions.
 */
export function questionsRetenues(c: Pick<CombatExamen, 'questions'>, numeros: number[]): { valides: number[]; retirees: number[] } {
	if (!c.questions.length) return { valides: [...numeros], retirees: [] };
	const ok = new Set(numeros);
	return { valides: c.questions.filter((n) => ok.has(n)), retirees: c.questions.filter((n) => !ok.has(n)) };
}

/** Vérifie la forme d'un combat relu (synchronisation, sauvegarde) ; undefined s'il est illisible. */
export function valider(x: unknown): CombatExamen | undefined {
	if (!x || typeof x !== 'object') return;
	const c = x as CombatExamen;
	const date = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
	if (typeof c.id !== 'string' || typeof c.examenId !== 'string' || !date(c.debut)) return;
	if (c.fin !== undefined && !date(c.fin)) return;
	if (!Array.isArray(c.questions) || !c.questions.every((n) => Number.isInteger(n))) return;
	if (!c.resolution || typeof c.resolution !== 'object') return;
	if (!('livre' in c.resolution) && typeof (c.resolution as { perso?: unknown }).perso !== 'string') return;
	if (!c.comptes || typeof c.comptes !== 'object') return;
	if (c.semaines !== undefined && !(Number.isInteger(c.semaines) && c.semaines >= 1)) return;
	return c;
}
