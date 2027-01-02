import { anneeLiturgique, iso } from './calendrier.ts';
import { contenu, db, enregistrer, fidele, sansEnvoi } from './db.ts';
import { pratiquesDuPlan, regleAJour } from './plan.ts';
import { basculer } from './programme/bascule.ts';
import { chargerProgramme } from './programme/charger.ts';
import { DIMENSIONS } from './programme/types.ts';
import { depuisEtiquettes } from './etiquettes.ts';
import { pieceVersTexte, revisionsDuLivret, type Piece } from './livret.ts';
import { amorcerRoues } from './roues.ts';
import type { Pratique, Texte } from './types.ts';
import { SOURCE_VIDE } from './types.ts';

/** Date des données de départ (livret, liste, plan) : plus ancienne que toute modification de l'utilisateur. */
export const DEPART = '2000-01-01T00:00:00.000Z';

export { blocsVersCorps, pieceVersTexte } from './livret.ts';

/**
 * À chaque lancement : livre le livret (premier lancement), le plan de l'année, les textes sourcés jamais encore livrés,
 * les roues ; puis, une seule fois, archive l'ancienne liste du jour et la remplace par le programme unique (SPEC § 11).
 * Ne touche jamais à ce que l'utilisateur a modifié. La liste du jour n'est plus amorcée : elle est calculée
 * (app/src/lib/programme).
 * Des textes sourcés, seuls ceux que la journée peut montrer sont livrés ici ; les autres le sont par `livrerLaSuite`.
 */
export async function amorcer(fetchFn: typeof fetch = fetch): Promise<void> {
	suite = undefined;
	const fait = await db.meta.get('amorce');
	const niveau = (fait?.valeur as number) ?? 0;
	if (niveau < 1) await amorcerLivret(fetchFn);
	if (niveau < 2) await importerPlan(fetchFn);
	if (niveau < 2) await db.meta.put({ cle: 'amorce', valeur: 2 });
	await datesDuPlan(fetchFn);
	await amorcerSources('jour', fetchFn);
	await reviserLivret(fetchFn);
	await amorcerRoues(fetchFn);
	await rouesDesLitanies();
	await retirerRoueDesChapelets();
	await rappelsDuProfil();
	await textesDesDevotions();
	await etiquettesEnDimensions();
	await retirerPagesComposees();
	await retirerDoublonsLiguori1841();
	const programme = await chargerProgramme(fetchFn);
	if (programme) await basculer(programme);
}

/** Textes sourcés trouvés pour des dévotions du plan restées sans texte (titre de la dévotion → texte). */
const TEXTES_DES_DEVOTIONS: Record<string, string | [string[], string]> = {
	'Neuvaine à l’Immaculée Conception': 'weber:neuvaine-immaculee-conception',
	'Neuvaine au Sacré-Cœur': 'liguori:neuvaine-sacre-coeur',
	'Neuvaine de la Nativité de Notre-Dame': 'neuvaines-1886:nativite',
	'Neuvaine de l’Assomption': 'neuvaines-1886:assomption',
	'Neuvaine de Noël': 'liguori:neuvaine-de-noel',
	// pas de neuvaine propre trouvée : l'Enchiridion indulgencie toute prière faite neuf jours de suite en l'honneur du mystère
	'Neuvaine du Rosaire': [
		['sambucy:chapelet-saint-dominique', 'paroissien:litanies-sainte-vierge'],
		'Chaque jour : le chapelet et les litanies de la sainte Vierge, avec le propos de prier ainsi neuf jours de suite. Toute prière en l’honneur de Notre-Dame du Rosaire faite ainsi : 5 ans une fois le jour ; plénière à la fin, aux conditions ordinaires (Ench. 1952, n° 396).'
	],
	'Neuvaine de la Toussaint': [
		['fulconis1891:neuvaine-toussaint', 'fulconis1891:neuvaine-toussaint-prieres'],
		'Chaque jour, du 23 au 31 octobre : la lecture du jour, puis les douze demandes (D. Fulconis, L’Âme sainte, 1891, p. 535-546).'
	]
};

