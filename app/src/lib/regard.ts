/**
 * Le latin et le français d'une prière, paragraphe contre paragraphe (page d'une prière, livre ouvert). L'appariement est
 * fait à l'affichage : aucun texte n'est touché. Les deux langues ne se mettent en regard que si tout le latin trouve sa
 * place, dans l'ordre ; sinon la page donne le latin entier, puis le français.
 *
 * Ce que le livre n'imprime qu'en français (titres, rubriques, notes en italique) reste seul à sa place. Du français peut
 * rester seul au début ou à la fin (oraison sans latin). Un paragraphe latin peut répondre à toute une suite de paragraphes
 * français, jusqu'au titre ou au verset qui la suit (litanies d'un seul bloc, invocation et Gloria).
 */
export type Genre = 'rubrique' | 'verset' | 'titre' | 'traduction' | 'texte';
export type Bloc = { genre: Genre; fr: string; la?: string };

export const paragraphes = (t: string): string[] =>
	t
		.replace(/\r\n?/g, '\n')
		.split(/\n{2,}/)
		.filter((p) => p.trim());

export const genreDe = (p: string): Genre =>
	p.startsWith('[r]') && p.endsWith('[/r]')
		? 'rubrique'
		: /^(℣\.|℟\.)/.test(p)
			? 'verset'
			: /^#{2,4} /.test(p)
				? 'titre'
				: p.startsWith('[')
					? 'traduction'
					: 'texte';

const enItalique = (p: string) => /^\*[^*]+\*$/.test(p);
const dit = (g: Genre | undefined) => g === 'texte' || g === 'verset';
/** Paragraphe que le livre peut n'avoir qu'en français. */
const seulEnFrancais = (p: string) => !dit(genreDe(p)) || enItalique(p);

/** Le latin est un peu plus court que sa traduction ; l'écart à ce rapport dit si deux paragraphes se répondent. */
const RAPPORT = 0.82;
export const ecart = (la: string, fr: string) => Math.abs(Math.log((la.length + 25) / (fr.length + 25) / RAPPORT));
/** Du simple au double, et au-delà pour les paragraphes courts, que les 25 signes ajoutés adoucissent. */
export const PLAUSIBLE = Math.log(2);
const SEUL = 0.3;

/** Les paragraphes français, chacun avec le latin qui lui répond ; null si l'appariement n'est pas sûr. */
export function apparier(corps: string, latin: string): Bloc[] | null {
	const fr = paragraphes(corps),
		la = paragraphes(latin);
	const n = fr.length,
		m = la.length;
	if (!m) return null;
	const gFr = fr.map(genreDe),
		gLa = la.map(genreDe);
	const borne = (i: number) => i < 0 || i >= n || gFr[i] !== 'texte' || enItalique(fr[i]);
	type Pas = { cout: number; prendre: number };
	// au plus court, de la fin vers le début : cout[i][j] = apparier fr[i…] et la[j…]
	const pas: Pas[][] = Array.from({ length: n + 1 }, () => Array.from({ length: m + 1 }, () => ({ cout: Infinity, prendre: 0 })));
	for (let i = n; i >= 0; i--)
		for (let j = m; j >= 0; j--) {
			let mieux: Pas = { cout: i === n && j === m ? 0 : Infinity, prendre: 0 };
			const essayer = (cout: number, prendre: number) => {
				if (cout < mieux.cout) mieux = { cout, prendre };
			};
			if (i < n) {
				if (seulEnFrancais(fr[i]) || j === 0 || j === m) essayer(SEUL + pas[i + 1][j].cout, 0);
				const memes = gFr[i] === gLa[j];
				// le livre oublie parfois le ℟. d'un côté : « Deo gratias. » répond à « ℟. Rendons grâces à Dieu. »
				const presque = dit(gFr[i]) && dit(gLa[j]);
				if (j < m && (memes || presque)) {
					// un latin déjà cité dans le français y est à sa place ; un titre se traduit librement
					const e = fr[i].includes(la[j]) ? 0 : ecart(la[j], fr[i]);
					const permis = !enItalique(fr[i]) || enItalique(la[j]);
					if (permis && (e <= PLAUSIBLE || gLa[j] === 'titre')) essayer(e + (memes ? 0 : 1) + pas[i + 1][j + 1].cout, 1);
				}
				if (j < m && gLa[j] === 'texte' && !borne(i)) {
					let k = i;
					while (!borne(k)) k++;
					const e = ecart(la[j], fr.slice(i, k).join('\n\n'));
					if (k - i > 1 && e <= PLAUSIBLE) essayer(e + SEUL + pas[k][j + 1].cout, k - i);
				}
			}
			pas[i][j] = mieux;
		}
	if (!Number.isFinite(pas[0][0].cout)) return null;
	const out: Bloc[] = [];
	for (let i = 0, j = 0; i < n;) {
		const k = pas[i][j].prendre;
		if (!k) out.push({ genre: gFr[i], fr: fr[i++] });
		else {
			out.push({ genre: gFr[i], fr: fr.slice(i, i + k).join('\n\n'), la: la[j++] });
			i += k;
		}
	}
	return out;
}
