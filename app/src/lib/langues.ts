/**
 * Français et latin d'un même texte : une seule langue à l'écran, l'autre sous un bouton, le même partout (« Latin » ou
 * « Français »). Au rendu seulement : aucun texte n'est touché. Le choix se garde sur l'appareil, prière par prière.
 *
 * Décisions de l'utilisateur, 31 déc. 2026 : le français d'abord partout, sauf les pièces de la liturgie (LATIN_DABORD) et
 * les prières dont l'indulgence demande le latin (can. 934 § 2, indulgences.ts) ; un latin sans français reste visible.
 */
import { get, writable } from 'svelte/store';
import { latinEnPremier, type Fiche } from './indulgences.ts';
import { langueDuLatin, latinSeul, rendre, rendreLecture, type Renvoi } from './markup.ts';
import { selonLeSiege } from './siege-vacant.ts';
import { apparier, ecart, paragraphes, PLAUSIBLE } from './regard.ts';

export type Langue = 'fr' | 'la';

/** Hymnes, proses, antiennes, répons, psaumes, cantiques et petits offices : le latin d'abord, le français sous le bouton. */
export const LATIN_DABORD: ReadonlySet<string> = new Set([
	'beringer:salve-regina',
	'beringer:regina-caeli',
	'beringer:sub-tuum',
	'paroissien:de-profundis',
	'weber:o-quot-undis',
	'weber:languentibus',
	'weber:inviolata',
	'neuvaines-1886:o-gloriosa-virginum',
	'thomas1921:office-antiennes-oraisons',
	'thomas1921:pange-lingua',
	'thomas1921:sacris-solemniis',
	'thomas1921:verbum-supernum',
	'thomas1921:lauda-sion',
	'lefebvre1870:hymne-adoro-te',
	'janvier:petit-office-saint-nom-de-dieu',
	'saintnom1899:petit-office-saint-nom-de-jesus',
	'saintnom1899:procession-mensuelle-saint-nom',
	'jardin:les-treize-mardis-de-saint-antoine',
	'jardin:les-quinze-mardis-de-saint-dominique',
	'jardin:magnificat',
	'gueranger:laudate-dominum',
	'jardin:a-saint-gabriel-archange',
	'hortus:saint-gabriel-hors-de-sa-fete',
	'carmes1953:flos-carmeli',
	'liberprecum1857:innocent-hymne',
	'liberprecum1857:pierre-damien-office'
]);

/** Le livre donne ici le latin sans le traduire : ce qui l'entoure est une autre prière. Rien ne se plie. */
export const LATIN_SEUL: ReadonlySet<string> = new Set([
	'beringer:sub-tuum',
	'paroissien:priere-du-matin',
	'tiersordre1867:neuvaine-saint-francois',
	'eudes1905:elevation-sur-le-martyre',
	'eudes1906:malades-et-moribonds',
	'eudes1906:priere-en-famille',
	'olier1856:priere-du-matin-trinite',
	'olier1856:priere-du-soir',
	'lecture:breviaire'
]);
/** Méditations où l'épigraphe latine est traduite en tête du paragraphe qui la suit. */
const EPIGRAPHE_SUIVIE = 'lecture:liguori-visites';
/** Le latin du corps n'y est pas traduit à côté : seules les notes se plient. */
const NOTES_SEULES = 'lecture:hamon';

export const premiereLangue = (id: string, fiche?: Fiche): Langue => (LATIN_DABORD.has(id) || latinEnPremier(fiche) ? 'la' : 'fr');

// ------------------------------------------------------------------ ce qui est déplié, gardé sur l'appareil

const CLE = 'langues-depliees';
const lire = (): string[] => {
	try {
		const v: unknown = JSON.parse(localStorage.getItem('langues-depliees') ?? '[]');
		return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
	} catch {
		return [];
	}
};
/** Prières et lectures dont la seconde langue est dépliée. */
export const depliees = writable<ReadonlySet<string>>(new Set(lire()));