/** Ce que l'app avait posé elle-même sur une neuvaine avant d'en avoir le livre : remplacé s'il n'a pas été touché. */
const ANCIENS: Record<string, { textes: string; note: string }> = {
	'Neuvaine de la Toussaint': {
		textes: 'paroissien:litanies-des-saints',
		note: 'Chaque jour : les litanies des saints (5 ans ; Ench. 1952, n° 687).'
	}
};

/** Relie chaque texte une seule fois (meta « devotions-textes ») aux dévotions de ce titre, vides et jamais modifiées. */
async function textesDesDevotions(): Promise<void> {
	const livres = new Set(((await db.meta.get('devotions-textes'))?.valeur as string[] | undefined) ?? []);
	let change = false;
	for (const [titre, v] of Object.entries(TEXTES_DES_DEVOTIONS)) {
		const [ids, note] = typeof v === 'string' ? [[v], ''] : v;
		const id = ids.join('+');
		if (livres.has(id)) continue;
		let manque = false;
		for (const t of ids) if (!(await db.textes.get(t))) manque = true;
		if (manque) continue;
		for (const p of await db.pratiques.toArray()) {
			const ancien = ANCIENS[titre];
			const vide = !p.textes.length || p.textes.join() === ancien?.textes;
			if (p.titre !== titre || p.supprimeLe || !vide || !(p.modifieLe === DEPART || fidele(p))) continue;
			const q = { ...p, textes: ids, ...(note && (!p.notes || p.notes === ancien?.note) ? { notes: note } : {}) } as Pratique;
			q.original = contenu(q);
			await db.pratiques.put(q);
		}
		livres.add(id);
		change = true;
	}
	if (change) await db.meta.put({ cle: 'devotions-textes', valeur: [...livres] });
}

/**
 * Une seule fois (meta « dimensions-etiquettes ») : les étiquettes réglées à la main (ancien champ `etiquettes`, qui
 * remplaçait tout le classement) deviennent des dimensions de l'utilisateur. L'ancien champ reste lisible.
 */
async function etiquettesEnDimensions(): Promise<void> {
	if (await db.meta.get('dimensions-etiquettes')) return;
	for (const t of await db.textes.toArray()) {
		if (!t.etiquettes || t.dimensions) continue;
		const d = depuisEtiquettes(t.etiquettes);
		await db.textes.put({ ...t, dimensions: Object.fromEntries(DIMENSIONS.map((k) => [k, d[k] ?? []])) });
	}
	await db.meta.put({ cle: 'dimensions-etiquettes', valeur: true });
}

/**
 * Une seule fois (meta « pages-composees-retirees ») : les pages du chapelet, de la Triple Couronne et de l'offrande que
 * livrait composer.py sont désormais composées à l'affichage par le programme (lot 6). Leurs copies en base vont à la
 * corbeille (restaurables), seulement si l'utilisateur ne les a pas modifiées.
 */
const PAGES_COMPOSEES = [
	'hortus:triple-couronne-1',
	'hortus:triple-couronne-2',
	'hortus:triple-couronne-3',
	'hortus:offrande-du-matin',
	'hortus:chapelet-joyeux',
	'hortus:chapelet-douloureux',
	'hortus:chapelet-glorieux'
];
async function retirerPagesComposees(): Promise<void> {
	await retirerUneFois('pages-composees-retirees', PAGES_COMPOSEES);
}

/**
 * Méditations de l'Enfant Jésus (Gaume 1841) livrées par la PR #122, retirées ensuite : ce sont les mêmes textes que
 * `liguori:meditations-noel-epiphanie` dans une autre traduction (règle : ignorer ce que l'app a déjà).
 */
