import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avecFetes, type JourDeLAnnee } from './calendrier.ts';
import { annonceDe, couronnes, objetsDe, quetesEnCours, type Couronne } from './couronnes.ts';
import { CATALOGUE, SUITES_DU_PROGRAMME, plus, reperesDe } from './medailles.ts';
import { avecFrance } from './propre-de-france.ts';
import type { Programme } from './programme/types.ts';
import type { Coche, ElementListe } from './types.ts';

const lire = (chemin: string) => JSON.parse(readFileSync(new URL(`../../../data/${chemin}`, import.meta.url), 'utf8'));
const programme = lire('programme/programme.json') as Programme;
const annees = [2025, 2026, 2027, 2028, 2029, 2030].map((a) => {
	const jours = lire(`calendar/${a}-${a + 1}.json`) as JourDeLAnnee[];
	const france = lire(`calendar-france/${a}-${a + 1}.json`).jours as Record<string, JourDeLAnnee['france']>;
	return avecFetes(
		avecFrance(
			jours.map((j) => ({ ...j, france: france[j.date] })),
			true
		)
	);
});
const conditions = Object.fromEntries(SUITES_DU_PROGRAMME.map((id) => [id, programme.entrees.find((e) => e.id === id)?.quand]));
const reperes = reperesDe(annees, conditions);

const suite = (de: string, n: number, pas = 1) => Array.from({ length: n }, (_, i) => plus(de, i * pas));
const cocher = (elementId: string, dates: string[], fois = 1, heure = 'T18:00:00') =>
	dates.flatMap((date) => Array.from({ length: fois }, (_, rang) => ({ elementId, date, rang, horodatage: date + heure }) as Coche));
const vie = (coches: Coche[], aujourdhui = '2031-11-29', liste: ElementListe[] = []) => ({
	pratiques: [],
	faits: [],
	liste,
	coches,
	aujourdhui,
	reperes
});
const recues = (coches: Coche[], aujourdhui?: string) => couronnes(vie(coches, aujourdhui)).filter((c) => c.objet);
const ids = (cs: Couronne[]) => cs.map((c) => c.id.replace('medaille:', '')).sort();
const de = (coches: Coche[], cle: string) =>
	recues(coches)
		.filter((c) => c.objet === `medaille:${cle}`)
		.map((c) => [c.niveau ?? c.fois, c.date])
		.sort();

