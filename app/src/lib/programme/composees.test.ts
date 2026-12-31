/**
 * Lot 6 : les pages composées à l'affichage par le programme (chapelet, heure sainte avec la Triple Couronne, offrande du matin) sont, mot
 * pour mot, celles que livrait engine/composer/composer.py (références figées dans references/pages-composees.json).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contenuDe } from './bilan.ts';
import { journee } from './journee.ts';
import { extraire } from './texte.ts';
import type { Ligne } from './types.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './donnees-de-test.ts';

const REF = JSON.parse(readFileSync(new URL('./references/pages-composees.json', import.meta.url), 'utf-8')) as {
	pages: Record<string, { titre: string; corps: string }>;
};

/** Le texte de la page, sans les petites pratiques insérées (fin de dizaine) ni celles des autres entrées. */
function page(l: Ligne, de?: (s: Ligne['sections'][number]) => boolean): string {
	return (
		l.sections
			.filter((s) => s.origine === l.id && (!de || de(s)))
			// une partie de la page (titre replié) tient lieu du titre « ## … » de la page livrée
			.map((s) => (s.genre === 'editorial' ? (s.contenu ?? '') : s.genre === 'partie' ? `## ${s.contenu}` : contenuDe(s, corps)))
			.join('\n\n')
	);
}
const blocs = (t: string) => t.split(/\n\s*\n/);
const jourDeSemaine = (k: number) => CALENDRIER.find((j) => new Date(j.date + 'T12:00:00').getDay() === k)!;
const ligneDu = (k: number, id: string) =>
	journee(PROGRAMME, { jour: jourDeSemaine(k), pratiques: PLAN, corps }).lignes.find((l) => l.id === id)!;