export function basculerLangue(cle: string): boolean {
	const s = new Set(get(depliees));
	const ouvert = !s.delete(cle);
	if (ouvert) s.add(cle);
	depliees.set(s);
	try {
		if (s.size) localStorage.setItem(CLE, JSON.stringify([...s]));
		else localStorage.removeItem(CLE);
	} catch {
		/* stockage indisponible */
	}
	return ouvert;
}

/**
 * Le geste des boutons, un seul pour toute l'app : ceux des composants (BoutonLangue.svelte) et ceux posés dans un texte rendu.
 * Tous les passages d'une même prière se déplient ensemble ; le bouton touché reste sous le doigt.
 */
export function suivreLesBoutons(peindre: () => Promise<void>): () => void {
	const clic = async (e: MouseEvent) => {
		const b = (e.target as Element | null)?.closest?.<HTMLElement>('button[data-langue]');
		if (!b) return;
		const cle = b.dataset.langue!;
		const avant = b.getBoundingClientRect().top;
		const ouvert = basculerLangue(cle);
		for (const x of document.querySelectorAll<HTMLElement>('[data-langue], [data-autre]')) {
			if (x.dataset.langue === cle) x.setAttribute('aria-expanded', String(ouvert));
			if (x.dataset.autre === cle) x.hidden = !ouvert;
		}
		await peindre();
		if (b.isConnected) window.scrollBy(0, b.getBoundingClientRect().top - avant);
	};
	document.addEventListener('click', clic);
	return () => document.removeEventListener('click', clic);
}

// ------------------------------------------------------------------ rendu

const attribut = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const estOuvert = (cle: string) => get(depliees).has(cle);
const bouton = (nom: string, cle: string) =>
	`<button type="button" class="langue" data-langue="${attribut(cle)}" aria-expanded="${estOuvert(cle)}">${nom}</button>`;
const autre = (html: string, cle: string, langue: Langue) =>
	`<div class="autre-langue" data-autre="${attribut(cle)}" lang="${langue}"${estOuvert(cle) ? '' : ' hidden'}>${html}</div>`;

const nu = (bloc: string) =>
	bloc
		.replace(/<br>/g, ' ')
		.replace(/<[^>]+>/g, '')
		.replace(/&amp;/g, '&')
		.trim();
const estParagraphe = (bloc: string | undefined) => !!bloc?.startsWith('<p');
const estNote = (bloc: string | undefined) => estParagraphe(bloc) && /^[¹²³⁰⁴-⁹]+\s/.test(nu(bloc!));
/** Notes que le livre met à la fin de chaque point : « Notes. P. 298 : (1) Jo., 4, 13… ». */
const estRenvoiDuLivre = (bloc: string) => estParagraphe(bloc) && /^Notes\. P\. \d/.test(nu(bloc));
/** Le latin donné entre crochets après la prière : « [O clementissime Jesu…] ». */
const entreCrochets = (bloc: string) => /^\[[\s\S]*\]$/.test(nu(bloc));
/** « En français : », « Avant la communion : » : annonce le texte, ne le traduit pas. */
const annonce = (bloc: string) => /:$/.test(nu(bloc)) && nu(bloc).length < 60;

/** Les blocs français qui répondent au latin [i, j[ : juste après lui, ou juste avant ; null s'il n'y en a pas. */
function reponse(blocs: string[], latins: boolean[], i: number, j: number): [number, number] | null {
	const la = blocs.slice(i, j).map(nu).join('\n\n');
	const francais = (k: number) => estParagraphe(blocs[k]) && !latins[k] && !estNote(blocs[k]);
	const repond = (a: number, b: number) => ecart(la, blocs.slice(a, b).map(nu).join('\n\n')) <= PLAUSIBLE;
	// un titre peut traduire l'épigraphe latine qui le précède
	if (/^<h/.test(blocs[j] ?? '') && repond(j, j + 1)) return [j, j + 1];
	const debut = francais(j) && annonce(blocs[j]) ? j + 1 : j;
	for (let k = debut; francais(k); k++) if (repond(debut, k + 1)) return [debut, k + 1];
	for (let k = i - 1; francais(k); k--) if (repond(k, i)) return [k, i];
	return null;
}

