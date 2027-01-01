/**
 * Balisage léger des textes :
 *   *italique*          → italique
 *   [r]texte[/r]        → rouge (rubrique)
 *   ℣. … / ℟. …         → verset et répons (le signe est en rouge)
 *   ## Titre            → intertitre
 *   ### Titre           → sous-titre (le jour d'une neuvaine…)
 *   #### Titre          → titre d'une partie de prière (« Versets. », « Première prière. »)
 *   ligne vide          → nouveau paragraphe ; retour simple → retour à la ligne
 * Renvois déclarés (programme.json › renvois) : une expression exacte du texte (« psaume *De profundis* ») devient un
 * lien vers la prière nommée, au rendu seulement : le texte sourcé n'est pas touché.
 */

/** Renvoi déclaré : chaque expression, trouvée telle quelle dans un texte, mène à la prière `texte` de la bibliothèque. */
export interface Renvoi {
	expressions: string[];
	texte: string;
}

// marques internes, absentes des textes : début du lien (suivi de l'indice du renvoi), fin de l'identifiant, fin du lien
const DEBUT = '\u0001';
const MILIEU = '\u0002';
const FIN = '\u0003';

/** Pose les marques des renvois dans le texte brut, avant l'échappement ; la plus longue expression d'abord. */
function marquer(s: string, renvois: Renvoi[]): string {
	const liste = renvois
		.flatMap((r, i) => r.expressions.map((e) => ({ e, i })))
		.filter((x) => x.e)
		.sort((a, b) => b.e.length - a.e.length);
	if (!liste.length) return s;
	const re = new RegExp(liste.map((x) => x.e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
	return s.replace(re, (m) => `${DEBUT}${liste.find((x) => x.e === m)!.i}${MILIEU}${m}${FIN}`);
}

/** Remplace les marques par les liens, une fois le texte échappé et mis en forme. */
function lier(h: string, renvois: Renvoi[]): string {
	return h.replace(new RegExp(`${DEBUT}(\\d+)${MILIEU}([^${FIN}]*)${FIN}`, 'g'), (_m, i: string, t: string) => {
		const id = renvois[Number(i)].texte;
		return `<a class="renvoi" href="/prieres/${encodeURIComponent(id)}">${t}</a>`;
	});
}

function echapper(s: string): string {
	return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Rend insécable l'espace déjà imprimé avant ; : ! ? » et après «, pour qu'aucun signe ne tombe seul au bord d'une ligne.
 * Au rendu seulement : le texte livré garde ses espaces, et aucun n'est ajouté.
 */
export const lierSignes = (s: string): string => s.replace(/ (?=[;:!?»])|(?<=«) /g, '\u00a0');

function enLigne(s: string): string {
	let h = lierSignes(echapper(s));
	h = h.replace(/\[r\]([\s\S]*?)\[\/r\]/g, '<span class="rub">$1</span>');
	h = h.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
	h = h.replace(/^(℣\.|℟\.)/gm, '<span class="vr">$1</span>');
	return h.replace(/\n/g, '<br>');
}

/**
 * Rend le balisage en HTML sûr (tout le reste est échappé). `renvois` : liens déclarés vers d'autres prières ; ne pas y
 * mettre le texte rendu lui-même.
 */
export function rendre(corps: string, renvois: Renvoi[] = []): string {
	const h = marquer(corps, renvois)
		.replace(/\r\n?/g, '\n')
		.split(/\n{2,}/)
		.map((p) => p.trim())
		.filter(Boolean)
		.map((p) => {
			if (p.startsWith('#### ')) return `<h5>${enLigne(p.slice(5))}</h5>`;
			if (p.startsWith('### ')) return `<h4>${enLigne(p.slice(4))}</h4>`;
			if (p.startsWith('## ')) return `<h3>${enLigne(p.slice(3))}</h3>`;
			const cls = /^(℣\.|℟\.)/.test(p) ? ' class="verset"' : '';
			return `<p${cls}>${enLigne(p)}</p>`;
		})
		.join('\n');
	return renvois.length ? lier(h, renvois) : h;
}

// mots courants du latin d'Église que le français n'a pas, et mots-outils français absents du latin
const MOTS_LATINS =
	/(?<![\p{L}])(?:nobis|vobis|noster|nostr(?:i|orum|um|am|æ|o|is|as|os)|tu(?:um|am|i|o|æ|is|os)|me(?:um|am|i|o|æ|is)|D[oó]min(?:us|e|i|o|um)|De(?:us|i|um|o)|sanct(?:us|um|i|o|am|æ|is)|Sp[ií]ritu[is]?|qu[ií]a|quod|sicut|cum|ejus|qu[æǽ]sumus|s[æǽ]cula|c[œæ]l(?:is|um|o)|cr[eé]do|[oó]mni(?:a|um|bus)|mundi|omnipotens|p[eé]r|atque|sunt|grátia|gratia|Mar[ií]æ?)(?![\p{L}])/giu;
const MOTS_FRANCAIS =
	/(?<![\p{L}])(?:le|la|les|des|du|vous|nous|je|une|un|pour|dans|votre|vos|mon|ma|mes|par|sur|pas|au|aux|il|faut|dire|chaque)(?![\p{L}])/iu;

/** Un paragraphe tout latin : au moins trois mots propres au latin, et aucun mot-outil français. */
export const estLatin = (texte: string): boolean => (texte.match(MOTS_LATINS)?.length ?? 0) >= 3 && !MOTS_FRANCAIS.test(texte);

// ce qui trahit le français : mots-outils (« nos », « vos » et « plus » sont aussi latins), élisions, accents et finales
const FRANCAIS =
	/(?<![\p{L}])(?:le|la|les|des|du|vous|nous|je|une|un|pour|dans|votre|notre|mon|ma|mes|son|sa|ses|ce|cette|leur|elle|ils?|on|par|sur|pas|aux?|faut|dire|chaque|mais|dont|avec|sans|comme|tous|toute?s?|lui|que|saint|sainte|Dieu|Seigneur|Jésus|ou|où|même|[ldjqnmcst]['’]\p{L}+|\p{L}+(?:ez|eux|tions?|ments?|aient|eurs?|oirs?))(?![\p{L}])|[èêçàôû]|é(?:e|s|es)?(?![\p{L}])/iu;
const FINALE_LATINE = /(?:[uaei]m|us|is|it|[aeu]nt|[nt]ur|æ|ae|ibus|que|os|as|es|or|at|et|ti|ni|i|o|a|e|ex|ad|ab|in|non|cum)$/iu;
// un æ, ou l'accent tonique des livres d'office (« Vitis florígera »), ne trompe pas non plus
const FINALE_SURE = /(?:um|am|em|unt|ntur|tur|æ|ae|ibus|orum|arum|isti|avit|ivit|erit)$|[æáíóú]/iu;

/**
 * Un paragraphe tout latin, court ou long (épigraphe, verset, note) : aucune marque du français, et des finales latines. Les
 * renvois entre parenthèses (« Genèse, II, 26 ») ne comptent pas.
 */
export function latinSeul(texte: string): boolean {
	if (estLatin(texte)) return true;
	const t = texte.replace(/\([^)]*\)/g, ' ');
	const mots = t.match(/\p{L}{2,}/gu) ?? [];
	if (mots.length < 3 || FRANCAIS.test(t)) return false;
	return mots.some((m) => FINALE_SURE.test(m)) && mots.filter((m) => FINALE_LATINE.test(m)).length / mots.length >= 0.6;
}

/** Marque `lang="la"` les paragraphes latins d'une prière française, au rendu seulement (voix de synthèse, coupures). */
export const langueDuLatin = (html: string): string =>
	html.replace(/<p( class="verset")?>([\s\S]*?)<\/p>/g, (tout, cls: string | undefined, dedans: string) =>
		estLatin(dedans.replace(/<[^>]+>/g, ' ')) ? `<p${cls ?? ''} lang="la">${dedans}</p>` : tout
	);

/** Marque les notes de bas de page du livre (« 1. … », sous le titre « Notes »), composées plus petit. Le texte ne change pas. */
const notesDuLivre = (html: string): string => {
	const i = html.lastIndexOf('<h4>Notes</h4>');
	return i < 0 ? html : html.slice(0, i) + html.slice(i).replace(/<p(?=[^>]*>\d+\. )/g, '<p class="note"');
};

/** Un texte de lecture suivie (méditation, leçon, Guéranger) : rendu, ses paragraphes latins marqués pour être coupés en latin,
 * ses notes de bas de page mises à part. */
export const rendreLecture = (corps: string): string => notesDuLivre(langueDuLatin(rendre(corps)));

/** Texte nu, pour la recherche. */
export function nu(corps: string): string {
	return corps.replace(/\[\/?r\]|\*|^#{2,4} /gm, '');
}

export function sansAccents(s: string): string {
	return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export interface Nettoyage {
	texte: string;
	/** Ce que le nettoyage a changé, pour l'aperçu. */
	rapport: string[];
}

/**
 * Nettoie un texte collé (page web, PDF, OCR) sans en changer les mots :
 * mots coupés en fin de ligne, sauts de ligne parasites, espaces doubles, ℣ et ℟.
 */
export function nettoyer(brut: string): Nettoyage {
	const rapport: string[] = [];
	let t = brut.replace(/\r\n?/g, '\n').replace(/­/g, '');

	const compter = (re: RegExp, s: string) => (s.match(re) ?? []).length;

	// ℣ et ℟ écrits V. / R. / V/ / R/ en début de ligne
	// Un « V. » n'est pris pour un verset que s'il est suivi d'un « R. » (sinon : chiffre romain V).
	const reV = /^[ \t]*(?:V\/|℣\.?|[Vv]\.)[ \t]*(?=\S)/;
	const reR = /^[ \t]*(?:R\/|℟\.?|[Rr]\.|R[xX]\.)[ \t]*(?=\S)/;
	const lignes0 = t.split('\n');
	let vr = 0;
	for (let i = 0; i < lignes0.length; i++) {
		if (!reV.test(lignes0[i])) continue;
		let j = i + 1;
		while (j < lignes0.length && j <= i + 4 && !reR.test(lignes0[j]) && !reV.test(lignes0[j])) j++;
		if (j < lignes0.length && reR.test(lignes0[j])) {
			lignes0[i] = lignes0[i].replace(reV, '℣. ');
			lignes0[j] = lignes0[j].replace(reR, '℟. ');
			vr += 2;
		}
	}
	t = lignes0.join('\n');
	if (vr) rapport.push(`${vr} verset(s) et répons reconnus (℣, ℟)`);

	// mots coupés en fin de ligne : « misé-\nricorde » → « miséricorde »
	const coupes = compter(/(\p{Ll})-\n[ \t]*(\p{Ll})/gu, t);
	t = t.replace(/(\p{Ll})-\n[ \t]*(\p{Ll})/gu, '$1$2');
	if (coupes) rapport.push(`${coupes} mot(s) coupé(s) en fin de ligne recollé(s)`);

	// paragraphes : une ligne vide sépare ; les retours simples à l'intérieur sont des coupures de mise en page
	const blocs = t.split(/\n[ \t]*\n+/);
	let joints = 0;
	const propres = blocs.map((b) => {
		const lignes = b
			.split('\n')
			.map((l) => l.trim())
			.filter(Boolean);
		if (!lignes.length) return '';
		// vers, litanies, versets : lignes courtes ou commençant par ℣/℟ → on garde les retours
		const moy = lignes.reduce((n, l) => n + l.length, 0) / lignes.length;
		const liturgique = lignes.some((l) => /^(℣\.|℟\.)/.test(l));
		if (liturgique) {
			// on recolle seulement les lignes de suite (qui ne commencent pas par ℣/℟)
			const out: string[] = [];
			for (const l of lignes) {
				if (/^(℣\.|℟\.)/.test(l) || !out.length) out.push(l);
				else {
					out[out.length - 1] += ' ' + l;
					joints++;
				}
			}
			return out.join('\n');
		}
		if (moy < 45) return lignes.join('\n');
		// une première ligne courte, sans ponctuation de suite, devant un paragraphe : c'est un titre
		const max = Math.max(...lignes.map((l) => l.length));
		if (lignes.length > 2 && lignes[0].length < 0.6 * max && !/[,;:]$/.test(lignes[0]) && /^\p{Lu}/u.test(lignes[1])) {
			joints += lignes.length - 2;
			return lignes[0] + '\n\n' + lignes.slice(1).join(' ');
		}
		joints += lignes.length - 1;
		return lignes.join(' ');
	});
	if (joints) rapport.push(`${joints} saut(s) de ligne parasite(s) retiré(s)`);
	t = propres.filter(Boolean).join('\n\n');

	const doubles = compter(/[ \t]{2,}/g, t);
	t = t.replace(/[ \t]{2,}/g, ' ');
	if (doubles) rapport.push(`${doubles} espace(s) double(s) réduit(s)`);

	// typographie française minimale, sans toucher aux mots
	t = t
		.replace(/ ([;:!?»])/g, ' $1')
		.replace(/« /g, '« ')
		.replace(/'/g, '’');

	return { texte: t.trim(), rapport };
}