export const DOUBLONS_LIGUORI1841 = [
	'liguori1841:enfant-jesus-dimanche',
	'liguori1841:enfant-jesus-lundi',
	'liguori1841:enfant-jesus-mardi',
	'liguori1841:enfant-jesus-mercredi',
	'liguori1841:enfant-jesus-jeudi',
	'liguori1841:enfant-jesus-vendredi',
	'liguori1841:enfant-jesus-samedi'
];
async function retirerDoublonsLiguori1841(): Promise<void> {
	await retirerUneFois('doublons-liguori1841-retires', DOUBLONS_LIGUORI1841);
}

/** Ce que l'app écarte d'elle-même : sa corbeille n'est pas un choix de l'utilisateur (sync.ts). */
export const RETIRES: ReadonlySet<string> = new Set([...PAGES_COMPOSEES, ...DOUBLONS_LIGUORI1841, 'roue:chapelets-rosaire']);

/** Le texte livré à retirer (supprimeLe posé), ou null : absent, déjà supprimé, ou modifié par l'utilisateur. */
export function retraitDuLivre(t: Texte | undefined, quand: string): Texte | null {
	if (!t || t.supprimeLe) return null;
	if (t.modifieLe !== DEPART && !fidele(t)) return null;
	return { ...t, supprimeLe: quand };
}

/** Migration unique (meta `cle`) : retire de la base locale les textes livrés `ids` que l'utilisateur n'a pas modifiés. */
async function retirerUneFois(cle: string, ids: string[]): Promise<void> {
	if (await db.meta.get(cle)) return;
	const quand = new Date().toISOString();
	for (const id of ids) {
		const r = retraitDuLivre(await db.textes.get(id), quand);
		if (r) await db.textes.put(r);
	}
	await db.meta.put({ cle, valeur: true });
}

/** Une seule fois (meta « profil-rappels ») : les anniversaires du profil spirituel déjà saisis reçoivent le rappel la veille. */
async function rappelsDuProfil(): Promise<void> {
	if (await db.meta.get('profil-rappels')) return;
	for (const f of await db.fetes.toArray()) {
		if (f.profil && !f.supprimeLe && !f.rappelVeille) await enregistrer('fetes', { ...f, rappelVeille: true });
	}
	await db.meta.put({ cle: 'profil-rappels', valeur: true });
}

/**
 * Litanies du jour (docs/LISTE_DU_JOUR.md) : une ligne par jour de la semaine, selon la dédicace du jour,
 * les litanies alternant d'une semaine du mois à l'autre. Jours sans litanie sourcée : ligne sans prière.
 */
const LITANIES_PAR_JOUR: string[][] = [
	['fervent:litanies-sainte-trinite', 'paroissien:litanies-saint-nom', 'paroissien:litanies-des-saints'], // dimanche : sainte Trinité
	['fsspx:litanies-delivrance-ames-purgatoire', 'salve-regina:litanies-fideles-defunts'], // lundi : âmes du purgatoire
	['fervent:litanies-ange-gardien', 'jardin:litanies-de-la-sainte-face', 'janvier:litanies-sainte-face-ecriture'], // mardi : saints Anges (et la sainte Face, décision du 22 nov.)
	['beringer:litanies-saint-joseph'], // mercredi : saint Joseph
	['fervent:litanies-saint-sacrement', 'paroissien:litanies-saint-nom'], // jeudi : Saint-Sacrement
	['beringer:litanies-sacre-coeur', 'lefebvre1870:litanies-de-la-passion'], // vendredi : Sacré-Cœur et Passion (décision du 31 déc. ; les Sept Douleurs le samedi)
	['jardin:litanies-de-notre-dame-des-sept-douleurs', 'lefebvre1870:litanies-notre-dame-des-sept-douleurs'] // samedi : les deux litanies des Sept Douleurs (31 déc.) ; celles de la sainte Vierge, chaque jour à la petite couronne (26 déc.)
];

/** L'ancienne roue du samedi (`roue:litanies-6`), écartée le 26 déc., garde son nom : une roue retouchée ne doit pas revenir. */
const ANCIENNE_ROUE_DU_SAMEDI = 'roue:litanies-6';
const roueDesLitanies = (k: number) => (k === 6 ? 'roue:litanies-samedi' : `roue:litanies-${k}`);