interface Pli {
	fin: number;
	/** Le bouton ; aucun quand celui de la strophe d'avant suffit. */
	nom: 'Latin' | 'Français' | 'Notes' | null;
	cle: string;
	langue: Langue;
}

/** Deux passages pliés que si peu de paragraphes séparent sont de la même pièce. */
const MEME_PIECE = 3;
/** Les notes du livre se déplient à part du latin. */
const cleDesNotes = (cle: string) => `${cle}#notes`;

/** Les passages à plier d'un texte rendu, par rang de bloc. */
function chercherPlis(blocs: string[], cle: string, premiere: Langue): Map<number, Pli> {
	const plis = new Map<number, Pli>();
	if (LATIN_SEUL.has(cle)) return plis;
	const latins = blocs.map((b) => estParagraphe(b) && !estRenvoiDuLivre(b) && latinSeul(nu(b)));
	const titre = blocs.lastIndexOf('<h4>Notes</h4>');
	let fin = blocs.length;
	if (titre >= 0) fin = titre;
	else while (fin > 0 && estNote(blocs[fin - 1])) fin--;
	if (latins.includes(true, fin)) plis.set(fin, { fin: blocs.length, nom: 'Notes', cle: cleDesNotes(cle), langue: 'fr' });
	const texte = blocs.slice(0, fin);
	for (let i = 0; i < fin; i++) {
		if (estRenvoiDuLivre(blocs[i])) plis.set(i, { fin: i + 1, nom: 'Notes', cle: cleDesNotes(cle), langue: 'fr' });
		if (!latins[i] || cle === NOTES_SEULES) continue;
		let j = i;
		while (j < fin && latins[j]) j++;
		const traduit = (entreCrochets(blocs[i]) && i > 0) || (cle === EPIGRAPHE_SUIVIE && estParagraphe(texte[j]));
		const r = reponse(texte, latins, i, j);
		if (premiere === 'fr' && (r || traduit)) plis.set(i, { fin: j, nom: 'Latin', cle, langue: 'la' });
		else if (premiere === 'la' && r) plis.set(r[0], { fin: r[1], nom: 'Français', cle, langue: 'fr' });
		i = j - 1;
	}
	// une hymne traduite strophe à strophe : un seul bouton, à la première
	const suivis = [...plis].sort((x, y) => x[0] - y[0]);
	suivis.forEach(([i, p], n) => {
		const avant = suivis[n - 1]?.[1];
		if (avant?.cle === p.cle && i - avant.fin <= MEME_PIECE) p.nom = null;
	});
	return plis;
}

/**
 * Dans un texte rendu où les deux langues se suivent, plie celle qui vient en second. Un latin que rien ne traduit reste
 * visible. Les notes du livre qui citent du latin se plient ensemble, sous « Notes ».
 */
export function plier(html: string, cle: string, premiere: Langue = 'fr'): string {
	const blocs = html.split('\n');
	const plis = chercherPlis(blocs, cle, premiere);
	if (!plis.size) return html;
	const out: string[] = [];
	for (let i = 0; i < blocs.length; i++) {
		const p = plis.get(i);
		if (!p) out.push(blocs[i]);
		else {
			if (p.nom) out.push(bouton(p.nom, p.cle));
			out.push(autre(blocs.slice(i, p.fin).join('\n'), p.cle, p.langue));
			i = p.fin - 1;
		}
	}
	return out.join('\n');
}

/** Un paragraphe du texte (`k` : son rang), ou plusieurs que l'on plie. */
export type Morceau = { k: number; html: string } | (Omit<Pli, 'fin'> & { dedans: { k: number; html: string }[] });

