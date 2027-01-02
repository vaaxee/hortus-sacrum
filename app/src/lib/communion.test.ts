/**
 * Cartes de communion : chaque prière se retrouve mot pour mot dans un texte livré, la prière tourne selon la date, et les
 * motifs suivent le calendrier et le programme sur toute l'année 2026-2027.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	cartesDuJour,
	corpsDeLaPriere,
	finPrincipale,
	finsDuJour,
	motifsDuJour,
	passageDuMotif,
	plenieresDuJour,
	pourLeSiege,
	prieresDuJour,
	type DonneesCommunion,
	type GenreDeCarte,
	type PriereDeCarte
} from './communion.ts';
import type { Jour } from './calendrier.ts';
import type { Recueil } from './meditations.ts';
import { CALENDRIER, corps, CYCLES, dimensions, PLAN, PROGRAMME, TEXTES, VOCABULAIRE } from './programme/donnees-de-test.ts';
import { journee } from './programme/journee.ts';
import { themeDeLaSemaine } from './programme/contexte.ts';
import { vaut } from './programme/quand.ts';
import { normaliser } from './programme/texte.ts';

const lire = (c: string) => readFileSync(new URL(`../../../${c}`, import.meta.url), 'utf-8');
const BRUT = JSON.parse(lire('data/programme/communion.json')) as DonneesCommunion;
/** Comme d'office : le Siège apostolique est vacant. */
const D = pourLeSiege(BRUT, true);
const recueils = new Map<string, Recueil>();
function hote(p: PriereDeCarte): string | undefined {
	if (p.texte) return corps(p.texte);
	if (!recueils.has(p.recueil!)) recueils.set(p.recueil!, JSON.parse(lire(`data/recueils/${p.recueil}.json`)) as Recueil);
	return recueils.get(p.recueil!)!.entrees.find((e) => e.cle === p.cle)?.corps;
}
const jourDe = (date: string) => CALENDRIER.find((j) => j.date === date)!;
function motifs(date: string, plan = true) {
	const jour = jourDe(date);
	const pratiques = plan ? PLAN : [];
	const jr = journee(PROGRAMME, { jour, pratiques, corps, cycles: CYCLES, dimensions, vocabulaire: VOCABULAIRE });
	return motifsDuJour({ jour, jr, programme: PROGRAMME, pratiques, cycles: CYCLES });
}

describe('jours où la communion est restreinte (Code de 1917, can. 867)', () => {
	const annees = ['2025-2026', '2026-2027', '2027-2028', '2028-2029', '2029-2030', '2030-2031'].map(
		(a) => JSON.parse(lire(`data/calendar/${a}.json`)) as { jours: Jour[] } | Jour[]
	);
	for (const a of annees) {
		const jours = Array.isArray(a) ? a : a.jours;
		it(`année ${jours[0].date} : le Vendredi saint seul n’a pas de carte de communion`, () => {
			const sans = jours.filter((j) => !cartesDuJour(j).cartes.includes('communion'));
			expect(sans.map((j) => j.office)).toEqual(['Vendredi saint']);
			expect(cartesDuJour(sans[0]).cartes).toEqual(['spirituelle']);
			expect(cartesDuJour(sans[0]).regle).toContain('can. 867, § 2');
			// une règle n'est dite que ces deux jours ; le Samedi saint garde ses deux cartes
			const dites = jours.filter((j) => cartesDuJour(j).regle);
			expect(dites.map((j) => j.office)).toEqual(['Vendredi saint', 'Samedi saint']);
			expect(cartesDuJour(dites[1]).cartes).toEqual(['communion', 'spirituelle']);
		});
	}
});

