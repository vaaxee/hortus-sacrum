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
import { reunirCombats, type CombatExamen } from './examen/carnet.ts';
import { commenceParLEssentiel, departGarde, poserDepart, poserSeuilHabituel, seuilHabituel } from './seuil.ts';
import { TABLES } from './types';
import { fusionnerMarques, META_MARQUES, type MarquesLivres } from './marques-livres.ts';
import { fondre, noteLibre } from './notes-libres.ts';
import { fusionnerReponses, REPONSES_REUNIES, type ProfilReponses } from './reponses.ts';
import { importerGraces, lireGraces, type Grace } from './graces.ts';
import { LOCAL_DU_COMPTE, lireLocal, META_LISTES, poserLocal, propreALAppareil } from './sync-reglages.ts';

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
	sortie!: Table<
		{ cle: string; collection: string; id: string; efface: boolean; contenu: unknown; quand?: string; connues?: unknown[] },
		string
	>;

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
	temps?: { habituel: Rang | null; depart: boolean | 'quatre' };
	/** Depuis le 31 déc. 2026 : les autres réglages gardés hors des tables, quand ils ne sont pas ceux d'office. */
	locaux?: Record<string, string>;
	/** Carnet de grâces (graces.ts) : sur l'appareil seulement, ce fichier est sa seule copie. */
	graces?: Grace[];
}

/** Réglages de `localStorage` mis dans le fichier ; le temps de chaque jour a sa place à part (`temps`). */
const LOCAUX_DU_FICHIER = Object.keys(LOCAL_DU_COMPTE).filter((k) => !k.startsWith('seuil'));

export async function exporter(): Promise<Sauvegarde> {
	const tables: Record<string, unknown[]> = {};
	const noms = [...TABLES, 'programme', 'examens', 'versions', 'coches', 'faits', 'meta'] as const;
	// d'un seul tenant : une livraison passée entre deux tables dirait reçus des textes que le fichier n'a pas
	await db.transaction(
		'r',
		noms.map((x) => db[x] as Table),
		async () => {
			for (const nom of noms) tables[nom] = await (db[nom] as Table).toArray();
		}
	);
	// l'identifiant de l'appareil, son abonnement aux rappels et l'état de sa synchronisation ne valent que pour lui
	tables.meta = (tables.meta as { cle: string }[]).filter((m) => !propreALAppareil(m.cle));
	return {
		format: 'hebdomada',
		version: 1,
		date: maintenant(),
		tables,
		temps: { habituel: seuilHabituel(), depart: departGarde() },
		graces: lireGraces(),
		locaux: Object.fromEntries(
			LOCAUX_DU_FICHIER.map((k) => [k, lireLocal(k, '')] as const).filter(
				(x): x is [string, string] => x[1] !== null && x[1] !== LOCAL_DU_COMPTE[x[0]]
			)
		)
	};
}

/** Clé d'une ligne : pour les journaux, ce qu'elle dit, et non son numéro, propre à chaque appareil. */
const CLES: Partial<Record<string, (l: Record<string, unknown>) => unknown[]>> = {
	versions: (l) => [l.table, l.objetId, l.date],
	coches: (l) => [l.date, l.elementId, l.rang],
	faits: (l) => [l.pratiqueId, l.date],
	meta: (l) => [l.cle]
};
const JOURNAUX = ['versions', 'coches', 'faits'];
/** Ce que l'on règle sur un objet sans en changer la date (favori, classement). */
const SANS_DATE = ['favori', 'etiquettes', 'dimensions'];

/** Refuse un fichier abîmé avant d'avoir rien changé. */
function verifier(s: Sauvegarde, noms: readonly string[]) {
	const bon =
		s?.format === 'hebdomada' &&
		!!s.tables &&
		noms.some((nom) => s.tables[nom]) &&
		noms.every((nom) => {
			const lignes = s.tables[nom];
			if (lignes === undefined) return true;
			const cles = CLES[nom] ?? ((l) => [l.id]);
			// le rang d'une coche peut manquer ; le reste, non
			return (
				Array.isArray(lignes) &&
				lignes.every((l) => !!l && cles(l as never).filter((x) => typeof x === 'string').length >= Math.min(2, cles(l as never).length))
			);
		});
	if (!bon) throw new Error('Ce fichier n’est pas une sauvegarde Hebdomada, ou il est abîmé. Rien n’a été changé.');
}

