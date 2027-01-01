/**
 * Unicité de la récollection du mois : chaque exercice, essayé chaque jour de l'année, ne redit aucun texte du jour, ni en
 * entier ni contenu dans un autre. « seul » contient tout ce que disent les deux jours. Essais en quatre parts
 * (unicite-recollection-*.test.ts), pour qu'ils tournent ensemble.
 */
import { expect, it } from 'vitest';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './donnees-de-test.ts';
import { journee } from './journee.ts';
import { extraire, fragments, normaliser, partIncluse } from './texte.ts';
import type { SectionResolue } from './types.ts';

const FORMULES = PROGRAMME.formules.map(normaliser);
const cache = new Map<string, Set<string>>();
function frag(s: SectionResolue): Set<string> {
	const cle = `${s.texte}|${JSON.stringify(s.extrait ?? null)}|${s.rang ?? ''}`;
	let f = cache.get(cle);
	if (!f) cache.set(cle, (f = fragments(extraire(corps(s.texte!) ?? '', s.extrait, s.rang) ?? '', FORMULES)));
	return f;
}

/** Ce que l'exercice redit, et sur combien de jours il a été proposé. */
export function redites(exercice: string, temps = 'seul'): { redites: string[]; jours: number; comparaisons: number } {
	const vues = new Set<string>();
	let [jours, comparaisons] = [0, 0];
	for (const jour of CALENDRIER) {
		// le chapelet selon le temps, facultatif, peut tomber le même jour : il ne fait qu'ajouter des textes
		const reponses = { 'chapelet-selon-le-temps': 'oui', recollection: temps, 'recollection-exercice': exercice };
		const j = journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses });
		const textes = (ls: { sections: SectionResolue[] }[]) => ls.flatMap((l) => l.sections.filter((s) => s.texte && s.genre === 'texte'));
		const ici = j.proposees.filter((l) => l.dans === 'aujourdhui');
		jours += ici.length;
		const miens = textes(ici);
		const autres = textes([...j.lignes, ...j.lectures, ...j.proposees.filter((l) => l.dans !== 'aujourdhui')]);
		for (const c of j.conflits) vues.add(`conflit ${c.texte} : ${c.garde} et ${c.retire}`);
		for (const a of miens)
			for (const b of autres) {
				comparaisons++;
				if (a.texte === b.texte) vues.add(`${jour.date} ${a.texte} : deux fois`);
				const [x, y] = [frag(a), frag(b)];
				if (x.size > 1 && partIncluse(x, y) >= 1 / 3) vues.add(`${a.texte} ⊂ ${b.texte} (${b.origine})`);
				if (y.size > 1 && partIncluse(y, x) >= 1 / 3) vues.add(`${b.texte} (${b.origine}) ⊂ ${a.texte}`);
			}
	}
	return { redites: [...vues], jours, comparaisons };
}

export const eprouver = (cas: [exercice: string, temps?: string][]) =>
	it.each(cas)(
		'%s : rien de redit, quel que soit le jour',
		(exercice, temps) => {
			const r = redites(exercice, temps);
			expect(r.redites).toEqual([]);
			expect(r.jours).toBe(CALENDRIER.length);
			expect(r.comparaisons).toBeGreaterThan(CALENDRIER.length * 10);
		},
		120_000
	);
