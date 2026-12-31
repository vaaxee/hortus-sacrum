import Dexie, { type Table, type Transaction } from 'dexie';
import type {
	Base,
	Coche,
	ElementListe,
	Fait,
	FetePerso,
	Meditation,
	NomTable,
	NoteJour,
	Pratique,
	Rang,
	Recueil,
	Texte,
	Version
} from './types';
import type { ReglageProgramme } from './programme/types.ts';
import type { CombatExamen } from './examen/carnet.ts';
import { commenceParLEssentiel, poserDepart, poserSeuilHabituel, seuilHabituel } from './seuil.ts';
import { TABLES } from './types';
import { propreALAppareil } from './sync-reglages.ts';

/** Base locale (IndexedDB) ; la synchronisation avec le compte s'y branche (sync.ts). */
export class HebdoDB extends Dexie {
	textes!: Table<Texte, string>;
	pratiques!: Table<Pratique, string>;
	liste!: Table<ElementListe, string>;
	recueils!: Table<Recueil, string>;
	meditations!: Table<Meditation, string>;
	fetes!: Table<FetePerso, string>;
	notes!: Table<NoteJour, string>;
	versions!: Table<Version, number>;
	coches!: Table<Coche, number>;
	faits!: Table<Fait, number>;
	meta!: Table<{ cle: string; valeur: unknown }, string>;
	/** Réglages de l'utilisateur sur le programme unique, et ses ajouts (programme/types.ts). */
	programme!: Table<ReglageProgramme, string>;
	/** Combats d'examen particulier : un par examen choisi, un seul actif (examen/carnet.ts). */
	examens!: Table<CombatExamen, string>;
	/** File d'envoi vers le serveur (voir sync.ts). */
	sortie!: Table<{ cle: string; collection: string; id: string; efface: boolean; contenu: unknown; quand?: string }, string>;

	constructor(nom = 'hebdomada') {
		super(nom);
		this.version(1).stores({
			textes: 'id, partie, categorie, origine, supprimeLe, ordre',
			pratiques: 'id, type, origine, supprimeLe',
			liste: 'id, moment, ordre, supprimeLe',
			recueils: 'id, supprimeLe',
			meditations: 'id, recueilId, rang, supprimeLe',
			fetes: 'id, [mois+jour], supprimeLe',
			notes: 'id, date, supprimeLe',
			versions: '++id, [table+objetId], date',
			coches: '++id, date, [date+elementId]',
			meta: 'cle'
		});
		this.version(2).stores({ faits: '++id, [pratiqueId+date], pratiqueId, date' });
		this.version(3).stores({ sortie: 'cle' });
		this.version(4).stores({ programme: 'id' });
		this.version(5).stores({ examens: 'id, examenId, debut, fin' });
	}
}

export const db = new HebdoDB();

/**
 * Transactions qui n'écrivent rien de l'utilisateur : ce que l'app livre après l'ouverture (seed.ts), ce qui vient du compte
 * (sync.ts). La file d'envoi ne les suit pas.
 */
export const sansEnvoi = new WeakSet<Transaction>();

const maintenant = () => new Date().toISOString();

export function nouvelId(): string {
	return crypto.randomUUID();
}

/** Contenu d'un objet sans ses champs techniques : sert aux versions et à l'original. */
export function contenu<T extends Base>(o: T): string {
	// le classement (étiquettes, dimensions) n'est pas le texte : le régler ne rend pas un texte « modifié », et ne le
	// prive donc pas des corrections livrées (révisions)
	const { original, creeLe, modifieLe, supprimeLe, ...reste } = o as T & { etiquettes?: unknown; dimensions?: unknown };
	delete reste.etiquettes;
	delete reste.dimensions;
	return JSON.stringify(reste);
}

function table<T extends Base>(nom: NomTable): Table<T, string> {
	return db[nom] as unknown as Table<T, string>;
}

/** Crée un objet. Les objets du livret ou d'une source vérifiée gardent leur original. */
export async function creer<T extends Base>(nom: NomTable, o: Omit<T, 'creeLe' | 'modifieLe'>): Promise<T> {
	const t = maintenant();
	const obj = { ...o, creeLe: t, modifieLe: t } as T;
	if (obj.origine !== 'personnel' && !obj.original) obj.original = contenu(obj);
	await table<T>(nom).put(obj);
	return obj;
}

/** Enregistre une modification en gardant la version précédente dans l'historique. */
export async function enregistrer<T extends Base>(nom: NomTable, o: T): Promise<T> {
	const avant = await table<T>(nom).get(o.id);
	const obj = { ...o, modifieLe: maintenant() };
	await db.transaction('rw', table<T>(nom), db.versions, async () => {
		if (avant && contenu(avant) !== contenu(obj)) {
			await db.versions.add({ table: nom, objetId: o.id, date: avant.modifieLe, contenu: contenu(avant) });
		}
		await table<T>(nom).put(obj);
	});
	return obj;
}

export async function dupliquer<T extends Base & { titre: string }>(nom: NomTable, id: string): Promise<T | undefined> {
	const o = await table<T>(nom).get(id);
	if (!o) return;
	const { original, supprimeLe, ...reste } = o;
	return creer<T>(nom, { ...(reste as T), id: nouvelId(), origine: 'personnel', titre: `${o.titre} (copie)` });
}

/** Suppression en deux temps : d'abord la corbeille. */
export async function mettreALaCorbeille(nom: NomTable, id: string): Promise<void> {
	await table(nom).update(id, { supprimeLe: maintenant() } as Partial<Base>);
}

export async function sortirDeLaCorbeille(nom: NomTable, id: string): Promise<void> {
	const o = await table(nom).get(id);
	if (!o) return;
	delete o.supprimeLe;
	await table(nom).put(o);
}