describe('compter au total', () => {
	it('un jour sans prière n’enlève rien : le centième jour prié donne la médaille, quels que soient les jours passés sans', () => {
		const jours = suite('2027-02-01', 300).filter((_, i) => i % 3 !== 1);
		const c = cocher('prog:priere-du-matin', jours);
		expect(de(c.slice(0, 99), 'matin')).toEqual([]);
		expect(de(c, 'matin')).toEqual([[1, jours[99]]]);
	});
	it('les paliers s’ajoutent et restent ; la page ne montre qu’un objet, avec ses étapes', () => {
		const c = recues(cocher('prog:couronne-angelique', suite('2026-11-20', 1100)));
		expect(ids(c).filter((i) => i.startsWith('saint-michel'))).toEqual(['saint-michel:100', 'saint-michel:1095', 'saint-michel:365']);
		const [o] = objetsDe(c).filter((x) => x.objet === 'medaille:saint-michel');
		expect([o.niveau, o.quete]).toEqual([3, 'Chapelet de saint Michel, 1\u00a0095 jours (trois ans)']);
		expect(o.avant!.map((x) => x.niveau)).toEqual([2, 1]);
	});
	it('l’Angélus compte les jours où il est dit trois fois ; les saluts et les chapelets se comptent un à un', () => {
		expect(de(cocher('prog:angelus', suite('2027-01-01', 200), 2), 'angelus')).toEqual([]);
		expect(de(cocher('prog:angelus', suite('2027-01-01', 100), 3), 'angelus')).toEqual([[1, '2027-04-10']]);
		expect(de(cocher('prog:salut-plaies', suite('2027-01-01', 100), 5), 'plaies')).toEqual([[1, '2027-04-10']]);
		expect(de(cocher('prog:chapelet', suite('2027-01-01', 34), 3), 'chapelet')).toEqual([[1, '2027-02-03']]);
	});
	it('les 5 466 saluts : la parole du livre, mot pour mot, seulement à la fin', () => {
		const c = recues(cocher('prog:salut-plaies', suite('2026-12-01', 1094), 5)).filter((x) => x.objet === 'medaille:plaies');
		expect(c.map((x) => !!x.promesse)).toEqual([true, false, false]);
		const livre = (lire('prieres/sources.json').pieces as { id: string; corps: string }[]).find((p) => p.id === 'gertrude:salut-plaies')!;
		const nu = (t: string) => t.replace(/’/g, "'").replace(/\s+/g, ' ');
		expect(nu(livre.corps)).toContain(nu(c[0].promesse!.slice(2, c[0].promesse!.indexOf(' »'))));
	});
	it('sainte Brigitte : ni promesse, ni palier d’un an', () => {
		const m = CATALOGUE.find((x) => x.cle === 'brigitte')!;
		expect(m.promesse).toBeUndefined();
		expect('paliers' in m && m.paliers).toEqual([100, 500, 1095]);
	});
	it('rien pour la messe, la communion ni la confession', () => {
		expect(CATALOGUE.filter((m) => /messe|communion|confession/i.test(m.devotion + m.titre))).toEqual([]);
	});
	it('semaines, offices et Complies', () => {
		const dimanche = '2027-01-10';
		const devotions = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'].flatMap((j, i) =>
			cocher(`prog:devotion-${j}`, [plus(dimanche, i)])
		);
		expect(de(devotions, 'semaine')).toEqual([[1, '2027-01-16']]);
		expect(de(devotions.slice(1), 'semaine')).toEqual([]);
		const heures = ['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vepres', 'complies'];
		const office = heures.flatMap((h) => cocher(`lec:romain:${h}`, suite(dimanche, 7)));
		expect(de(office, 'romain')).toEqual([[1, dimanche]]);
		expect(de(office, 'semaine-office')).toEqual([[1, '2027-01-16']]);
		expect(de(office.slice(1), 'semaine-office')).toEqual([]);
	});
	it('Matines de la nuit : l’heure de la coche, de minuit à quatre heures', () => {
		expect(de(cocher('lec:office:matines', ['2027-02-02'], 1, 'T02:30:00'), 'nuit')).toEqual([[1, '2027-02-02']]);
		expect(de(cocher('lec:office:matines', ['2027-02-02'], 1, 'T05:30:00'), 'nuit')).toEqual([]);
	});
	it('le retour : sept jours de prière après trente jours sans rien, et la carte n’en dit rien', () => {
		const c = [...cocher('prog:chapelet', suite('2027-01-01', 5)), ...cocher('prog:chapelet', suite('2027-02-05', 7))];
		expect(de(c, 'retour')).toEqual([[1, '2027-02-11']]);
		expect(de([...c, ...cocher('prog:chapelet', ['2027-01-20'])], 'retour')).toEqual([]);
		expect(CATALOGUE.find((m) => m.cle === 'retour')!.devotion).toBe('Sept jours de prière');
	});
});

