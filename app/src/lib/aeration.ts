/**
 * Aérer une page qui réunit plusieurs prières : où respirer, et quelle œuvre y mettre. Tout se déduit de la page déjà composée
 * (parties, prières distinctes, longueurs) et des sujets que chaque prière a déjà (illustrations.ts) : aucune donnée à tenir à
 * côté du programme. Fonctions pures : même date, même page, mêmes œuvres. Rien n'est changé au texte.
 */
import { oeuvreDePriere, sujetsDeLaPriere, type DonneesIllustrations, type JourIllustre, type Oeuvre } from './illustrations.ts';
import type { SectionResolue } from './programme/types.ts';

export interface Souffle {
	/** « grande » : une partie de la page, ou une longue prière quand la page n'a pas de parties. */
	force: 'grande' | 'petite';
	/** Rang de la première prière qui suit. */
	texte?: number;
	/** Titre de la partie qui s'ouvre ici. */
	partie?: string;
}

/** Entre deux respirations, assez de texte (moitié moins devant une longue prière) ; et une petite invocation n'en ouvre pas. */
const DEPUIS = 700;
const ASSEZ = 250;
const LONGUE = 600;

/**
 * Les respirations de la page, par rang de section. Jamais avant la première prière, ni entre deux morceaux d'un même texte,
 * ni à une prière redite (fins de dizaine).
 */
export function souffles(sections: SectionResolue[], longueur: (k: number) => number): Map<number, Souffle> {
	const out = new Map<number, Souffle>();
	const lisible = (s: SectionResolue) => s.genre === 'texte' && !s.depliable;
	const fois = new Map<string, Set<number>>();
	sections.forEach((s, k) => {
		// deux morceaux qui se suivent n'en font qu'un
		if (lisible(s) && !(sections[k - 1]?.texte === s.texte)) fois.set(s.texte!, (fois.get(s.texte!) ?? new Set()).add(k));
	});
	const avecParties = sections.some((s) => s.genre === 'partie');
	const vus = new Set<string>();
	let commencee = false;
	let depuis = 0;
	let partie: number | null = null;
	let titre: number | null = null;
	sections.forEach((s, k) => {
		if (s.genre === 'partie') {
			partie = k;
			titre = null;
			return;
		}
		if (s.genre === 'editorial') {
			titre ??= k;
			return;
		}
		if (s.genre === 'notice' || s.depliable) return;
		const n = lisible(s) ? longueur(k) : DEPUIS;
		if (partie !== null) {
			if (commencee) {
				const fin = sections.findIndex((x, i) => i > partie! && x.genre === 'partie');
				const t = sections.findIndex((x, i) => i >= k && (fin < 0 || i < fin) && lisible(x));
				out.set(partie, { force: 'grande', partie: sections[partie].contenu, texte: t < 0 ? undefined : t });
				depuis = 0;
			}
		} else if (lisible(s) && commencee && !vus.has(s.texte!) && depuis >= (n >= LONGUE ? DEPUIS / 2 : DEPUIS) && n >= ASSEZ) {
			const redite = fois.get(s.texte!)!.size > 1 && s.origine !== sections.find(lisible)?.origine;
			if (!redite) {
				out.set(titre ?? k, { force: !avecParties && n >= LONGUE ? 'grande' : 'petite', texte: k });
				depuis = 0;
			}
		}
		if (s.texte) vus.add(s.texte);
		commencee = true;
		depuis += n;
		partie = titre = null;
	});
	return out;
}

/** Trois œuvres au plus, réparties sur la page. */
const AU_PLUS = 3;

/**
 * L'œuvre de chaque respiration : le sujet que dit le titre de la partie, sinon celui de la prière qui suit. Jamais deux fois la
 * même sur la page, ni celle de la tête. Un sujet qui n'est pas sûr (deviné d'après
 * l'ouvrage ou le jour) n'en a pas. `rares` : seulement aux grandes frontières, trois au plus.
 */
export function oeuvresDesSouffles(
	d: DonneesIllustrations,
	sections: SectionResolue[],
	ou: Map<number, Souffle>,
	titreDe: (s: SectionResolue) => string,
	objetsDe: (id: string) => string[],
	j: JourIllustre,
	tete: Oeuvre | null,
	rares: boolean
): Map<number, Oeuvre> {
	const candidats = [...ou].map(([k, x]) => {
		const s = x.texte === undefined ? undefined : sections[x.texte];
		const parPartie = x.partie ? sujetsDeLaPriere(d, { id: '', titre: x.partie }, []) : null;
		const parTexte = s ? sujetsDeLaPriere(d, { id: s.texte!, titre: titreDe(s) }, objetsDe(s.texte!)) : null;
		const accord = parPartie && parPartie.par !== 'jour' ? parPartie : parTexte;
		return {
			k,
			force: x.force,
			cle: s?.texte ?? x.partie ?? '',
			sujets: accord?.sujets ?? [],
			sur: !!accord && !['jour', 'livre'].includes(accord.par)
		};
	});
	// un sujet qui n'est pas sûr n'a pas d'œuvre : l'ornement en tient lieu
	let retenus = candidats.filter((c) => c.sur);
	if (rares) {
		retenus = retenus.filter((c) => c.force === 'grande');
		const n = retenus.length;
		if (n > AU_PLUS) retenus = Array.from({ length: AU_PLUS }, (_, i) => retenus[Math.round((i * (n - 1)) / (AU_PLUS - 1))]);
	}
	const prises = new Set<Oeuvre | null>([tete]);
	const out = new Map<number, Oeuvre>();
	for (const c of retenus) {
		const o = oeuvreDePriere({ ...d, oeuvres: d.oeuvres.filter((x) => !prises.has(x)) }, c.sujets, c.cle, j);
		if (!o) continue;
		prises.add(o);
		out.set(c.k, o);
	}
	return out;
}

/** Le premier paragraphe qui se prie (non une rubrique, ni un verset) reçoit l'initiale ; le texte reste le même. */
export function avecInitiale(html: string): string {
	const re = /<p( lang="la")?>([\s\S]*?)<\/p>/g;
	for (let m = re.exec(html); m; m = re.exec(html)) {
		if (/^<(em|span class="rub")>[\s\S]*<\/(em|span)>[\s.:]*$/.test(m[2]) || !/^\p{L}/u.test(m[2])) continue;
		// un vers, une invocation : trop court pour porter une grande initiale
		if (m[2].includes('<br') || m[2].length < 45) return html;
		return `${html.slice(0, m.index)}<p class="incipit"${m[1] ?? ''}>${html.slice(m.index + m[0].indexOf('>') + 1)}`;
	}
	return html;
}