/**
 * Importe une sauvegarde, d'un seul tenant. « remplacer » vide d'abord ce que le fichier contient (une table qu'un vieux fichier
 * ne connaît pas reste) ; « fusionner » n'ôte rien : l'objet le plus récent reste, l'autre va dans l'historique, les notes et les
 * listes se réunissent. `retour` : le fichier est l'état d'avant un import ; le temps de chaque jour revient aussi, tel quel.
 */
export async function importer(s: Sauvegarde, mode: 'remplacer' | 'fusionner', retour = false): Promise<number> {
	const noms = [...TABLES, 'programme', 'examens', 'versions', 'coches', 'faits', 'meta'] as const;
	verifier(s, noms);
	let n = 0;
	await db.transaction(
		'rw',
		noms.map((x) => db[x] as Table),
		async () => {
			for (const nom of noms) {
				if (!s.tables[nom]) continue;
				let lignes = s.tables[nom] as Record<string, unknown>[];
				if (nom === 'meta') lignes = lignes.filter((l) => !propreALAppareil(l.cle as string));
				const t = db[nom] as Table;
				if (mode === 'remplacer') {
					if (nom === 'meta') await db.meta.filter((m) => !propreALAppareil(m.cle)).delete();
					else {
						// un texte livré que le fichier ne connaît pas est venu depuis : l'ôter l'ôterait aussi du compte
						const la = new Set(lignes.map((l) => l.id));
						const livres = !retour && (nom === 'textes' || nom === 'pratiques');
						await t.filter((o: Base) => !(livres && !la.has(o.id) && o.origine !== 'personnel' && !!o.original)).delete();
					}
					await t.bulkPut(lignes);
					n += lignes.length;
				} else if (JOURNAUX.includes(nom)) {
					const cle = (l: unknown) => JSON.stringify(CLES[nom]!(l as Record<string, unknown>));
					const la = new Set((await t.toArray()).map(cle));
					for (const { id: _id, ...l } of lignes) {
						if (la.has(cle(l))) continue;
						la.add(cle(l));
						await t.add(l);
						n++;
					}
				} else for (const l of lignes) if (await fusionnerLigne(nom, l, (s.tables.versions ?? []) as Version[])) n++;
			}
		}
	);
	importerLocaux(s, mode, retour);
	importerGraces(s.graces, mode === 'remplacer');
	return n;
}

/** Les textes d'une note dans ces versions. */
export const textesDe = (v: Version[]): string[] => v.map((x) => String((JSON.parse(x.contenu) as { corps?: string }).corps ?? '').trim());

