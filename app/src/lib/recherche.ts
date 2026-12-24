/**
 * Recherche dans la bibliothèque : sans accents, ligatures, apostrophes ni tirets, mot par mot (chaque mot saisi est le
 * début d'un mot de la prière), dans le titre, puis l'auteur, l'ouvrage et la partie, puis le texte. Module pur.
 */
import { nu } from './markup.ts';
import { partieDe } from './parties.ts';
import type { Texte } from './types.ts';

/** Où la prière répond : son titre ; son auteur, son ouvrage ou sa partie ; son texte. */
export type Lieu = 'titre' | 'ouvrage' | 'texte';

const LIGATURES: Record<string, string> = { œ: 'oe', æ: 'ae' };

/** « Sacré-Cœur » → « sacre coeur » ; « l’humilité » → « l humilite ». */
export function normaliser(s: string): string {
	// classes écrites en clair, et non \p{L} : quatre fois plus vite sur les 6 Mo de la bibliothèque
	return s
		.normalize('NFD')
		.toLowerCase()
		.replace(/[\u0300-\u036f]+/g, '')
		.replace(/[œæ]/g, (c) => LIGATURES[c])
		.replace(/[^a-z0-9\u00df-\u024f\u0370-\u1fff]+/g, ' ')
		.trim();
}

/** Mots de liaison et élisions : ignorés dès qu'un autre mot est saisi (« litanies de l’humilité »). */
const LIAISONS = new Set('a au aux d de des du en et l la le les n par pour qu s sur un une'.split(' '));

export function motsDe(recherche: string): string[] {
	const tous = [...new Set(normaliser(recherche).split(' ').filter(Boolean))];
	const pleins = tous.filter((m) => !LIAISONS.has(m));
	return pleins.length ? pleins : tous;
}

/** Une prière préparée pour la recherche ; chaque champ commence par une espace, pour chercher des débuts de mot. */
export interface Fiche {
	t: Texte;
	titre: string;
	ouvrage: string;
	/** Préparé à la première demande : c'est de loin le plus long. */
	readonly texte: string;
}

const pretes = new WeakMap<Texte, Fiche>();

function fiche(t: Texte): Fiche {
	let f = pretes.get(t);
	if (!f) {
		let texte: string | undefined;
		f = {
			t,
			titre: ' ' + normaliser(t.titre),
			ouvrage: ' ' + normaliser(`${t.source?.ouvrage ?? ''} ${t.partie} ${partieDe(t)}`),
			get texte() {
				return (texte ??= ' ' + normaliser(`${t.usage ?? ''} ${nu(t.corps)} ${t.latin ?? ''}`));
			}
		};
		pretes.set(t, f);
	}
	return f;
}

export function preparer(textes: Texte[]): Fiche[] {
	return textes.map(fiche);
}

/** Prépare les textes par petits lots, entre deux gestes, pour que la première lettre réponde aussitôt. */
export function preparerDAvance(textes: Texte[], lot = 20): () => void {
	let i = 0;
	let minuterie: ReturnType<typeof setTimeout>;
	const suite = () => {
		for (const f of preparer(textes.slice(i, (i += lot)))) void f.texte;
		if (i < textes.length) minuterie = setTimeout(suite);
	};
	minuterie = setTimeout(suite);
	return () => clearTimeout(minuterie);
}

export interface Resultat {
	t: Texte;
	lieu: Lieu;
}

/**
 * Prières où se trouvent tous les mots, les plus proches d'abord : la suite exacte dans le titre, les mots dans le titre,
 * les mots entre le titre et l'ouvrage, enfin le texte. À égalité, l'ordre de la bibliothèque.
 */
export function chercher(fiches: Fiche[], recherche: string): Resultat[] {
	const mots = motsDe(recherche).map((m) => ' ' + m);
	if (!mots.length) return [];
	const suite = ' ' + normaliser(recherche);
	const rangs: Resultat[][] = [[], [], [], [], []];
	for (const f of fiches) {
		const dans = (...champs: string[]) => mots.every((m) => champs.some((c) => c.includes(m)));
		if (f.titre.includes(suite)) rangs[f.titre.startsWith(suite) ? 0 : 1].push({ t: f.t, lieu: 'titre' });
		else if (dans(f.titre)) rangs[2].push({ t: f.t, lieu: 'titre' });
		else if (dans(f.titre, f.ouvrage)) rangs[3].push({ t: f.t, lieu: 'ouvrage' });
		else if (dans(f.titre, f.ouvrage, f.texte)) rangs[4].push({ t: f.t, lieu: 'texte' });
	}
	return rangs.flat();
}

export interface Morceau {
	s: string;
	trouve: boolean;
}

/**
 * Passage du texte (usage, prière ou latin) autour du premier mot trouvé, recopié tel quel, les mots trouvés marqués ;
 * null si aucun n'y est.
 */
export function extrait(t: Pick<Texte, 'usage' | 'corps' | 'latin'>, recherche: string, autour = 70): Morceau[] | null {
	const mots = motsDe(recherche);
	if (!mots.length) return null;
	let meilleur: { champ: string; places: [number, number][] } | null = null;
	let vus = 0;
	for (const brut of [t.corps, t.latin, t.usage]) {
		const champ = nu(brut ?? '')
			.replace(/\s+/g, ' ')
			.trim();
		const places = trouver(champ, mots);
		const n = new Set(places.map((p) => p[2])).size;
		if (n > vus) {
			vus = n;
			meilleur = { champ, places: places.map(([a, b]) => [a, b]) };
		}
	}
	if (!meilleur) return null;
	const { champ, places } = meilleur;
	let debut = Math.max(0, places[0][0] - autour);
	let fin = Math.min(champ.length, places[0][1] + autour);
	// ne pas couper un mot
	while (debut > 0 && champ[debut - 1] !== ' ') debut--;
	while (fin < champ.length && champ[fin] !== ' ') fin++;
	const out: Morceau[] = [];
	const poser = (s: string, trouve: boolean) => s && out.push({ s, trouve });
	let ici = debut;
	if (debut > 0) poser('… ', false);
	for (const [a, b] of places) {
		if (b > fin) break;
		poser(champ.slice(ici, a), false);
		poser(champ.slice(a, b), true);
		ici = b;
	}
	poser(champ.slice(ici, fin), false);
	if (fin < champ.length) poser(' …', false);
	return out;
}

/** Mots du texte qui commencent par un des mots cherchés : début, fin, rang du mot cherché. */
function trouver(champ: string, mots: string[]): [number, number, number][] {
	const out: [number, number, number][] = [];
	for (const m of champ.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
		const mot = normaliser(m[0]);
		const i = mots.findIndex((x) => mot.startsWith(x));
		if (i >= 0) out.push([m.index, m.index + m[0].length, i]);
	}
	return out;
}
