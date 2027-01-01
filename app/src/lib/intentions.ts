/**
 * Mes intentions : une seule liste, la même à la prière du matin et à la communion, d'un jour à l'autre. C'est la liste
 * `communion-intentions` de la table `meta`, déjà gardée dans le compte et réunie entre deux appareils (sync-reglages.ts).
 *
 * Ce qui fut écrit ailleurs, sous l'ancienne prière du matin (`intentions:<date>`) ou dans la note du jour (`note:<date>`),
 * reste dans ces notes : on le lit ici et on le prend d'un toucher. Rien n'est repris ni effacé sans ce geste.
 */
import { db } from './db.ts';
import type { NoteJour } from './types.ts';

export const INTENTIONS = 'communion-intentions';

export const lireIntentions = async (): Promise<string[]> => ((await db.meta.get(INTENTIONS))?.valeur as string[] | undefined) ?? [];

async function changer(f: (l: string[]) => string[]): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		await db.meta.put({ cle: INTENTIONS, valeur: f(await lireIntentions()) });
	});
}

/** Une intention par ligne écrite. */
export const lignesDe = (corps: string): string[] => [
	...new Set(
		corps
			.split('\n')
			.map((l) => l.trim())
			.filter(Boolean)
	)
];

export const ajouterIntentions = (texte: string) => changer((l) => [...new Set([...l, ...lignesDe(texte)])]);
export const retirerIntention = (t: string) => changer((l) => l.filter((x) => x !== t));

export interface Ancienne {
	id: string;
	date: string;
	/** Où elle fut écrite. */
	lieu: 'matin' | 'note';
	lignes: string[];
}

/** Notes des jours où il reste une ligne hors de la liste, la plus récente d'abord. */
export function anciennes(notes: Pick<NoteJour, 'id' | 'corps' | 'supprimeLe'>[], liste: string[]): Ancienne[] {
	return notes
		.flatMap((n) => {
			const m = /^(note|intentions):(\d{4}-\d{2}-\d{2})$/.exec(n.id);
			if (!m || n.supprimeLe) return [];
			const lignes = lignesDe(n.corps).filter((l) => !liste.includes(l));
			return lignes.length ? [{ id: n.id, date: m[2], lieu: m[1] === 'note' ? ('note' as const) : ('matin' as const), lignes }] : [];
		})
		.sort((a, b) => b.date.localeCompare(a.date) || a.lieu.localeCompare(b.lieu));
}
