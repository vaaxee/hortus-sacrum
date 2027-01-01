/**
 * Mes intentions : une seule liste, la même à la prière du matin et à la communion, d'un jour à l'autre. C'est la liste
 * `communion-intentions` de la table `meta`, déjà gardée dans le compte et réunie entre deux appareils (sync-reglages.ts).
 *
 * Ce qui fut écrit ailleurs, sous l'ancienne prière du matin (`intentions:<date>`) ou dans la note du jour (`note:<date>`),
 * reste dans ces notes : on le lit ici et on le prend d'un toucher. Rien n'est repris sans ce geste, et les notes ne changent
 * jamais : une ligne dont on ne veut plus entre dans `intentions-ecartees`, qui suit le compte et la sauvegarde comme la liste.
 */
import { db } from './db.ts';
import type { NoteJour } from './types.ts';

export const INTENTIONS = 'communion-intentions';

export const ECARTEES = 'intentions-ecartees';

interface Garde {
	cle: string;
	valeur: unknown;
	/** Depuis quand la liste n'est plus vide, sur cet appareil : pour l'avis « sans compte » (sans-compte.ts). */
	depuis?: string;
}
const lire = async (cle: string): Promise<string[]> => ((await db.meta.get(cle))?.valeur as string[] | undefined) ?? [];
export const lireIntentions = () => lire(INTENTIONS);
export const lireEcartees = () => lire(ECARTEES);
export async function intentionsDepuis(): Promise<string | undefined> {
	const m = (await db.meta.get(INTENTIONS)) as Garde | undefined;
	return (m?.valeur as string[] | undefined)?.length ? m!.depuis : undefined;
}

async function changer(f: (l: string[]) => string[]): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		const depuis = (await intentionsDepuis()) ?? new Date().toISOString();
		await db.meta.put({ cle: INTENTIONS, valeur: f(await lireIntentions()), depuis } as Garde);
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
/** Ôtée de la liste, elle n'est plus proposée non plus si une ancienne note la porte. */
export async function retirerIntention(t: string): Promise<void> {
	await db.transaction('rw', db.meta, db.notes, async () => {
		await changer((l) => l.filter((x) => x !== t));
		if (anciennes(await db.notes.toArray(), [], []).some((a) => a.lignes.includes(t))) await ecarterLigne(t);
	});
}

async function changerEcartees(f: (l: string[]) => string[]): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		await db.meta.put({ cle: ECARTEES, valeur: f(await lireEcartees()) });
	});
}
export const ecarterLigne = (t: string) => changerEcartees((l) => [...new Set([...l, t])]);
export const remettreLigne = (t: string) => changerEcartees((l) => l.filter((x) => x !== t));

export interface Ancienne {
	id: string;
	date: string;
	/** Où elle fut écrite. */
	lieu: 'matin' | 'note';
	lignes: string[];
}

/** Notes où il reste une ligne ni dans la liste, ni écartée, la plus récente d'abord. */
export function anciennes(notes: Pick<NoteJour, 'id' | 'corps' | 'supprimeLe'>[], liste: string[], ecartees: string[]): Ancienne[] {
	return notes
		.flatMap((n) => {
			const m = /^(note|intentions):(\d{4}-\d{2}-\d{2})$/.exec(n.id);
			if (!m || n.supprimeLe) return [];
			const lignes = lignesDe(n.corps).filter((l) => !liste.includes(l) && !ecartees.includes(l));
			return lignes.length ? [{ id: n.id, date: m[2], lieu: m[1] === 'note' ? ('note' as const) : ('matin' as const), lignes }] : [];
		})
		.sort((a, b) => b.date.localeCompare(a.date) || a.lieu.localeCompare(b.lieu));
}
