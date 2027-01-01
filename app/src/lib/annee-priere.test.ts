import { describe, expect, it } from 'vitest';
import {
	anneeDuJour,
	avecLesPriees,
	FAMILLES,
	gestesParJour,
	joursParMois,
	lignesDuJour,
	moisDeLAnnee,
	prieresDuJour,
	rallumes,
	rassembler,
	surDix,
	type Connaissances
} from './annee-priere.ts';
import { cleDuChoix, ECARTES } from './choix.ts';
import { ancienneAdresse } from './profil/adresses.ts';
import { minutesDeLaLigne, recitations } from './programme/bilan.ts';
import { CALENDRIER, corps, dimensions, PLAN, PROGRAMME, TEXTES, VOCABULAIRE } from './programme/donnees-de-test.ts';
import type { Pratique } from './types.ts';

const savoir: Connaissances = { programme: PROGRAMME, pratiques: PLAN, reglages: [], corps, dimensions };
const jourDe = (d: string) => CALENDRIER.find((j) => j.date === d)!;
const coche = (elementId: string, date = '2026-12-10') => ({ elementId, date });
const lire = (coches: { elementId: string; date: string }[], c = savoir) =>
	[...gestesParJour(coches, [], PROGRAMME)].map(([d, g]) => prieresDuJour(g, lignesDuJour(c, { jour: jourDe(d) }), c));

describe('l’année, de l’Avent à l’Avent', () => {
	it('commence au premier dimanche de l’Avent et finit la veille du suivant', () => {
		expect(anneeDuJour('2026-11-28').debut).toBe('2025-11-30');
		expect(anneeDuJour('2026-11-29')).toEqual({ debut: '2026-11-29', fin: '2027-11-27' });
		expect(anneeDuJour('2027-05-01', 1)).toEqual({ debut: '2025-11-30', fin: '2026-11-28' });
	});
	it('ne montre aucun mois à venir', () => {
		const a = anneeDuJour('2026-12-10');
		expect(moisDeLAnnee(a, '2027-01-02')).toEqual(['2026-11', '2026-12', '2027-01']);
		expect(moisDeLAnnee(a)).toHaveLength(13);
	});
	it('compte chaque jour de l’année une fois, l’ouverture de l’Avent avec décembre', () => {
		const a = anneeDuJour('2026-12-10');
		const tous = CALENDRIER.map((j) => j.date);
		const n = joursParMois([...tous, '2026-11-28', '2027-11-28'], a);
		expect(n.reduce((x, y) => x + y)).toBe(tous.length);
		expect(n[0]).toBe(33);
		expect(n[11]).toBe(27);
	});
});

describe('ce qui a été prié', () => {
	it('les anciennes coches retrouvent leur ligne ; une pratique du plan vient des faits', () => {
		const g = gestesParJour([coche('liste:1')], [{ pratiqueId: 'plan:x', date: '2026-12-11' }], PROGRAMME);
		expect([...g.keys()]).toEqual(['2026-12-10', '2026-12-11']);
		expect([...g.get('2026-12-10')!.keys()][0]).toMatch(/^prog:/);
	});
	it('une ligne éteinte depuis garde ce qu’on y a prié', () => {
		const eteint = [{ id: 'prog:chapelet', actif: false, modifieLe: '' }];
		const [avec] = lire([coche('prog:chapelet')]);
		const [sans] = lire([coche('prog:chapelet')], { ...savoir, reglages: rallumes(eteint) });
		expect(sans).toEqual(avec);
		expect(sans[0].personnes.length).toBeGreaterThan(0);
	});
	it('une prière dite, puis décochée le même jour dans « Choisir mes prières », garde son détail', () => {
		// la veille de Noël : la neuvaine de Noël est du plan
		const d = '2026-12-24';
		const neuvaine = lignesDuJour(savoir, { jour: jourDe(d) }).lignes.find((l) => l.id.startsWith('plan:'))!;
		const ids = ['prog:petite-couronne', 'prog:chapelet', neuvaine.id];
		const g = gestesParJour(
			ids.map((id) => coche(id, d)),
			[],
			PROGRAMME
		).get(d)!;
		const sansRien = prieresDuJour(g, lignesDuJour(savoir, { jour: jourDe(d), reponses: ECARTES.essentiel }), savoir);
		const r = avecLesPriees({ reglages: [], reponses: { ...ECARTES.essentiel, [cleDuChoix('petite-couronne')]: 'non' } }, g);
		const dites = prieresDuJour(g, lignesDuJour({ ...savoir, reglages: r.reglages }, { jour: jourDe(d), reponses: r.reponses }), savoir);
		expect(dites).toHaveLength(3);
		for (const p of dites) expect(Object.keys(p.minutes).length, p.titre).toBeGreaterThan(0);
		// le chapelet, lui, ne reçoit pas les petites prières laissées
		const chapelet = (x: typeof dites) => x.find((p) => p.id === 'prog:chapelet');
		expect(chapelet(dites)).toEqual(chapelet(sansRien));
	});
	it('une récitation sur trois ne compte que sa part ; les minutes viennent du texte', () => {
		const [une] = lire([coche('prog:angelus')]);
		const [trois] = lire([coche('prog:angelus'), coche('prog:angelus'), coche('prog:angelus')]);
		const somme = (p: typeof une) => FAMILLES.reduce((a, f) => a + (p[0].minutes[f] ?? 0), 0);
		expect(trois[0].fois).toBe(3);
		expect(somme(une)).toBeLessThan(somme(trois));
		const l = lignesDuJour(savoir, { jour: jourDe('2026-12-10') }).lignes.find((x) => x.id === 'prog:angelus')!;
		expect(recitations(l)).toBe(3);
		expect(somme(trois)).toBeLessThanOrEqual(minutesDeLaLigne(l, corps) + 1e-9);
	});
	it('un identifiant inconnu, un chapitre lu, une jaculatoire : rien ne se perd, rien ne casse', () => {
		const [p] = lire([coche('liste:disparue'), coche('lecture:Mt 5'), coche('jac:a'), coche('jac:b'), coche('prog:triple-couronne')]);
		expect(p.map((x) => [x.titre, x.fois])).toEqual(
			expect.arrayContaining([
				['Une prière d’avant', 1],
				["Triple Couronne d'or du Sacré-Cœur", 1],
				['Lecture : Mt 5', 1],
				['Jaculatoires', 2]
			])
		);
	});
	it('une pratique sans règle (donnée ancienne) laisse les autres jours se lire', () => {
		const cassee = { id: 'vieille', titre: 'Vieille', type: 'neuvaine', active: true, textes: [] } as unknown as Pratique;
		expect(() => lire([coche('prog:chapelet')], { ...savoir, pratiques: [cassee] })).not.toThrow();
	});
});

