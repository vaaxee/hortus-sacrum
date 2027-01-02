/**
 * Réglage « Méditer selon le temps et le jour » (docs/conception/CHAPELET_DU_JOUR_2026-12-31.md) : éteint, rien ne change ;
 * allumé, un seul livre ancien pour les cinq dizaines, chaque jour de l'année, mot pour mot.
 */
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { debutDe, meditationDe, SELON_LE_TEMPS } from '../chapelet.ts';
import { contenuDe } from './bilan.ts';
import { CALENDRIER, calendrierDe, corps, PLAN, planDe, PROGRAMME, TEXTES } from './donnees-de-test.ts';
import { journee } from './journee.ts';
import type { Ligne, SectionResolue } from './types.ts';

const OUI = { [SELON_LE_TEMPS]: 'oui' };
const jourDe = (date: string) => CALENDRIER.find((j) => j.date === date)!;
const calculer = (date: string, reponses?: Record<string, string>) =>
	journee(PROGRAMME, { jour: jourDe(date), pratiques: PLAN, corps, reponses });
const chapelet = (l: Ligne[]) => l.find((x) => x.id === 'prog:chapelet')!;
const lues = (l: Ligne[]) => chapelet(l).sections.filter((s) => s.meditation);
const ALLUME = CALENDRIER.map((j) => ({ j, jr: calculer(j.date, OUI) }));
const livreDe = (s: SectionResolue) => (s.texte === 'gueranger:passages-sur-les-mysteres' ? partieDe(s) : s.texte!);
/** Le titre de la partie (« ## Mystères … ») où se trouve un passage de Guéranger. */
const partieDe = (s: SectionResolue) => {
	const t = corps(s.texte!)!;
	return 'gueranger : ' + [...t.slice(0, t.indexOf(s.extrait!.phrase!)).matchAll(/^## (.*)$/gm)].at(-1)![1];
};

describe('chapelet selon le temps et le jour', () => {
	it('éteint ou effacé : la page garde le fruit du Rosaire-Vivant, et rien d’autre ne change dans la journée', () => {
		for (const { j, jr } of ALLUME) {
			const sans = calculer(j.date);
			expect(lues(sans.lignes), j.date).toEqual([]);
			const reste = (l: Ligne[]) =>
				l.map((x) => ({
					...x,
					invites: x.invites.filter((i) => !/fruits-des-mysteres|meditations-du-chapelet/.test(i)),
					sections: x.sections.filter((s) => !/fruits-des-mysteres|meditations-du-chapelet/.test(s.origine))
				}));
			expect(reste(jr.lignes), j.date).toEqual(reste(sans.lignes));
			expect(jr.lectures, j.date).toEqual(sans.lectures);
		}
	});

	it('allumé : un seul livre, cinq textes différents, un par dizaine, sur toutes les années calculées', () => {
		for (const f of readdirSync('../data/calendar').filter((x) => /^\d{4}-\d{4}\.json$/.test(x))) {
			const annee = calendrierDe(f.replace('.json', ''));
			const plan = planDe(annee);
			for (const jour of annee) {
				const jr = journee(PROGRAMME, { jour, pratiques: plan, corps, reponses: OUI });
				const s = lues(jr.lignes);
				expect(s, jour.date).toHaveLength(5);
				expect(new Set(s.map(livreDe)).size, jour.date).toBe(1);
				expect(new Set(s.map((x) => contenuDe(x, corps))).size, jour.date).toBe(5);
				expect(jr.conflits, jour.date).toEqual([]);
				expect(
					jr.lignes.flatMap((l) => l.sections).some((x) => x.origine === 'prog:fruits-des-mysteres'),
					jour.date
				).toBe(false);
			}
		}
	}, 120_000);

	it('le compte de l’année 2026-2027 est celui du plan approuvé', () => {
		const n: Record<string, number> = {};
		for (const { jr } of ALLUME) {
			const k = livreDe(lues(jr.lignes)[0]);
			n[k] = (n[k] ?? 0) + 1;
		}
		expect(n).toEqual({
			'rosemystique1862:quinze-mysteres': 108,
			'lalieu1894:mysteres-joyeux-eucharistie': 52,
			'palatin1884:rosaire-precieux-sang': 46,
			'janvier:rosaire-sainte-face': 41,
			'palatin1884:rosaire-sacre-coeur': 27,
			'gueranger : Mystères glorieux, au temps pascal': 24,
			'liguori1841:quinze-mysteres-rosaire': 20,
			'gueranger : Mystères douloureux, au temps pascal': 16,
			'lalieu1894:mysteres-glorieux-jour-des-morts': 11,
			'liguori:meditations-neuvaine-noel': 6,
			'gueranger : Mystères douloureux, au Carême et à la Passion': 6,
			'gay1887:quinze-mysteres': 4,
			'gueranger : Mystères joyeux, au temps de Noël': 3
		});
	});

	it('le livre suit les mystères du jour, dans leur ordre', () => {
		for (const { j, jr } of ALLUME) {
			const serie = /Mystères (\S+)/.exec(chapelet(jr.lignes).sousTitre!)![1];
			for (const [i, s] of lues(jr.lignes).entries()) {
				const t = corps(s.texte!)!;
				const ou = s.extrait!.section ?? partieDeTitre(t, s);
				if (ou) expect(ou.toLowerCase(), j.date).toContain({ joyeux: 'joyeux', douloureux: 'douloureux', glorieux: 'glorieux' }[serie]!);
				const rangs = ['premier|1er', 'deuxième|second|2e', 'troisième|3e', 'quatrième|4e', 'cinquième|5e'];
				if (/^## \S+ mystère/.test(ou ?? '')) expect(ou!.toLowerCase(), j.date).toMatch(new RegExp(`^## (${rangs[i]}) mystère`));
			}
		}
		function partieDeTitre(t: string, s: SectionResolue) {
			const p = s.extrait?.phrase ?? s.extrait?.de;
			return p ? [...t.slice(0, t.indexOf(p)).matchAll(/^(?:## (?:Mystères|\S+ mystère).*|\*Dans le .*)$/gm)].at(-1)?.[0] : undefined;
		}
	});

	it('mot pour mot : tout ce que la page montre est un morceau exact du livre', () => {
		const vus = new Set<string>();
		for (const { j, jr } of ALLUME)
			for (const s of lues(jr.lignes)) {
				const livre = corps(s.texte!)!;
				const t = contenuDe(s, corps);
				expect(t.length, j.date).toBeGreaterThan(40);
				expect(t, j.date).not.toMatch(/^#|\n#/);
				const m = meditationDe(t, s.meditation!.offrande);
				for (const x of [m.debut, m.tout, m.fruit, m.offrande]) if (x) expect(livre, j.date).toContain(x);
				// rien ne se perd : l'offrande et le texte entier refont le passage
				expect([m.offrande, m.tout ?? m.debut].filter(Boolean).join('\n\n')).toBe(t);
				expect((m.debut.match(/\*/g) ?? []).length % 2, m.debut).toBe(0);
				vus.add(m.debut);
			}
		expect(Math.max(...[...vus].map((x) => x.length))).toBeLessThan(600);
	});

	it('l’offrande du livre remplace celle de la méthode 73 jours, et seulement chez Palatin (choix 1 B)', () => {
		const jours = ALLUME.filter(({ jr }) => lues(jr.lignes).every((s) => s.meditation!.offrande));
		expect(jours).toHaveLength(73);
		for (const { j, jr } of ALLUME)
			for (const s of lues(jr.lignes)) {
				expect(!!s.meditation!.offrande, j.date).toBe(s.texte!.startsWith('palatin1884:'));
				if (s.meditation!.offrande)
					expect(meditationDe(contenuDe(s, corps), true).offrande).toMatch(/^Nous vous offrons, Seigneur Jésus, cette \S+ dizaine/);
			}
	});

	it('Guéranger et le saint Alphonse de Noël sont dits non écrits pour le chapelet ; les livres du Rosaire, non', () => {
		for (const { jr } of ALLUME)
			for (const s of lues(jr.lignes))
				expect(!!s.meditation!.hors_chapelet).toBe(/^gueranger:|^liguori:meditations-neuvaine-noel/.test(s.texte!));
	});

	it('Mgr Gay : les cinq joyeux, les lundis de l’Avent et eux seuls ; quinze mystères dans la bibliothèque', () => {
		expect(TEXTES.get('gay1887:quinze-mysteres')!.corps.split(/^(?=## )/m)).toHaveLength(15);
		for (const { j, jr } of ALLUME)
			expect(
				lues(jr.lignes).every((s) => s.texte === 'gay1887:quinze-mysteres'),
				j.date
			).toBe(new Date(j.date + 'T12:00:00Z').getUTCDay() === 1 && j.date >= '2026-11-29' && j.date <= '2026-12-24');
	});

	it('la Rose mystique : le fruit nommé d’abord ; la 2e considération du 4e joyeux (p. 25) mot pour mot, à sa place', () => {
		const rose = TEXTES.get('rosemystique1862:quinze-mysteres')!;
		const mysteres = rose.corps.split(/^(?=## )/m);
		expect(mysteres).toHaveLength(15);
		for (const m of mysteres) expect(meditationDe(m).fruit, m.slice(0, 50)).toMatch(/^\*Fruit du mystère : /);
		expect(mysteres[3]).toContain(
			`le commencement du Calvaire.

**2e Considération.** Si Jésus est la victime, Marie en est le véritable Prêtre, c'est elle qui l'offre pour notre salut, c'est elle qui le sacrifie. Oh ! sachons le reconnaître et rendre à Marie sacrifice pour sacrifice, amour pour amour.

*Fruit du mystère : L'obéissance.*`
		);
	});
});

describe('le début d’une méditation', () => {
	it('coupe à la fin d’une phrase, jamais dans une abréviation, un italique ou des guillemets', () => {
		expect(debutDe('O Jésus ! vous descendez ici. Vous daignez venir. Et cela pour nous.')).toBe(
			'O Jésus ! vous descendez ici. Vous daignez venir.'
		);
		expect(debutDe(`Le Cœur de N.-S. Jésus ${'a '.repeat(60)}bat. La suite.`)).toMatch(/bat\.$/);
		expect(debutDe('*Un mot. Un autre.* (Job, XIX.) Voici la suite du texte. Voici la fin.')).toBe(
			'*Un mot. Un autre.* (Job, XIX.) Voici la suite du texte.'
		);
		expect(debutDe('O Jésus ! Fils de Dieu, venez. Et restez avec nous.')).toBe('O Jésus ! Fils de Dieu, venez. Et restez avec nous.');
		expect(debutDe('Sans point final')).toBe('Sans point final');
	});
	it('un texte d’une phrase se montre entier, sans bouton', () => {
		expect(meditationDe('Une seule phrase.')).toEqual({ debut: 'Une seule phrase.' });
	});
});