describe('prières de la carte', () => {
	for (const genre of ['communion', 'spirituelle'] as GenreDeCarte[]) {
		it(`${genre} : chaque extrait existe, commence et finit proprement`, () => {
			for (const p of D[genre]) {
				const t = corpsDeLaPriere(p, hote(p));
				expect(t, p.id).toBeTruthy();
				expect(t!.length, p.id).toBeGreaterThan(200);
				expect(t, p.id).toMatch(/^\p{Lu}/u);
				expect(t, p.id).toMatch(/[.!?]$/);
				// ni consigne, ni titre, ni appel de note dans la prière
				expect(t, p.id).not.toMatch(/^#|\*|[¹²³⁴⁵⁶]/m);
			}
			expect(new Set(D[genre].map((p) => p.id)).size).toBe(D[genre].length);
		});
		it(`${genre} : une autre prière chaque jour, la même pour la même date`, () => {
			for (let i = 1; i < CALENDRIER.length; i++) {
				const [veille, jour] = [CALENDRIER[i - 1], CALENDRIER[i]].map((j) => prieresDuJour(D[genre], j)[0].id);
				// le jour des Morts garde la formule du lundi, quand il tombe un mardi
				if (CALENDRIER[i].date !== '2027-11-02') expect(jour, CALENDRIER[i].date).not.toBe(veille);
				expect(prieresDuJour(D[genre], CALENDRIER[i])[0].id).toBe(jour);
			}
			// toutes servent dans l'année
			expect(new Set(CALENDRIER.map((j) => prieresDuJour(D[genre], j)[0].id)).size).toBe(D[genre].length);
		});
	}
	it('le jour passe avant la rotation', () => {
		expect(prieresDuJour(D.communion, jourDe('2026-12-12'))[0].id).toBe('liguori-marie');
		expect(prieresDuJour(D.communion, jourDe('2026-12-11'))[0].id).toBe('liguori-douleur');
		expect(prieresDuJour(D.spirituelle, jourDe('2026-12-14'))[0].id).toBe('purgatoire');
	});
});

describe('citations', () => {
	it('motifs des fins, exergue et intentions sont mot pour mot dans leur texte', () => {
		for (const c of [D.exergue, D.intentions, D.de_qui, ...Object.values(D.motifs).flat()])
			expect(corps(c.texte), c.phrase).toContain(c.phrase);
		expect(TEXTES.get(D.indulgence_spirituelle)?.indulgence).toContain('Acte de communion spirituelle, quelle qu’en soit la formule');
	});
	it('les conditions sont celles de l’avis du livret', () => {
		const nu = (s: string) => normaliser(s.replace(/\\textit\{([^}]*)\}/g, '$1').replace(/~/g, ' '));
		const avis = nu(lire('docs/livret/source/recueil.tex'));
		for (const c of D.conditions.ordinaires) expect(avis).toContain(nu(c));
		// l'état requis : la même phrase, sans son renvoi à une prière du livret (entre parenthèses)
		const sansRenvoi = lire('docs/livret/source/recueil.tex').replace(
			' (c’est l’objet de l’\\textit{Intention d’indulgences} du matin)',
			''
		);
		expect(nu(sansRenvoi)).toContain(nu(D.conditions.etat));
	});
});