describe('jours à tenir', () => {
	it('les repères de chaque année : Carême, Triduum, Temps pascal, Quatre-Temps, apôtres, France', () => {
		const tailles = (n: string) => [...new Set(reperes[n].map((g) => g.length))];
		expect(tailles('careme')).toEqual([46]);
		expect(tailles('triduum')).toEqual([3]);
		expect(tailles('octave-paques')).toEqual([7]);
		expect(tailles('temps-pascal')).toEqual([56]);
		expect(tailles('rogations')).toEqual([3]);
		expect(Math.min(...tailles('avent'))).toBeGreaterThanOrEqual(22);
		expect(Math.min(...tailles('apotres'))).toBeGreaterThanOrEqual(9);
		expect(Math.min(...tailles('france'))).toBeGreaterThanOrEqual(7);
		// les Quatre-Temps sont ceux que le calendrier marque lui-même
		for (const [i, a] of annees.entries()) {
			const marques = a.filter((j) => /Quatre-Temps/.test(JSON.stringify({ ...j, martyrologe: 0, fetes: 0 }))).map((j) => j.date);
			expect(reperes['quatre-temps'][i]).toEqual(marques);
		}
	});
	it('sainte Jeanne d’Arc : sa solennité, ou sa fête même remise ; une année compte une fois', () => {
		expect(reperes.jeanne).toEqual([
			['2026-05-10', '2026-06-02'],
			['2027-05-09', '2027-06-07'],
			['2028-05-14', '2028-05-30'],
			['2029-05-13', '2029-05-30'],
			['2030-05-12', '2030-06-01'],
			['2031-05-11', '2031-05-30']
		]);
		const saint = (...d: string[]) => cocher('lec:saint', d);
		expect(de(saint('2027-05-30'), 'jeanne')).toEqual([]);
		expect(de(saint('2027-06-07'), 'jeanne')).toEqual([[1, '2027-06-07']]);
		expect(de(saint('2027-05-09', '2027-06-07', '2028-05-30'), 'jeanne')).toEqual([[1, '2027-05-09']]);
		expect(de(saint('2027-06-07', '2028-05-14', '2030-06-01'), 'jeanne')).toEqual([
			[1, '2027-06-07'],
			[2, '2030-06-01']
		]);
		// sans les fêtes propres à la France, rien à compter
		expect(reperesDe([annees[1].map((j) => ({ ...j, fete_propre: undefined, mentions: undefined }))], conditions).jeanne).toBeUndefined();
	});
	it('chaque suite du programme est entière, une année après l’autre', () => {
		const n = (id: string) => [...new Set(reperes[id].map((g) => g.length))];
		for (const id of SUITES_DU_PROGRAMME) expect(reperes[id]?.length, id).toBeGreaterThanOrEqual(4);
		expect(n('prog:neuvaine-sainte-anne')).toEqual([9]);
		expect(n('prog:neuvaine-premier-vendredi')).toEqual([9]);
		expect(n('prog:neuvaine-annonciation')).toEqual([9]);
		expect(n('prog:neuvaine-saint-esprit')).toEqual([10]);
		expect(n('prog:cinq-dimanches-berchmans')).toEqual([5]);
		expect(n('prog:dix-dimanches-stanislas')).toEqual([10]);
		expect(n('prog:mois-saint-joseph')).toEqual([31]);
	});
	it('une neuvaine veut tous ses jours ; refaite l’année d’après, c’est la deuxième fois', () => {
		const c = [
			...cocher('prog:neuvaine-sainte-anne', suite('2027-07-17', 9)),
			...cocher('prog:neuvaine-sainte-anne', suite('2028-07-17', 9))
		];
		expect(de(c, 'neuvaine-anne')).toEqual([
			[1, '2027-07-25'],
			[2, '2028-07-25']
		]);
		expect(de(c.slice(1), 'neuvaine-anne')).toEqual([[1, '2028-07-25']]);
		expect(objetsDe(recues(c)).find((x) => x.objet === 'medaille:neuvaine-anne')!.avant).toHaveLength(1);
	});
	it('le Carême prié chaque jour, par n’importe quelle prière', () => {
		const jours = reperes.careme[1];
		const c = jours.flatMap((d, i) => cocher(i % 2 ? 'prog:chapelet' : 'lec:meditation', [d]));
		expect(de(c, 'careme')).toEqual([[1, jours[45]]]);
		expect(de(c.slice(0, 20).concat(c.slice(21)), 'careme')).toEqual([]);
	});
	it('la carte dit tout ce qu’il faut : huit soirs de novembre suffisent', () => {
		expect(de(cocher('prog:priere-du-soir', suite('2027-11-01', 8)), 'defunts')).toEqual([[1, '2027-11-08']]);
	});
	it('une suite que le bord des années lues coupe ne compte pas', () => {
		const r = reperesDe([annees[1]], conditions);
		const bord = annees[1][0].date;
		expect(r['prog:neuvaine-premier-vendredi'].every((g) => g.length === 9 && g[0] > bord)).toBe(true);
	});
});