/** Vrai si la ligne du fichier a changé quelque chose ici. */
async function fusionnerLigne(nom: string, l: Record<string, unknown>, duFichier: Version[]): Promise<boolean> {
	const t = db[nom as 'textes'] as unknown as Table<Record<string, unknown>, string>;
	const ici = await t.get((l.id ?? l.cle) as string);
	if (!ici) return (await t.put(l), true);
	if (nom === 'meta') {
		const [a, b] = [ici.valeur, l.valeur];
		let valeur: unknown = a;
		if (META_LISTES.includes(l.cle as string) && Array.isArray(a) && Array.isArray(b)) valeur = [...new Set([...a, ...b])];
		else if (REPONSES_REUNIES.includes(l.cle as string)) valeur = fusionnerReponses(a as ProfilReponses, b as ProfilReponses);
		else if (l.cle === META_MARQUES) valeur = fusionnerMarques(a as MarquesLivres, b as MarquesLivres);
		if (pareil(valeur, a)) return false;
		return (await t.put({ ...ici, valeur }), true);
	}
	if (nom === 'notes' && noteLibre(l.id)) {
		const [a, b] = [ici, l].map((o) => String(o.corps ?? '').trim());
		// l'un des deux textes est une version d'avant de l'autre : rien à réunir
		if (textesDe(await versions('notes', l.id as string)).includes(b)) return false;
		const corps = textesDe(duFichier.filter((v) => v.table === 'notes' && v.objetId === l.id)).includes(a) ? b : fondre(a, b);
		if (corps === String(ici.corps ?? '').trim()) return false;
		return (await t.put({ ...ici, corps, modifieLe: maintenant() }), true);
	}
	const [d, i] = [l, ici].map((o) => String(o.modifieLe ?? ''));
	const plusRecent = d > i;
	let garde = plusRecent ? l : ici;
	// même date des deux côtés : le favori et le classement du fichier reviennent
	if (d === i) for (const k of SANS_DATE) if (l[k] !== undefined && garde[k] === undefined) garde = { ...garde, [k]: l[k] };
	// le fichier est plus récent : ce qui a été réglé ici, et qu'il n'a pas, reste
	if (plusRecent) for (const k of SANS_DATE) if (garde[k] === undefined && ici[k] !== undefined) garde = { ...garde, [k]: ici[k] };
	// ce qui est ici hors de la corbeille n'y retourne pas
	if (garde !== ici && !ici.supprimeLe && garde.supprimeLe) garde = { ...garde, supprimeLe: undefined };
	if (nom === 'programme') {
		const p = { ...(plusRecent ? ici : l), ...garde };
		if (!pareil(p, ici)) garde = p;
	}
	if (nom === 'examens') {
		const c = reunirCombats(garde as never, (plusRecent ? ici : l) as never) as unknown as typeof garde;
		if (!pareil(c, ici)) garde = c;
	}
	const perdu = (plusRecent ? ici : l) as unknown as Base;
	if (
		(TABLES as readonly string[]).includes(nom) &&
		d !== i &&
		(!perdu.original || !fidele(perdu)) &&
		!pareil(JSON.parse(contenu(perdu)), JSON.parse(contenu(garde as unknown as Base)))
	) {
		const v = { table: nom as NomTable, objetId: perdu.id, date: perdu.modifieLe, contenu: contenu(perdu) };
		const la = await db.versions.where('[table+objetId]').equals([nom, perdu.id]).toArray();
		if (!la.some((x) => x.date === v.date)) await db.versions.add(v);
	}
	if (garde === ici) return false;
	return (await t.put(garde), true);
}

/** Les réglages gardés hors de la base ; « fusionner » ne touche pas à ceux que l'on a déjà réglés ici. */
function importerLocaux(s: Sauvegarde, mode: 'remplacer' | 'fusionner', retour: boolean) {
	// le temps choisi revient avec la sauvegarde ; sans choix dans le fichier, celui d'ici reste
	const habituel = s.temps?.habituel;
	if (habituel && (mode === 'remplacer' || !seuilHabituel())) poserSeuilHabituel(habituel);
	// la sauvegarde de qui servait déjà : sa liste ne se réduit pas à l'essentiel parce que l'app vient d'être réinstallée
	if (!s.temps?.depart) poserDepart(false);
	else if (s.temps.depart !== 'quatre' && commenceParLEssentiel()) poserDepart(true, 'praecipua');
	if (retour && s.temps) {
		poserSeuilHabituel(s.temps.habituel);
		poserDepart(!!s.temps.depart, s.temps.depart === 'quatre' ? 'quatre' : 'praecipua');
	}
	if (!s.locaux) return;
	for (const k of LOCAUX_DU_FICHIER) {
		const v = s.locaux[k] ?? LOCAL_DU_COMPTE[k];
		if (mode === 'remplacer' || lireLocal(k, '') === LOCAL_DU_COMPTE[k]) poserLocal(k, v);
	}
}
