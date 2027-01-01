/**
 * Anniversaires du profil spirituel (baptême, confirmation, première communion, communion solennelle, mariage, ordination, consécrations) :
 * prières d'action de grâces proposées ce jour-là, toutes tirées de sources anciennes. Et les défunts (rubrique « defunt »).
 */
import type { FetePerso } from './types.ts';

export const ACTIONS_DE_GRACES: Record<string, [string, string][]> = {
	bapteme: [
		['thesaurisons:au-christ-roi', 'Rénover les promesses du baptême'],
		['paroissien:te-deum', 'Te Deum']
	],
	defaut: [
		['paroissien:te-deum', 'Te Deum'],
		['thesaurisons:action-de-graces', 'Action de grâces']
	]
};

/** Renouvellement des promesses déjà dit à la page des cérémonies du baptême (décision du 26 déc.) : on ne le propose pas deux fois. */
const PROMESSES = { proposee: 'thesaurisons:au-christ-roi', dite: 'eudes1906:elevation-promesses-du-bapteme' };

const ANNIVERSAIRES = ['bapteme', 'confirmation', 'communion', 'communion-solennelle', 'mariage', 'ordre', 'consecration'];

/**
 * Prières d'action de grâces pour une date du profil, ou rien si ce n'est pas un anniversaire (saint patron…). Celles que
 * la journée dit déjà (`dits` : ses textes) ne sont pas proposées. Les cérémonies du baptême ont leur propre page.
 */
export function actionsDeGraces(profil?: string, dits?: { has(id: string): boolean }): [string, string][] {
	if (!profil || !ANNIVERSAIRES.includes(profil)) return [];
	return (ACTIONS_DE_GRACES[profil] ?? ACTIONS_DE_GRACES.defaut).filter(
		([id]) => !dits?.has(id) && !(id === PROMESSES.proposee && dits?.has(PROMESSES.dite))
	);
}

/** Les prières proposées le jour anniversaire d'une mort. */
const POUR_UN_DEFUNT: [string, string][] = [
	['paroissien:de-profundis', 'De profundis'],
	['alcantara1867:autre-priere-pour-les-defunts', 'Prière de sainte Gertrude']
];
/** Une prière déjà dite ce jour-là reste proposée : elle l'est ici pour cette âme. */
export const prieresPour = (profil?: string) => (profil === 'defunt' ? POUR_UN_DEFUNT : []);

/** La croix précède le nom dans la ligne gardée : le calendrier, l'impression et l'année la montrent sans rien savoir de plus. */
export const CROIX = '† ';
export const nomDuDefunt = (f: Pick<FetePerso, 'titre'>) => f.titre.replace(/^†\s*/, '');

/** « anniversaire de sa mort, il y a 6 ans » ; `null` avant l'année de la mort, où il n'y a rien à rappeler. */
export function memoireDuDefunt(f: Pick<FetePerso, 'annee'>, annee: number): string | null {
	const n = f.annee ? annee - f.annee : undefined;
	if (n === undefined) return 'anniversaire de sa mort';
	if (n <= 0) return n ? null : 'sa mort';
	return `anniversaire de sa mort, il y a ${n} an${n > 1 ? 's' : ''}`;
}