export async function supprimerDefinitivement(nom: NomTable, id: string): Promise<void> {
	await db.transaction('rw', table(nom), db.versions, async () => {
		await table(nom).delete(id);
		await db.versions.where('[table+objetId]').equals([nom, id]).delete();
	});
}

/** Même contenu, quel que soit l'ordre des champs : le serveur (jsonb) ne le garde pas. */
export function pareil(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
	const [x, y] = [a, b] as Record<string, unknown>[];
	const cles = Object.keys(x).filter((k) => x[k] !== undefined);
	return cles.length === Object.keys(y).filter((k) => y[k] !== undefined).length && cles.every((k) => pareil(x[k], y[k]));
}

/** Le contenu est encore celui de l'original (livret ou source vérifiée). */
export function fidele(o: Base): boolean {
	if (!o.original) return false;
	const c = contenu(o);
	return o.original === c || pareil(JSON.parse(o.original), JSON.parse(c));
}

/** Le rang dans une liste n'est pas du contenu : le changer ne fait pas d'un objet un objet « modifié ». */
function sansOrdre(json: string): Record<string, unknown> {
	const { ordre, ...reste } = JSON.parse(json) as Record<string, unknown>;
	return reste;
}

export function estModifie(o: Base): boolean {
	return !!o.original && !pareil(sansOrdre(o.original), sansOrdre(contenu(o)));
}

/** Revient à l'état d'origine (livret ou source vérifiée) ; l'état actuel passe dans l'historique. */
export async function restaurerOriginal<T extends Base>(nom: NomTable, id: string): Promise<T | undefined> {
	const o = await table<T>(nom).get(id);
	if (!o?.original) return o;
	const orig = JSON.parse(o.original) as T & { ordre?: number };
	// on garde le rang actuel : restaurer un texte ne le déplace pas
	const ordre = (o as { ordre?: number }).ordre;
	return enregistrer<T>(nom, { ...o, ...orig, ...(ordre === undefined ? {} : { ordre }), original: o.original });
}

export async function versions(nom: NomTable, id: string): Promise<Version[]> {
	const v = await db.versions.where('[table+objetId]').equals([nom, id]).toArray();
	return v.sort((a, b) => b.date.localeCompare(a.date));
}

export async function restaurerVersion<T extends Base>(nom: NomTable, id: string, v: Version): Promise<T | undefined> {
	const o = await table<T>(nom).get(id);
	if (!o) return;
	return enregistrer<T>(nom, { ...o, ...(JSON.parse(v.contenu) as T) });
}

// ------------------------------------------------------------------ export / import
export interface Sauvegarde {
	format: 'hebdomada';
	version: 1;
	date: string;
	tables: Record<string, unknown[]>;
	/** Depuis le 30 déc. 2026 : le temps de chaque jour (seuil.ts), gardé hors des tables. */
	temps?: { habituel: Rang | null; depart: boolean };
}

export async function exporter(): Promise<Sauvegarde> {
	const tables: Record<string, unknown[]> = {};
	for (const nom of [...TABLES, 'programme', 'examens', 'versions', 'coches', 'faits', 'meta'] as const) {
		tables[nom] = await (db[nom] as Table).toArray();
		// l'identifiant de l'appareil, son abonnement aux rappels et l'état de sa synchronisation ne valent que pour lui
		if (nom === 'meta') tables[nom] = (tables[nom] as { cle: string }[]).filter((m) => !propreALAppareil(m.cle));
	}
	return {
		format: 'hebdomada',
		version: 1,
		date: maintenant(),
		tables,
		temps: { habituel: seuilHabituel(), depart: commenceParLEssentiel() }
	};
}

/** Importe une sauvegarde. « remplacer » vide d'abord la base ; « fusionner » garde l'objet le plus récent. */
export async function importer(s: Sauvegarde, mode: 'remplacer' | 'fusionner'): Promise<number> {
	if (s?.format !== 'hebdomada' || !s.tables) throw new Error('Ce fichier n’est pas une sauvegarde Hebdomada.');
	// le temps choisi revient avec la sauvegarde ; sans choix dans le fichier, celui d'ici reste
	const habituel = s.temps?.habituel;
	if (habituel && (mode === 'remplacer' || !seuilHabituel())) poserSeuilHabituel(habituel);
	// la sauvegarde de qui servait déjà : sa liste ne se réduit pas à l'essentiel parce que l'app vient d'être réinstallée
	if (!s.temps?.depart) poserDepart(false);
	let n = 0;
	const noms = [...TABLES, 'programme', 'examens', 'versions', 'coches', 'faits', 'meta'] as const;
	await db.transaction(
		'rw',
		noms.map((x) => db[x] as Table),
		async () => {
			for (const nom of noms) {
				let lignes = (s.tables[nom] ?? []) as Record<string, unknown>[];
				if (nom === 'meta') lignes = lignes.filter((l) => !propreALAppareil(l.cle as string));
				const t = db[nom] as Table;
				if (mode === 'remplacer') {
					if (nom === 'meta') await db.meta.filter((m) => !propreALAppareil(m.cle)).delete();
					else await t.clear();
					await t.bulkPut(lignes);
					n += lignes.length;
					continue;
				}
				if (nom === 'versions' || nom === 'coches' || nom === 'faits') continue; // la fusion ne duplique pas les journaux
				for (const l of lignes) {
					const cle = (l.id ?? l.cle) as string;
					const existant = (await t.get(cle)) as Record<string, unknown> | undefined;
					if (!existant || String(l.modifieLe ?? '') > String(existant.modifieLe ?? '')) {
						await t.put(l);
						n++;
					}
				}
			}
		}
	);
	return n;
}
