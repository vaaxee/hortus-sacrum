/** Où en est la lecture sur la page affichée : la ligne sous les yeux, en haut de l'écran. Mesures seules, aucun texte touché. */
import type { Place } from './reprise.ts';

/** Hauteur de la ligne lue, sous la barre d'état et la rangée du haut. */
const HAUT = 120;

const visible = (e: Element) => e.getClientRects().length > 0;

/** Section, paragraphe et part lue à la hauteur de lecture ; null en tête de page. */
export function placeLue(main: HTMLElement): Pick<Place, 'section' | 'bloc' | 'part' | 'nom'> | null {
	if (window.scrollY < window.innerHeight / 2) return null;
	const passe = (e: Element) => e.getBoundingClientRect().top <= HAUT;
	const section = [...main.querySelectorAll<HTMLElement>('[data-section]')].filter((e) => visible(e) && passe(e)).at(-1);
	if (!section) return null;
	const blocs = [...section.querySelectorAll('.lecture > *')];
	const ouverts = blocs.filter((e) => visible(e) && passe(e));
	const cible = ouverts.at(-1) ?? section;
	const r = cible.getBoundingClientRect();
	const titres = [...main.querySelectorAll('h2, h3, h4')].filter(
		(h) => visible(h) && (h === cible || !!(h.compareDocumentPosition(cible) & Node.DOCUMENT_POSITION_FOLLOWING))
	);
	return {
		section: section.dataset.section!,
		bloc: cible === section ? -1 : blocs.indexOf(cible),
		part: r.height ? Math.min(1, Math.max(0, (HAUT - r.top) / r.height)) : 0,
		nom: titres.at(-1)?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
	};
}

/** Remet la place sous les yeux, en rouvrant les parties repliées qui la contiennent ; faux si la page ne l'a pas. */
export function allerA(main: HTMLElement, p: Pick<Place, 'section' | 'bloc' | 'part'>): boolean {
	const section = [...main.querySelectorAll<HTMLElement>('[data-section]')].find((e) => e.dataset.section === p.section);
	if (!section) return false;
	const cible = (p.bloc >= 0 && section.querySelectorAll('.lecture > *')[p.bloc]) || section;
	for (let d = cible.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
	const r = cible.getBoundingClientRect();
	window.scrollTo(0, window.scrollY + r.top + p.part * r.height - HAUT);
	return true;
}

/** Le caractère affiché en ce point de l'écran, dans un texte de prière. */
function caractere(x: number, y: number): Range | null {
	const d = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
	let r: Range | null = null;
	const c = d.caretPositionFromPoint?.(x, y);
	if (c) {
		r = document.createRange();
		r.setStart(c.offsetNode, c.offset);
	} else r = d.caretRangeFromPoint?.(x, y) ?? null;
	if (!r || r.startContainer.nodeType !== Node.TEXT_NODE || !r.startContainer.parentElement?.closest('.lecture')) return null;
	// un caractère entier : une position seule n'a pas toujours de rectangle
	const n = (r.startContainer as Text).length;
	const i = Math.min(r.startOffset, n - 1);
	if (i < 0) return null;
	r.setStart(r.startContainer, i);
	r.setEnd(r.startContainer, i + 1);
	return r;
}

/**
 * Fait un changement de mise en page en gardant à sa hauteur la ligne lue. En tête de page, rien ne bouge. `jouer` peut
 * envelopper le changement d'une transition de vue : le repère est pris avant, car pendant la capture aucun point ne se lit.
 */
export async function garderLaLigne(
	changer: () => void | Promise<void>,
	jouer: (faire: () => Promise<void>) => unknown = (faire) => faire()
): Promise<void> {
	let repere: Range | null = null;
	const col = document.querySelector('.livre > .page-droite')?.getBoundingClientRect() ?? { left: 0, width: window.innerWidth };
	if (window.scrollY > 0)
		for (let y = HAUT; !repere && y < window.innerHeight * 0.8; y += 16) {
			for (const part of [0.5, 0.25, 0.1]) if ((repere = caractere(col.left + col.width * part, y))) break;
		}
	const avant = repere?.getBoundingClientRect().top;
	await jouer(async () => {
		await changer();
		if (repere && avant !== undefined) window.scrollBy(0, repere.getBoundingClientRect().top - avant);
	});
}