const JOURS_NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/**
 * Roues des litanies (une par jour qui en a plusieurs) : la litanie du jour avance d'un cran chaque semaine depuis le
 * premier dimanche de l'Avent. Hors de la rosace (champ « liste »), modifiables ; le programme lit leur élément du jour.
 */
async function rouesDesLitanies(): Promise<void> {
	const livrees = new Set(((await db.meta.get('roues-litanies'))?.valeur as string[] | undefined) ?? []);
	const avant = livrees.size;
	// plus d'usage depuis le 26 déc. : livrée et jamais touchée, elle s'écarte
	const ancienne = await db.pratiques.get(ANCIENNE_ROUE_DU_SAMEDI);
	if (ancienne && !ancienne.supprimeLe && fidele(ancienne)) await db.pratiques.put({ ...ancienne, supprimeLe: new Date().toISOString() });
	for (let k = 0; k < 7; k++) {
		const ids = LITANIES_PAR_JOUR[k];
		const id = roueDesLitanies(k);
		if (ids.length < 2) continue;
		const textes = await Promise.all(ids.map((t) => db.textes.get(t)));
		if (!textes.every(Boolean)) continue;
		const existante = await db.pratiques.get(id);
		// livrée une seule fois : supprimée pour de bon, elle ne revient pas
		if (!existante && livrees.has(id)) continue;
		livrees.add(id);
		if (existante) {
			// roue livrée que l'utilisateur n'a pas touchée : elle reçoit la nouvelle liste ; une roue modifiée reste la sienne
			const memes = existante.textes?.length === ids.length && existante.textes.every((t, i) => t === ids[i]);
			if (memes || existante.supprimeLe || !fidele(existante)) continue;
			const maj = {
				...existante,
				textes: ids,
				elements: ids.map((t, i) => ({ fr: textes[i]?.titre ?? t, texte: t })),
				modifieLe: new Date().toISOString()
			} as Pratique;
			maj.original = contenu(maj);
			await db.pratiques.put(maj);
			continue;
		}
		const r = {
			id,
			origine: 'officielle',
			titre: `Litanies du ${JOURS_NOMS[k]}`,
			type: 'roue',
			regle: { genre: 'roue', unite: 'semaine' },
			textes: ids,
			promesses: '',
			indulgence: '',
			source: { ...SOURCE_VIDE },
			notes: '',
			active: true,
			liste: true,
			elements: ids.map((t, i) => ({ fr: textes[i]?.titre ?? t, texte: t })),
			creeLe: DEPART,
			modifieLe: DEPART
		} as Pratique;
		r.original = contenu(r);
		await db.pratiques.put(r);
	}
	if (livrees.size !== avant) await db.meta.put({ cle: 'roues-litanies', valeur: [...livrees] });
}

/** Une seule fois : la roue des trois chapelets n'a plus d'usage (chapelet du jour), écartée si elle n'a pas été modifiée. */
async function retirerRoueDesChapelets(): Promise<void> {
	if (await db.meta.get('roue-chapelets-retiree')) return;
	const r = await db.pratiques.get('roue:chapelets-rosaire');
	if (r && !r.supprimeLe && fidele(r)) await db.pratiques.put({ ...r, supprimeLe: new Date().toISOString() });
	await db.meta.put({ cle: 'roue-chapelets-retiree', valeur: true });
}

/** Manifeste des textes livrés (scripts/lots.mjs) : identifiant → révision (0 : jamais corrigé), et lot où il se lit. */
export interface Manifeste {
	pieces: Record<string, number>;
	lot: Record<string, string>;
}
/** Lot livré avant le premier écran : ce que la journée peut montrer. */
const JOUR = 'jour';
/** Rangs déjà donnés aux textes qui restent à livrer (meta, le temps de la livraison) : la liste garde l'ordre du fichier. */
const RANGS = 'sources-rangs';
/** Cet appareil a déjà eu toutes les prières une fois (meta) : des nouveautés qui tardent ne le ramènent pas à une première visite. */
const SERVI = 'sources-entieres';
const SANS_LIVRET = 'Le livret n’est pas encore sur cet appareil';