/** Comme `plier`, pour une page qui met en forme chaque paragraphe à part. */
export function plierMorceaux(rendus: string[], cle: string, premiere: Langue): Morceau[] {
	const lignes = rendus.flatMap((h, k) => h.split('\n').map((html) => ({ k, html })));
	const reunir = (xs: typeof lignes) => {
		const out: typeof lignes = [];
		for (const x of xs) {
			const d = out.at(-1);
			if (d?.k === x.k) out[out.length - 1] = { k: x.k, html: `${d.html}\n${x.html}` };
			else out.push(x);
		}
		return out;
	};
	const plis = chercherPlis(
		lignes.map((l) => l.html),
		cle,
		premiere
	);
	const out: Morceau[] = [];
	let debut = 0;
	for (const [i, p] of [...plis].sort((x, y) => x[0] - y[0])) {
		out.push(...reunir(lignes.slice(debut, i)), { nom: p.nom, cle: p.cle, langue: p.langue, dedans: reunir(lignes.slice(i, p.fin)) });
		debut = p.fin;
	}
	return [...out, ...reunir(lignes.slice(debut))];
}

/** Un texte de lecture suivie, rendu, dont le latin traduit se plie (`cle` : le livre). */
export const lecturePliee = (corps: string, cle: string): string => plier(rendreLecture(corps), `lecture:${cle}`);

/**
 * Une prière qui a son latin à part (champ `latin`), entière ou en extrait, pour une page qui en réunit plusieurs : la première
 * langue telle quelle, l'autre pliée après chaque paragraphe. `null` : l'extrait ne se retrouve pas dans le texte, ou rien à plier.
 */
function deuxLangues(
	texte: { id: string; corps: string; latin?: string },
	extrait: string,
	premiere: Langue,
	renvois: Renvoi[] = []
): string | null {
	const { id, corps, latin } = texte;
	if (!latin?.trim()) return null;
	const fr = (t: string) => langueDuLatin(rendre(t, renvois));
	const la = (t: string) => rendre(t).replace(/<(p|h[345])/g, '<$1 lang="la"');
	const blocs = apparier(corps, latin);
	if (!blocs) {
		if (paragraphes(extrait).length !== paragraphes(corps).length) return null;
		return premiere === 'la' ? la(latin) + autre(fr(corps), id, 'fr') : fr(corps) + autre(rendre(latin), id, 'la');
	}
	// les blocs de l'extrait, à la suite dans le texte entier
	const cherche = paragraphes(extrait).join('\n\n');
	let pris: typeof blocs | null = null;
	for (let i = 0; i < blocs.length && !pris; i++) {
		let suite = '';
		for (let j = i; j < blocs.length && suite.length < cherche.length; j++) {
			suite += (suite && '\n\n') + blocs[j].fr;
			if (suite === cherche) pris = blocs.slice(i, j + 1);
		}
	}
	if (!pris?.some((b) => b.la)) return null;
	return pris
		.map((b) => {
			if (!b.la) return fr(b.fr);
			return premiere === 'la' ? `${la(b.la)}\n${autre(fr(b.fr), id, 'fr')}` : `${fr(b.fr)}\n${autre(rendre(b.la), id, 'la')}`;
		})
		.join('\n');
}

/** Une prière rendue ; `nom` : le bouton que la page pose avant le texte, quand la seconde langue suit chaque paragraphe. */
export interface PriereRendue {
	nom: 'Latin' | 'Français' | null;
	html: string;
}

/** Une prière (entière ou en extrait) dans sa première langue, l'autre pliée, d'où que vienne son latin. */
export function rendrePriere(
	texte: { id: string; corps: string; latin?: string },
	extrait: string,
	fiche?: Fiche,
	renvois: Renvoi[] = []
): PriereRendue {
	texte = { ...texte, corps: selonLeSiege(texte.id, texte.corps) };
	extrait = selonLeSiege(texte.id, extrait);
	const premiere = premiereLangue(texte.id, fiche);
	const deux = deuxLangues(texte, extrait, premiere, renvois);
	if (deux !== null) return { nom: premiere === 'la' ? 'Français' : 'Latin', html: deux };
	return { nom: null, html: plier(langueDuLatin(rendre(extrait, renvois)), texte.id, premiere) };
}

/** La même en une seule chaîne, son bouton en tête. */
export const avecSonBouton = (p: PriereRendue, cle: string): string => (p.nom ? `${bouton(p.nom, cle)}\n${p.html}` : p.html);