describe('fins du jour', () => {
	const FINS = VOCABULAIRE.fins_principales;
	const libelles = (date: string) => Object.fromEntries(finsDuJour(D, FINS, jourDe(date)).map((f) => [f.fin, f.motif.libelle]));

	it('chaque passage contient sa phrase, sans titre, consigne ni appel de note', () => {
		expect(Object.keys(D.motifs).sort()).toEqual([...FINS].sort());
		for (const [fin, l] of Object.entries(D.motifs)) {
			expect(new Set(l.map((m) => m.id)).size, fin).toBe(l.length);
			for (const m of l) {
				const t = passageDuMotif(m, corps(m.texte));
				expect(t, m.id).toContain(m.phrase);
				expect(corps(m.texte), m.id).toContain(t);
				expect(t, m.id).toMatch(/^\p{Lu}/u);
				expect(t, m.id).not.toMatch(/^#|Pater, Ave|Or\. jac|[¹²³⁴⁵⁶]/m);
				expect(t!.length, m.id).toBeLessThan(1500);
			}
		}
	});
	it('toute l’année : les cinq fins ont un motif, le même pour la même date, et tous servent', () => {
		const vus = new Set<string>();
		for (const j of CALENDRIER) {
			const f = finsDuJour(D, FINS, j);
			expect(
				f.map((x) => x.fin),
				j.date
			).toEqual(FINS);
			expect(finsDuJour(D, FINS, j)).toEqual(f);
			expect(FINS).toContain(finPrincipale(f, new Set(), j.date));
			for (const x of f) vus.add(`${x.fin}/${x.motif.id}${x.deQui ? ` ${x.deQui}` : ''}`);
		}
		for (const fin of FINS)
			for (const m of D.motifs[fin])
				for (const q of m.de_qui ? D.de_qui.valeurs : ['']) expect(vus, `${fin} ${m.id} ${q}`).toContain(`${fin}/${m.id}${q && ` ${q}`}`);
	});
	it('aucun motif propre à un temps ou une fête hors de sa règle', () => {
		for (const j of CALENDRIER)
			for (const { motif: m } of finsDuJour(D, FINS, j))
				if (m.quand && !m.roulement) expect(vaut(m.quand, j), `${j.date} ${m.id}`).toBe(true);
	});
	it('siège vacant : la collecte pour l’élection d’un pape prend la place du Pape, et rien d’autre ne bouge', () => {
		const occupe = pourLeSiege(BRUT, false);
		let nombre = 0;
		for (const j of CALENDRIER) {
			const [v, o] = [finsDuJour(D, FINS, j), finsDuJour(occupe, FINS, j)];
			v.forEach((f, i) => {
				if (f.motif.id === o[i].motif.id) return;
				nombre++;
				expect([f.motif.id, o[i].motif.id], j.date).toEqual(['l-election-d-un-pape', 'le-pape']);
			});
		}
		expect(nombre).toBeGreaterThan(2);
		expect(libelles('2027-06-29').intercession).toBe('pour l’élection d’un pape');
		const m = occupe.motifs.intercession.find((x) => x.id === 'le-pape')!;
		expect(passageDuMotif(m, corps(m.texte))).toContain(m.phrase);
	});
	it('la fête, puis le temps, puis le jour de la semaine', () => {
		expect(libelles('2026-12-25')).toMatchObject({
			adoration: 'l’Enfant couché dans la crèche',
			'action-de-graces': 'pour la naissance de Jésus',
			reparation: 'pour les cœurs indifférents à l’Enfant Jésus'
		});
		// un jeudi : l'Ascension passe avant le Saint-Sacrement
		expect(libelles('2027-05-06')['action-de-graces']).toBe('pour Jésus qui intercède au ciel');
		// « Époux de la Bienheureuse Vierge Marie » : la fête est de saint Joseph ; une sainte vierge n'est pas la sainte Vierge
		expect(libelles('2027-03-19').demande).toBe('vivre et mourir avec saint Joseph');
		expect(libelles('2026-12-02')['action-de-graces']).not.toBe('pour les grâces reçues par Marie');
		// les dimanches après la Pentecôte ne sont pas la Pentecôte
		expect(libelles('2027-07-11')['action-de-graces']).not.toBe('pour les dons du Saint-Esprit');
	});
	it('dans un long temps, le motif du temps vient un jour sur deux', () => {
		const careme = CALENDRIER.filter((j) => j.temps === 'Temps du Carême');
		const n = careme.filter((j) => libelles(j.date).demande === 'la contrition').length;
		expect(n).toBeGreaterThan(careme.length / 3);
		expect(n).toBeLessThan((careme.length * 2) / 3);
	});
	it('la principale : la plus propre au jour, et d’abord celle que le jour demande', () => {
		const f = finsDuJour(D, FINS, jourDe('2027-07-13'));
		expect(finPrincipale(f, new Set(['reparation']), '2027-07-13')).toBe('action-de-graces'); // mardi, les Anges
		const n = finsDuJour(D, FINS, jourDe('2026-12-25'));
		expect(finPrincipale(n, new Set(['reparation']), '2026-12-25')).toBe('reparation');
	});
});

describe('motifs du jour', () => {
	it('un samedi de l’Avent, dans l’octave de l’Immaculée Conception', () => {
		const m = motifs('2026-12-12', false);
		expect(m.map((x) => x.genre)).toEqual(['Octave', 'Temps', 'Semaine', 'Mois']);
		expect(m[0].texte).toBe('5e jour dans l’octave de l’Immaculée Conception');
		expect(m[2].texte).toBe('Samedi, la sainte Vierge');
	});
	it('le rang de l’office n’est pas dit deux fois', () => {
		expect(motifs('2026-12-24', false)[0]).toEqual({
			genre: 'Vigile',
			texte: 'Vigile de la Nativité de Notre-Seigneur',
			detail: 'de 1re classe'
		});
	});
	it('une neuvaine en cours, avec son rang', () => {
		const m = motifs('2027-07-20', false).find((x) => x.genre === 'Neuvaine' && /Anne/.test(x.texte));
		expect(m?.detail).toBe('4e jour');
		// dix méditations, de l'Ascension à la vigile de la Pentecôte : pas de rang plutôt qu'un rang faux
		expect(motifs('2027-05-10', false).find((x) => /Saint-Esprit/.test(x.texte))?.detail).toBeUndefined();
		// le plan, lui, compte ses neuf jours
		expect(motifs('2027-05-10').find((x) => /Saint-Esprit/.test(x.texte))?.detail).toBe('4e jour');
		// règle à plusieurs fenêtres : le rang est celui de la fenêtre du jour, jamais plus de neuf
		expect(motifs('2027-07-20', false).find((x) => /Auxiliaires/.test(x.texte))?.detail).toMatch(/^[1-9]e jour$/);
	});
	it('une neuvaine qui suit une fête transférée garde son rang (Annonciation, 5 avril 2027)', () => {
		const m = motifs('2027-03-29', false).find((x) => x.genre === 'Neuvaine' && /Annonciation/.test(x.texte));
		expect(m?.detail).toBe('3e jour');
	});
	it('toute l’année : au moins le temps et le mois, et la semaine hors des fêtes, sans doublon', () => {
		for (const j of CALENDRIER) {
			const m = motifs(j.date);
			for (const g of ['Temps', 'Mois']) expect(m.filter((x) => x.genre === g).length, `${j.date} ${g}`).toBe(1);
			// le thème de la semaine se tait quand la fête l'emporte
			const semaine = themeDeLaSemaine(j, CYCLES) ? 1 : 0;
			expect(m.filter((x) => x.genre === 'Semaine').length, `${j.date} Semaine`).toBe(semaine);
			expect(new Set(m.map((x) => x.texte)).size, `${j.date} : ${m.map((x) => x.texte).join(' | ')}`).toBe(m.length);
		}
		expect(motifs('2027-03-29').some((x) => x.genre === 'Semaine')).toBe(false);
	});
});

it('plénières : la seule part de la mention qui en parle, de l’Enchiridion de 1952', () => {
	const p = plenieresDuJour([D.indulgence_spirituelle, 'gertrude:communion-a-jesus-christ'], TEXTES);
	expect(p).toHaveLength(1);
	expect(p[0].mention).toMatch(/^Plénière, aux conditions ordinaires/);
	expect(p[0].mention).not.toContain('3 ans');
});
