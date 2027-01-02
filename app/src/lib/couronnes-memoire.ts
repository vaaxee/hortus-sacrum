/**
 * Les jours de prière gardés en mémoire pour les couronnes. Relire sept ans de coches à chaque coche prenait deux
 * secondes : la table est lue une fois, par petits lots, puis seules les lignes touchées sont relues. Dexie annonce
 * chaque écriture validée, d'où qu'elle vienne (coche, synchronisation, autre onglet) ; une écriture en nombre, ou une
 * table vidée (sauvegarde, changement de compte), fait tout relire. Rien n'est enregistré.
 */
import { Dexie, RangeSet, type IntervalTree, type Table } from 'dexie';

/** Jours distincts d'une ligne ou d'une pratique, avec le nombre de lignes de chaque jour. */
export interface Jours {
	readonly size: number;
	has(date: string): boolean;
	get(date: string): { n: number } | undefined;
	keys(): Iterable<string>;
}
export type JoursParCle = ReadonlyMap<string, Jours>;

interface Jour {
	cle: string;
	date: string;
	/** lignes de ce jour (l'Angélus en a trois) : le jour s'efface avec la dernière */ n: number;
}

/** Lignes lues d'un coup : assez peu pour que l'écran réponde entre deux lots. */
const LOT = 1000;
/** Au-delà, tout relire coûte moins que relire ligne à ligne. */
const MAX_TOUCHEES = 1000;

/**
 * Rend la lecture, toujours à jour, des jours de `table` rangés par `clesDe` (une ligne peut se ranger sous deux clés).
 * Rien n'est lu avant le premier appel.
 */
export function memoireDesJours<T extends { date: string }>(
	table: Table<T, number>,
	clesDe: (ligne: T) => string | string[]
): () => Promise<JoursParCle> {
	let jours = new Map<string, Map<string, Jour>>();
	let parId = new Map<number, Jour | Jour[]>();
	let toutRelire = true;
	const touchees = new Set<number>();

	Dexie.on('storagemutated', (parties: Record<string, IntervalTree | undefined>) => {
		const ids = parties[`idb://${table.db.name}/${table.name}/`];
		if (!ids || toutRelire) return;
		// l'annonce d'un autre onglet arrive sans ses méthodes : on la reprend dans un RangeSet d'ici
		for (const { from, to } of new RangeSet().add(ids as never)) {
			if (from !== to || typeof from !== 'number' || touchees.size >= MAX_TOUCHEES) return void (toutRelire = true);
			touchees.add(from);
		}
	});

	function poser(id: number, ligne: T | undefined) {
		for (const avant of [parId.get(id) ?? []].flat()) if (!--avant.n) jours.get(avant.cle)!.delete(avant.date);
		parId.delete(id);
		if (!ligne) return;
		const cles = clesDe(ligne);
		parId.set(id, typeof cles === 'string' ? ranger(cles, ligne.date) : cles.map((c) => ranger(c, ligne.date)));
	}
	function ranger(cle: string, date: string): Jour {
		let dates = jours.get(cle);
		if (!dates) jours.set(cle, (dates = new Map()));
		let jour = dates.get(date);
		if (!jour) dates.set(date, (jour = { cle, date, n: 0 }));
		jour.n++;
		return jour;
	}

	async function toutLire() {
		toutRelire = false;
		touchees.clear();
		jours = new Map();
		parId = new Map();
		for (let dernier = -Infinity; !toutRelire;) {
			const lot = await table.where(':id').above(dernier).limit(LOT).toArray();
			for (const l of lot) poser((l as T & { id: number }).id, l);
			if (lot.length < LOT) return;
			dernier = (lot[lot.length - 1] as T & { id: number }).id;
		}
	}

	async function mettreAJour(): Promise<JoursParCle> {
		try {
			while (toutRelire || touchees.size) {
				if (toutRelire) await toutLire();
				else {
					const ids = [...touchees];
					touchees.clear();
					const lignes = await table.bulkGet(ids);
					ids.forEach((id, i) => poser(id, lignes[i]));
				}
			}
		} catch (e) {
			toutRelire = true;
			throw e;
		}
		return jours;
	}

	// une lecture à la fois : celle qui suit profite de la précédente
	let file: Promise<unknown> = Promise.resolve();
	return () => {
		const suite = file.then(mettreAJour, mettreAJour);
		file = suite;
		return suite;
	};
}