const TEXTE = [...TEXTES.keys()][0];
const ligneDUnTexte = {
	id: 'l',
	titre: 'Ligne',
	moment: 'matin' as const,
	ordre: 1,
	sections: [{ genre: 'texte' as const, texte: TEXTE, origine: 'l' }],
	invites: [],
	annotations: []
};

describe('le bilan', () => {
	const annee = CALENDRIER.filter((_, i) => i % 7 === 0).map((j) => {
		const jr = lignesDuJour(savoir, { jour: j });
		const g = new Map(jr.lignes.map((l) => [l.id, recitations(l)]));
		return { jr, prieres: prieresDuJour(g, jr, savoir) };
	});
	const b = rassembler(annee.map((a) => a.prieres));
	it('les familles réunissent toutes les fins du vocabulaire, et presque toutes les minutes', () => {
		const fins = Object.keys(VOCABULAIRE.dimensions.fin.valeurs);
		const classees = fins.filter((f) =>
			prieresDuJour(new Map([['l', 1]]), { lignes: [ligneDUnTexte], lectures: [] }, { ...savoir, dimensions: () => ({ fin: [f] }) }).some(
				(p) => Object.keys(p.minutes).length
			)
		);
		expect(classees).toEqual(fins);
		const dites = annee.flatMap((a) => a.jr.lignes).reduce((x, l) => x + minutesDeLaLigne(l, corps), 0);
		expect(FAMILLES.reduce((x, f) => x + b.minutes[f], 0) / dites).toBeGreaterThan(0.95);
	});
	it('soi-même n’est pas compté ; chaque personne est du vocabulaire', () => {
		expect(b.personnes.length).toBeGreaterThan(4);
		for (const [p] of b.personnes) expect(VOCABULAIRE.dimensions.personne.valeurs).toHaveProperty(p);
		expect(b.personnes.map(([p]) => p)).not.toContain('soi-meme');
	});
	it('les prières suivent l’ordre de la journée, un titre une seule fois', () => {
		const titres = b.comptees.map((c) => c.titre);
		expect(new Set(titres).size).toBe(titres.length);
		const rang = (t: RegExp) => titres.findIndex((x) => t.test(x));
		expect(rang(/^Prière du matin/)).toBeLessThan(rang(/^Chapelet/));
		expect(rang(/^Chapelet/)).toBeLessThan(rang(/^Prière du soir/));
	});
	it('sur dix minutes : toujours dix, et rien sans prière', () => {
		expect(surDix({ louer: 0, demander: 0, reparer: 0 })).toBeNull();
		for (const [l, d, r] of [
			[1, 1, 1],
			[5, 0, 0],
			[33.4, 51.2, 15.4],
			[0.01, 99, 0.99]
		]) {
			const x = surDix({ louer: l, demander: d, reparer: r })!;
			expect(x.louer + x.demander + x.reparer).toBe(10);
		}
	});
});
describe('anciennes adresses du Profil', () => {
	it('chaque ancien lien mène à la page qui porte ce qu’il montrait', () => {
		expect(ancienneAdresse('', '')).toBeNull();
		expect(ancienneAdresse('', '#reponses')).toBe('/profil/moi/reponses');
		expect(ancienneAdresse('', '#temperament')).toBe('/profil/moi/temperament');
		expect(ancienneAdresse('', '#reglages')).toBe('/profil/application');
		expect(ancienneAdresse('', '#prieres')).toBe('/profil/prieres/choisir');
		expect(ancienneAdresse('', '#couronnes')).toBe('/profil/prieres/couronnes');
		expect(ancienneAdresse('?compte=connexion', '#compte')).toBe('/profil/application/compte?compte=connexion');
	});
	it('le lien reçu par courriel garde sa requête et son fragment', () => {
		const h = '#access_token=x&type=recovery';
		expect(ancienneAdresse('', h)).toBe(`/profil/application/compte${h}`);
		expect(ancienneAdresse('?code=abc', '')).toBe('/profil/application/compte?code=abc');
	});
});