/**
 * Ce qui reste à livrer, comparé à ce que la base dit avoir déjà reçu (meta « sources » et « revisions »), et non à un numéro
 * de version à part : une base neuve, une sauvegarde ancienne restaurée ou une base vidée redemandent donc les textes
 * d'elles-mêmes.
 */
export function resteALivrer(pieces: Manifeste['pieces'], livres: Iterable<string>, revisions: Record<string, number>): string[] {
	const deja = new Set(livres);
	return Object.keys(pieces).filter((id) => !deja.has(id) || (revisions[id] ?? 0) < pieces[id]);
}

type PieceLivree = Omit<Texte, 'origine' | 'ordre' | 'creeLe' | 'modifieLe'> & { revision?: number };
const lireMeta = async <T>(cle: string, defaut: T): Promise<T> => ((await db.meta.get(cle))?.valeur as T | undefined) ?? defaut;

/**
 * Textes recopiés d'éditions anciennes (data/prieres/sources.json, livré en lots), marqués « Source vérifiée ».
 * Chaque texte n'est livré qu'une fois : supprimé ou modifié par l'utilisateur, il n'est jamais remis ni remplacé.
 * Un lot n'est lu que si le manifeste y annonce un texte ou une révision que la base n'a pas encore reçus.
 * Le second temps prend tout ce qui manque encore, le lot du jour compris. Un fichier refusé par le serveur (404, 503) y vaut une
 * coupure : ce qui est arrivé est gardé, puis l'erreur est dite, pour reprendre. Au premier temps, il ne retient pas l'accueil.
 */
async function amorcerSources(quoi: 'jour' | 'suite', fetchFn: typeof fetch): Promise<void> {
	const rep = await fetchFn('/data/prieres/sources-manifeste.json');
	if (!rep.ok) {
		if (quoi === 'jour') return;
		throw new Error(`Manifeste des textes : réponse ${rep.status}`);
	}
	const manifeste = (await rep.json()) as Manifeste;
	const reste = resteALivrer(manifeste.pieces, await lireMeta<string[]>('sources', []), await lireMeta('revisions', {}));
	const noms = new Set(reste.map((id) => manifeste.lot[id]).filter((l) => quoi === 'suite' || l === JOUR));
	if (!noms.size) {
		// rien n'est plus annoncé : un texte attendu, puis retiré des livraisons, n'est plus en route
		if (quoi === 'suite') await db.meta.delete(RANGS);
		return;
	}
	const manques: unknown[] = [];
	const lus = await Promise.all(
		[...noms].map(async (nom) => {
			try {
				const r = await fetchFn(`/data/prieres/textes/${nom}.json`);
				if (r.ok) return ((await r.json()) as { pieces: PieceLivree[] }).pieces;
				if (quoi === 'suite') manques.push(new Error(`Textes « ${nom} » : réponse ${r.status}`));
			} catch (e) {
				manques.push(e);
			}
			return [];
		})
	);
	const pieces = lus.flat();
	if (pieces.length || quoi === 'suite') await ranger(pieces, manifeste);
	if (manques.length) throw manques[0];
}