describe('pages composées à l’affichage = pages livrées par composer.py', () => {
	const CHAPELET: Record<string, number> = { joyeux: 1, douloureux: 2, glorieux: 3 };
	for (const [nom, k] of Object.entries(CHAPELET))
		it(`chapelet, mystères ${nom}`, () => {
			// décision du 26 déc. : mêmes mots, présentation seule changée. La prière finale va à la ligne, et les litanies du jour suivent, dans leur partie
			const l = ligneDu(k, 'prog:chapelet');
			const fin = l.sections.findIndex((s) => s.contenu === 'Litanies du jour');
			const mots = (t: string) => t.split(/\s+/).join(' ');
			// « ### Les trois Ave… » est devenu le titre d'une partie repliée
			const attendu = REF.pages[`hortus:chapelet-${nom}`].corps.replace('### Les trois Ave', '## Les trois Ave');
			expect(mots(page({ ...l, sections: l.sections.slice(0, fin) }))).toBe(mots(attendu));
			expect(page(l)).toContain('\n\nJe me consacre tout à vous');
			const litanies = l.sections.slice(fin + 1);
			expect(litanies).toHaveLength(1);
			expect(contenuDe(litanies[0], corps)).toBe(corps(litanies[0].texte!));
		});

	it('petite couronne : le texte de Quérard en entier, mot pour mot, puis les litanies de la sainte Vierge', () => {
		const l = ligneDu(1, 'prog:petite-couronne');
		const dits = l.sections.filter((s) => s.texte === 'querard1898:petite-couronne');
		const mots = (t: string) => t.split(/\s+/).join(' ');
		expect(mots(dits.map((s) => contenuDe(s, corps)).join('\n\n'))).toBe(
			mots(corps('querard1898:petite-couronne')!.replace('## Oraison ou consécration à Marie\n\n', '')) // titre de sa partie
		);
		expect(l.sections.filter((s) => s.genre === 'partie').map((s) => s.contenu)).toEqual([
			'Ouverture',
			'Les trois couronnes',
			'Oraison ou consécration à Marie',
			'Litanies de la sainte Vierge'
		]);
		expect(contenuDe(l.sections.at(-1)!, corps)).toBe(corps('paroissien:litanies-sainte-vierge'));
		for (const s of dits.slice(1, 4)) {
			expect(contenuDe(s, corps).match(/^### \d+\. Je vous salue, Marie$/gm)).toHaveLength(4);
			expect(contenuDe(s, corps)).toMatch(/\*Gloire au Père…\*$/);
		}
	});

	describe('heure sainte : la Triple Couronne et les colloques, mot pour mot (décision du 31 déc.)', () => {
		const jr = journee(PROGRAMME, { jour: jourDeSemaine(4), pratiques: PLAN, corps });
		const l = jr.proposees.find((x) => x.id === 'prog:heure-sainte')!;
		/** Les parties de la page, titre → ce qui s'y dit. */
		const parties = new Map<string, string>();
		let nom = '';
		for (const s of l.sections) {
			if (s.genre === 'partie') parties.set((nom = s.contenu!), '');
			else if (nom) parties.set(nom, [parties.get(nom), s.contenu ?? contenuDe(s, corps)].filter(Boolean).join('\n\n'));
		}
		const dit = [...parties.values()].join('\n\n');
		const couronnes = [...parties].filter(([k]) => /couronne : /.test(k)).map(([, v]) => v);
		it('les trois couronnes, entrecoupées des autres prières', () => {
			expect([...parties.keys()]).toEqual([
				'Le Calice',
				'Litanies de Jésus agonisant',
				'Première couronne : le Sacré-Cœur dans son incarnation',
				'Fiat',
				'La sueur de Sang',
				'Deuxième couronne : le Sacré-Cœur dans sa passion',
				'L’Ange',
				'La plainte et le conseil de Jésus',
				'Troisième couronne : le Sacré-Cœur dans l’Eucharistie',
				'Acte de réparation au Sacré-Cœur'
			]);
		});
		it('chaque couronne est celle du livret ; l’ouverture se dit une fois avant, les prières finales une fois après', () => {
			const page = (n: number) => {
				const p = blocs(REF.pages[`hortus:triple-couronne-${n}`].corps).slice(1); // sans les jours de la semaine
				const a = (t: string) => p.findIndex((b) => b.startsWith(t));
				const [propre, intro, corpsDeLa, fin] = ['## Invocation propre', '## Introduction', '## Corps', '## Prières finales'].map(a);
				return {
					avant: p.slice(0, propre),
					propre: p.slice(propre, intro),
					intro: p.slice(intro, corpsDeLa),
					corps: p.slice(corpsDeLa, fin),
					fin: p.slice(fin)
				};
			};
			const [un, deux, trois] = [1, 2, 3].map(page);
			expect(couronnes[0]).toBe([...un.avant, ...un.propre, ...un.intro, ...un.corps].join('\n\n'));
			expect(couronnes[1]).toBe([...deux.propre, ...deux.corps].join('\n\n'));
			expect(couronnes[2]).toBe([...trois.propre, ...trois.corps, ...trois.fin].join('\n\n'));
			// la correction livrée le 20 nov. (Thésaurisons n° 82)
			for (const c of couronnes) expect(c).toContain('[Doux Cœur de mon Jésus, faites que je vous aime de plus en plus.]');
		});
		it('les cinq colloques et les litanies en entier, dans l’ordre du livre ; l’acte de réparation à la fin', () => {
			const colloques = blocs(corps('precieuxsang1890:heure-sainte-colloques')!);
			const restes = blocs(dit);
			let k = -1;
			for (const b of colloques.filter((x) => !x.startsWith('## '))) {
				const i = restes.indexOf(b, k + 1);
				expect(i, b.slice(0, 60)).toBeGreaterThan(k);
				k = i;
			}
			for (const b of colloques.filter((x) => x.startsWith('## '))) expect(parties.has(b.slice(3)), b).toBe(true);
			expect(parties.get('Litanies de Jésus agonisant')).toBe(corps('precieuxsang1890:litanies-de-jesus-agonisant'));
			const acte = parties.get('Acte de réparation au Sacré-Cœur')!;
			expect(acte).toMatch(/^Très doux Jésus/);
			expect(acte).toMatch(/Ainsi soit-il\.\**$/);
			expect(corps('jardin:premiers-vendredis-du-mois')).toContain(acte);
		});
		it('un texte coupé en plusieurs parties n’est compté qu’une fois (« suite »)', () => {
			for (const t of new Set(l.sections.filter((s) => s.genre === 'texte').map((s) => s.texte)))
				expect(
					l.sections.filter((s) => s.texte === t && s.genre === 'texte' && !s.suite),
					t
				).toHaveLength(1);
		});
	});

	it('offrande du matin : chaque intention et chaque devoir du jour, mot pour mot ; toute la page livrée dans la semaine', () => {
		const reference = REF.pages['hortus:offrande-du-matin'].corps;
		const reste = new Set(blocs(reference));
		for (let k = 0; k < 7; k++) {
			const l = ligneDu(k, 'prog:priere-du-matin');
			const debut = l.sections.findIndex((s) => s.genre === 'editorial');
			const fin = l.sections.findIndex((s, i) => i > debut && s.genre === 'partie' && s.contenu !== 'Devoir de charité du jour');
			const dits = blocs(page({ ...l, sections: l.sections.slice(debut, fin) })).filter((b) => b !== '## Devoir de charité du jour');
			// l'offrande des indulgences, l'intention et le devoir, chacun sous son titre
			expect(dits.filter((b) => /^#{2,3} /.test(b)).length, String(k)).toBeGreaterThanOrEqual(3);
			expect(dits, String(k)).toContain('## Acte d’offrande pour gagner les indulgences');
			for (const b of dits) {
				expect(blocs(reference), b).toContain(b);
				reste.delete(b);
			}
		}
		// décision du 24 déc. : le titre des devoirs est devenu « Devoir de charité du jour » ; rien d'autre ne manque
		expect([...reste]).toEqual(['## Actes des devoirs de charité']);
	});

	it('prière du matin et du soir : en parties titrées, une intention et un devoir par jour', () => {
		const parties = (l: Ligne) => l.sections.filter((s) => s.genre === 'partie').map((s) => (s.replie ? `(${s.contenu})` : s.contenu));
		expect(parties(ligneDu(1, 'prog:priere-du-matin'))).toEqual([
			'Prière du matin',
			'Actes de foi, d’espérance et de charité',
			'Offrande et intention du jour',
			'Devoir de charité du jour',
			'Litanies de la bonne mort (1re partie)',
			'Intentions et recommandations'
		]);
		expect(parties(ligneDu(5, 'prog:priere-du-matin'))).toContain('Litanies de la bonne mort (3e partie)');
		expect(parties(ligneDu(2, 'prog:priere-du-matin'))).toContain('Litanies de l’humilité');
		expect(parties(ligneDu(1, 'prog:priere-du-soir'))).toEqual([
			'Don du Saint-Esprit du jour',
			'Prière du soir',
			'Recommandations du soir'
		]);
		// la prière du Paroissien, coupée en parties, reste entière (sauf le paragraphe d'offrande, remplacé le 26 nov. par
		// l'oraison de Prime, et le Confiteor) et comptée une fois
		const matin = ligneDu(1, 'prog:priere-du-matin');
		const morceaux = matin.sections.filter((s) => s.texte === 'paroissien:priere-du-matin');
		const offrande = corps('paroissien:priere-du-matin')!
			.split(/\n\s*\n/)
			.find((p) => p.startsWith('Mon Dieu, je vous remercie très humblement'))!;
		// le Confiteor, le Misereatur et l'Indulgentiam ne se disent plus que le soir (décision du 24 déc.)
		const confession = extraire(corps('paroissien:priere-du-matin')!, {
			section: '## La Confession des péchés',
			a: '*Invoquons la sainte Vierge'
		})!;
		expect(confession).toMatch(/^## La Confession des péchés\n\nConfiteor Deo[\s\S]*Misereatur[\s\S]*Indulgentiam[\s\S]*Amen\.$/);
		expect(matin.sections.map((s) => contenuDe(s, corps)).join('\n')).not.toMatch(/Confiteor|Je confesse à Dieu/);
		expect(morceaux.map((s) => contenuDe(s, corps)).join('\n\n')).toBe(
			corps('paroissien:priere-du-matin')!.trim().replace(`\n\n${offrande}`, '').replace(`\n\n${confession}`, '')
		);
		expect(morceaux.filter((s) => !s.suite)).toHaveLength(1);
		const iPrime = matin.sections.findIndex((s) => s.texte === 'thesaurisons:oraison-de-prime');
		expect(contenuDe(matin.sections[iPrime - 1], corps)).toMatch(
			/\*Remercions Dieu des grâces qu’il nous a faites, et offrons-nous à lui\.\*$/
		);
		// le matin aussi, l'invocation de saint Alphonse après l'Ave (décision du 2 déc.)
		const iAveMatin = matin.sections.findIndex((s) => s.texte === 'beringer:trois-ave-immaculee-conception');
		expect(contenuDe(matin.sections[iAveMatin - 1], corps)).toMatch(/## La Salutation angélique\n[^#]*Amen\.$/);
		expect(contenuDe(matin.sections[iAveMatin + 1], corps)).toMatch(/^## Le Symbole des Apôtres/);
		// le soir : le Paroissien, l'invocation de saint Alphonse après l'Ave (décision du 26 nov.) et la confession en latin,
		// celle du matin mot pour mot, sous le titre du soir (décision du 24 déc.) ; rien d'autre ne manque
		const soir = ligneDu(1, 'prog:priere-du-soir');
		const morceauxSoir = soir.sections.filter((s) => s.texte === 'paroissien:priere-du-soir');
		const francais = extraire(corps('paroissien:priere-du-soir')!, {
			de: 'Je confesse à Dieu tout-puissant',
			a: '*Recommandons-nous à Dieu'
		})!;
		expect(morceauxSoir.map((s) => contenuDe(s, corps)).join('\n\n')).toBe(
			corps('paroissien:priere-du-soir')!.trim().replace(`${francais}\n\n`, '')
		);
		expect(morceauxSoir.filter((s) => !s.suite)).toHaveLength(1);
		const iConfiteor = soir.sections.findIndex((s) => s.texte === 'paroissien:confiteor');
		expect(`## La Confession des péchés\n\n${contenuDe(soir.sections[iConfiteor], corps)}`).toBe(confession);
		expect(contenuDe(soir.sections[iConfiteor - 1], corps)).toMatch(/\n## La Confession des péchés$/);
		expect(contenuDe(soir.sections[iConfiteor + 1], corps)).toMatch(/^\*Recommandons-nous à Dieu/);
		const iAve = soir.sections.findIndex((s) => s.texte === 'beringer:trois-ave-immaculee-conception');
		expect(contenuDe(soir.sections[iAve - 1], corps)).toMatch(/Ainsi soit-il\.$/);
		expect(contenuDe(soir.sections[iAve - 1], corps)).toContain('## La Salutation angélique');
		expect(contenuDe(soir.sections[iAve + 1], corps)).toMatch(/^## Le Symbole des Apôtres/);
		// le Salve Regina reste après « Invoquons la sainte Vierge », à la fin de la première partie
		const k = matin.sections.findIndex((s) => s.origine === 'prog:salve-regina');
		expect(matin.sections.slice(k + 1, k + 4).map((s) => s.texte ?? s.contenu)).toEqual([
			'tournai1893:sainte-marie-saint-joseph-tous-les-saints',
			'ench1952:repandez-vos-benedictions',
			'Actes de foi, d’espérance et de charité'
		]);
	});

	// Correction du 3 déc. : après chaque dizaine, le fruit et la prière du Rosaire-Vivant, mot pour mot, sans le titre ni
	// l'intitulé du mystère (déjà annoncé par Montfort avant la dizaine).
	for (const [nom, k] of Object.entries(CHAPELET))
		it(`chapelet, mystères ${nom} : fruits mot pour mot, sans réannonce du mystère`, () => {
			const l = ligneDu(k, 'prog:chapelet');
			const fruits = l.sections.filter((s) => s.origine === 'prog:fruits-des-mysteres').map((s) => contenuDe(s, corps));
			const manuel = corps('rosairevivant1841:fruits-des-quinze-mysteres')!
				.split(/^(?=## )/m)
				.filter((b) => b.includes(` mystère ${nom}`))
				// titre « ## … mystère … » et intitulé en italique retirés, le reste tel quel
				.map((b) =>
					b
						.trim()
						.split(/\n\s*\n/)
						.slice(2)
						.join('\n\n')
				);
			expect(manuel).toHaveLength(5);
			expect(fruits).toEqual(manuel);
		});

	it('chaque jour a ses mystères, avec le sous-titre de la ligne', () => {
		expect(ligneDu(5, 'prog:chapelet').sousTitre).toBe('Mystères douloureux');
	});
});