describe('ce que l’on voit', () => {
	const cachees = CATALOGUE.filter((m) => m.cachee).map((m) => m.titre);
	it('une médaille cachée n’est jamais en chemin', () => {
		expect(cachees.length).toBeGreaterThan(15);
		const c = [
			...cocher('prog:supplique-medaille-miraculeuse', ['2027-01-27', '2027-02-27', '2027-03-27', '2027-04-27', '2027-05-27']),
			...Array.from({ length: 30 }, (_, i) => cocher(`lecture:Jb ${i + 1}`, ['2027-05-01'])).flat(),
			...cocher('prog:priere-du-soir', suite('2027-04-28', 20))
		];
		const q = quetesEnCours(vie(c, '2027-05-28')).map((x) => x.titre);
		expect(q).toContain('Hôte d’Emmaüs');
		expect(q.filter((t) => cachees.includes(t))).toEqual([]);
	});
	it('chaque médaille a sa clé, et chaque titre est seul, hors du Saint-Esprit que le plan et le programme partagent', () => {
		expect(new Set(CATALOGUE.map((m) => m.cle)).size).toBe(CATALOGUE.length);
		expect(new Set(CATALOGUE.map((m) => m.titre)).size).toBe(CATALOGUE.length);
	});
	it('les lignes du catalogue existent dans le programme', () => {
		const code = readFileSync(new URL('./medailles.ts', import.meta.url), 'utf8');
		const connues = new Set(programme.entrees.map((e) => e.id));
		const citees = [...new Set([...code.matchAll(/'(prog:[a-z0-9-]+)'/g)].map((m) => m[1]))];
		expect(citees.length).toBeGreaterThan(25);
		expect(citees.filter((c) => !connues.has(c))).toEqual([]);
	});
});

describe('quarante et trois cent soixante-cinq jours', () => {
	const ligne = (id: string) => ({ id, titre: 'Ma prière', jours: Array(7).fill(true) }) as ElementListe;
	const constance = (id: string, dates: string[], aujourdhui: string) =>
		couronnes(vie(cocher(id, dates), aujourdhui, [ligne(id)]))
			.filter((c) => c.id.startsWith('constance:'))
			.map((c) => c.id);
	it('de suite avant le 11 janvier 2027 : la couronne reste', () => {
		for (const id of ['perso:a', 'prog:chapelet'])
			expect(constance(id, suite('2026-11-20', 40), '2030-01-01')).toEqual([`constance:${id}:40:2026-11-20`]);
	});
	it('au total depuis, pour une ligne sans médaille', () => {
		const jours = suite('2027-02-01', 80, 2);
		expect(constance('perso:a', jours, '2028-01-01')).toEqual(['constance:perso:a:40:total']);
		expect(constance('prog:chapelet', jours, '2028-01-01')).toEqual([]);
	});
});

describe('la carte du jour', () => {
	const M = 'catalogue:2027-01';
	const c = (id: string, date: string, objet?: string) => ({ id, date, objet }) as Couronne;
	const cs = [c('m3', '2027-01-03', 'm'), c('serie:n', '2027-01-02'), c('m1', '2026-12-30', 'm')];
	it('le déjà gagné tient en une carte ; ensuite, la plus ancienne, une par jour', () => {
		expect(annonceDe(cs, new Set(), false)).toEqual({ resume: [cs[2], cs[0]] });
		expect(annonceDe(cs, new Set([M, 'm1', 'm3']), true)).toBeNull();
		expect(annonceDe(cs, new Set([M, 'm1', 'm3']), false)).toEqual({ une: cs[1] });
		expect(annonceDe(cs, new Set([M, 'm1', 'm3', 'serie:n']), false)).toBeNull();
	});
	it('une seule déjà gagnée se montre elle-même ; aucune, l’annonce est celle de toujours', () => {
		expect(annonceDe(cs.slice(1), new Set(), false)).toEqual({ une: cs[2] });
		expect(annonceDe([cs[1]], new Set(), false)).toEqual({ une: cs[1] });
	});
});

it('sept ans d’historique se comptent vite', () => {
	const jours = suite('2025-01-01', 2500);
	const cles = ['priere-du-matin', 'chapelet', 'petite-couronne', 'couronne-angelique', 'brigitte', 'cordon-gloria', 'priere-du-soir'];
	const c = [
		...cles.flatMap((k) => cocher(`prog:${k}`, jours)),
		...cocher('prog:angelus', jours, 3),
		...cocher('prog:salut-plaies', jours, 5),
		...cocher('jac:a', jours, 5),
		...['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vepres', 'complies'].flatMap((h) => cocher(`lec:romain:${h}`, jours))
	];
	const t = performance.now();
	expect(recues(c).length).toBeGreaterThan(50);
	expect(performance.now() - t).toBeLessThan(4000);
	process.stdout.write(`${c.length} coches : ${Math.round(performance.now() - t)} ms\n`);
});