/** Écrit en base les textes livrés qui manquent, et les corrections de ceux qui y sont. */
async function ranger(lues: PieceLivree[], manifeste: Manifeste): Promise<void> {
	// une mise en ligne a pu passer entre le manifeste et le lot : un texte qu'il n'annonce pas n'a ni rang ni suivi ; il n'est pas
	// tenu pour livré, et le prochain manifeste l'amènera
	const pieces = lues.filter((p) => p.id in manifeste.pieces);
	// une seule transaction et des lectures/écritures groupées : au premier lancement, plusieurs centaines de pièces ;
	// l'écran, qui suit la base, ne se refait qu'une fois
	await db.transaction('rw', db.textes, db.meta, async (trans) => {
		sansEnvoi.add(trans);
		// la base a pu être vidée pendant la lecture (changement de compte) : le livret d'abord
		if (!(await db.meta.get('amorce'))) throw new Error(SANS_LIVRET);
		await reviser(pieces as (Texte & { revision?: number })[]);
		const recus = await lireMeta<string[] | undefined>('sources', undefined);
		const livres = new Set(recus ?? []);
		const attendus = Object.keys(manifeste.pieces).filter((id) => !livres.has(id));
		if (!attendus.length) return void (await db.meta.delete(RANGS));
		const nouveaux = pieces.filter((p) => !livres.has(p.id));
		// le rang de tous les textes attendus se décide au premier lot, dans l'ordre du manifeste
		const rangs = await lireMeta<Record<string, number>>(RANGS, {});
		if (recus && !Object.keys(rangs).length) await db.meta.put({ cle: SERVI, valeur: true });
		for (const id of Object.keys(rangs)) if (!(id in manifeste.pieces)) delete rangs[id];
		let ordre = Math.max((await db.textes.orderBy('ordre').last())?.ordre ?? 0, ...Object.values(rangs)) + 1;
		for (const id of attendus) if (!(id in rangs)) rangs[id] = ordre++;
		const presents = await db.textes.bulkGet(nouveaux.map((p) => p.id));
		const aEcrire: Texte[] = [];
		nouveaux.forEach((brut, i) => {
			livres.add(brut.id);
			const rang = rangs[brut.id];
			delete rangs[brut.id];
			if (presents[i]) return;
			const x = { ...brut, origine: 'officielle', ordre: rang, creeLe: DEPART, modifieLe: DEPART } as Texte;
			x.original = contenu(x);
			aEcrire.push(x);
		});
		if (aEcrire.length) await db.textes.bulkPut(aEcrire);
		await db.meta.put({ cle: 'sources', valeur: [...livres] });
		if (Object.keys(rangs).length) await db.meta.put({ cle: RANGS, valeur: rangs });
		else await db.meta.delete(RANGS);
	});
}

/** Textes livrés annoncés et pas encore arrivés sur cet appareil : leur absence n'est pas un effacement. */
export async function textesEnRoute(): Promise<Set<string>> {
	const livres = new Set(await lireMeta<string[]>('sources', []));
	return new Set(Object.keys(await lireMeta<Record<string, number>>(RANGS, {})).filter((id) => !livres.has(id)));
}
/** Cet appareil a-t-il déjà eu toutes les prières ? Vrai aussi quand des nouveautés, annoncées depuis, tardent à arriver. */
export const toutEstLa = async () => !!(await db.meta.get(SERVI)) || (!!(await db.meta.get('sources')) && !(await textesEnRoute()).size);

let suite: Promise<void> | undefined;
/**
 * Livre les textes sourcés que la journée ne montre pas, une fois l'app à l'écran. Un seul passage par livraison ; un échec
 * (réseau coupé) n'est pas gardé : la prochaine demande reprend. Refusé tant que le livret n'est pas en base (`amorcer` a échoué) :
 * ces textes prendraient les rangs des siens.
 */
export function livrerLaSuite(fetchFn: typeof fetch = fetch): Promise<void> {
	if (!suite) {
		const passage: Promise<void> = (async () => {
			if (!(await db.meta.get('amorce'))) throw new Error(SANS_LIVRET);
			await amorcerSources('suite', fetchFn);
		})().catch((e) => {
			if (suite === passage) suite = undefined;
			throw e;
		});
		suite = passage;
	}
	return suite;
}

/**
 * Corrections des textes déjà livrés : une pièce dont la `revision` (data) dépasse celle déjà appliquée remplace le texte
 * en base, seulement si l'utilisateur ne l'a pas modifié (meta « revisions » : id → révision appliquée).
 */
async function reviser(pieces: (Texte & { revision?: number })[]): Promise<void> {
	const faites = ((await db.meta.get('revisions'))?.valeur as Record<string, number> | undefined) ?? {};
	const aFaire = pieces.filter((p) => p.revision && (faites[p.id] ?? 0) < p.revision);
	if (!aFaire.length) return;
	const enBase = await db.textes.bulkGet(aFaire.map((p) => p.id));
	const aEcrire: Texte[] = [];
	aFaire.forEach((p, i) => {
		faites[p.id] = p.revision!;
		const t = enBase[i];
		if (!t || !(t.modifieLe === DEPART || fidele(t))) return;
		const { revision: _r, ...brut } = p;
		const x = { ...t, ...brut } as Texte;
		x.original = contenu(x);
		aEcrire.push(x);
	});
	if (aEcrire.length) await db.textes.bulkPut(aEcrire);
	await db.meta.put({ cle: 'revisions', valeur: faites });
}

/**
 * Importe le plan des dévotions (année liturgique en cours et suivante) comme pratiques modifiables.
 * N'écrase jamais une pratique existante. Renvoie le nombre de pratiques ajoutées.
 */
export async function importerPlan(fetchFn: typeof fetch = fetch): Promise<number> {
	const y = new Date().getFullYear();
	const textes = await db.textes.toArray();
	const t = DEPART;
	let n = 0;
	for (const a of [y - 1, y]) {
		const annee = await anneeLiturgique(a, fetchFn);
		if (!annee) continue;
		for (const b of pratiquesDuPlan(annee, textes)) {
			if (await db.pratiques.get(b.id)) continue;
			const p = { ...b, creeLe: t, modifieLe: t } as Pratique;
			p.original = contenu(p);
			await db.pratiques.put(p);
			n++;
		}
	}
	return n;
}
/**
 * Une seule fois (meta « plan-dates-2026-12-28 ») : les pratiques du plan déjà importées et jamais modifiées reçoivent les
 * dates corrigées (samedis de la Merci, neuvaine à saint Joseph une année sur deux ; le 28 déc., premiers vendredis et
 * samedis continués après la série comptée). Le passage est sans effet sur une règle déjà à jour : qui a reçu la
 * correction du 25 ne reçoit que la suite. Hors ligne, repris au lancement suivant.
 */
async function datesDuPlan(fetchFn: typeof fetch): Promise<void> {
	const cle = 'plan-dates-2026-12-28';
	if (await db.meta.get(cle)) return;
	const y = new Date().getFullYear();
	let lu = false;
	for (const a of [y - 1, y]) {
		const annee = await anneeLiturgique(a, fetchFn);
		if (!annee) continue;
		lu = true;
		for (const b of pratiquesDuPlan(annee, [])) {
			const p = await db.pratiques.get(b.id);
			const regle = regleAJour(p, b, !!p && (p.modifieLe === DEPART || fidele(p)), iso(new Date()));
			if (!p || !regle) continue;
			const q = { ...p, regle } as Pratique;
			q.original = contenu(q);
			await db.pratiques.put(q);
		}
	}
	if (lu) await db.meta.put({ cle, valeur: true });
}

/** Corrections du livret (pièces de jardin.json portant `revision`), appliquées aux textes que l'utilisateur n'a pas modifiés. */
async function reviserLivret(fetchFn: typeof fetch): Promise<void> {
	const rep = await fetchFn('/data/prieres/jardin.json');
	if (!rep.ok) return;
	const doc = (await rep.json()) as { pieces: Piece[] };
	await reviser(revisionsDuLivret(doc.pieces) as (Texte & { revision?: number })[]);
}

async function amorcerLivret(fetchFn: typeof fetch): Promise<void> {
	const rep = await fetchFn('/data/prieres/jardin.json');
	const doc = (await rep.json()) as { pieces: Piece[] };
	const textes = doc.pieces.map((p) => {
		const x = pieceVersTexte(p);
		x.creeLe = x.modifieLe = DEPART;
		x.original = contenu(x);
		return x;
	});
	await db.transaction('rw', db.textes, async () => {
		for (const x of textes) if (!(await db.textes.get(x.id))) await db.textes.put(x);
	});
}
