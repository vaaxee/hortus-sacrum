/**
 * « Choisir mes prières » (choix.ts) sur toute l'année 2026-2027 : sans case, rien ne change ; les quatre seules sont bien
 * seules ; chaque temps et chaque case donnent une journée sans doublon ni ligne perdue ; une case dit ce qu'on verra.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	aEcrire,
	nonDemandee,
	appliquerChoix,
	basculer,
	CHOIX,
	cleDuChoix,
	DEMANDEES,
	ECARTES,
	ECARTES_NEUF,
	estPris,
	GROUPES,
	LONGUES,
	NIVEAUX,
	pris,
	QUATRE,
	rangDuNiveau,
	reponsesDuNiveau,
	type Niveau
} from './choix.ts';
import { lignesAuRang } from './programme/compte.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './programme/donnees-de-test.ts';
import { cleDuPlan, journee, repetee } from './programme/journee.ts';
import { reponsesDuJour } from './reponses.ts';
import type { Journee, ReglageProgramme } from './programme/types.ts';

const PROFIL = { bapteme: '12-08', 'ceremonies-bapteme': '03-14' };
const annee = (reponses?: Record<string, string>, reglages: ReglageProgramme[] = []) =>
	CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps, reglages, ...(reponses && { reponses }) }));
const auNiveau = (n: Niveau, r: Record<string, string> = {}) => annee({ ...reponsesDuNiveau(n), ...r });
const vues = (jr: Journee, n: Niveau) => lignesAuRang(jr, PLAN, rangDuNiveau(n));
const etat = (n: Niveau, r: Record<string, string> = {}, reglages: ReglageProgramme[] = []) => ({
	programme: PROGRAMME,
	reglages,
	reponses: { ...reponsesDuNiveau(n), ...r },
	seuil: rangDuNiveau(n)
});
const choix = (id: string) => CHOIX.find((c) => c.id === id)!;
const regle = (id: string, r: Partial<ReglageProgramme>): ReglageProgramme => ({ id, modifieLe: '2027-01-01T00:00:00.000Z', ...r });

/** Ni texte dit deux fois sans répétition déclarée, ni invité devenu une ligne faute d'hôte. */
function enOrdre(jours: Journee[], quoi: string) {
	const insertions = new Set(PROGRAMME.entrees.filter((e) => !e.page && !e.lecture).map((e) => e.id));
	for (const jr of jours) {
		for (const l of jr.lignes) expect(insertions.has(l.id), `${quoi}, ${jr.date} : ${l.id} sans hôte`).toBe(false);
		for (const [t, o] of jr.textes)
			for (let i = 1; i < o.length; i++) expect(repetee(PROGRAMME, t, o[0], o[i]), `${quoi}, ${jr.date} : ${t} par ${o}`).toBe(true);
	}
}

describe('le catalogue', () => {
	it('chaque entrée du programme est l’une des quatre, ou dans une seule case, ou demandée par ailleurs', () => {
		const places = [...QUATRE, ...CHOIX.flatMap((c) => c.entrees), ...Object.keys(DEMANDEES)];
		const enDouble = CHOIX.flatMap((c) => c.entrees);
		expect(new Set(enDouble).size).toBe(enDouble.length);
		expect(PROGRAMME.entrees.map((e) => e.id).filter((id) => !places.includes(id))).toEqual([]);
		expect(places.filter((id) => !PROGRAMME.entrees.some((e) => e.id === id))).toEqual([]);
		for (const id of [...Object.keys(DEMANDEES)]) expect(QUATRE).not.toContain(id);
	});
	it('les quatre sont livrées au premier rang, et elles seules', () => {
		expect(PROGRAMME.entrees.filter((e) => e.rang === 'praecipua').map((e) => e.id)).toEqual(QUATRE);
	});
	it('« hors rang » est dit des cases qui ont une insertion, une lecture ou une part du plan', () => {
		for (const c of CHOIX) {
			const e = PROGRAMME.entrees.filter((x) => c.entrees.includes(x.id));
			expect(!!c.horsRang, c.id).toBe(!!c.plan || e.some((x) => !x.page));
			expect(!!c.lecture, c.id).toBe(e.some((x) => x.lecture));
			expect(GROUPES.some((g) => g.id === c.groupe)).toBe(true);
		}
	});
	it('les pratiques de plusieurs semaines sont bien au plan', () => {
		const cles = new Set([...PLAN.map((p) => cleDuPlan(p.id)), ...Object.keys(PROGRAMME.plan)]);
		for (const k of LONGUES) expect(cles.has(k), k).toBe(true);
	});
});

describe('sans case, rien ne change pour qui a déjà l’app', () => {
	beforeEach(() => void vi.unstubAllGlobals());
	it('ni les réglages, ni les réponses du jour', () => {
		const r = [regle('prog:brigitte', { rang: 'praecipua' })];
		expect(appliquerChoix(r, undefined)).toBe(r);
		expect(appliquerChoix(r, { 'cordon-saint-joseph': 'oui', 'medaille-miraculeuse': 'non' })).toBe(r);
		expect(reponsesDuJour(undefined, '2027-02-01')).toBeUndefined();
	});
	it('« praecipua » d’avant janvier garde les petites prières ; « quatre » commence par les quatre seules, jusqu’au temps choisi', () => {
		const stockage: Record<string, string> = { 'seuil-depart': 'praecipua' };
		vi.stubGlobal('localStorage', { getItem: (k: string) => stockage[k] ?? null });
		expect(reponsesDuJour(undefined, '2027-02-01')).toBeUndefined();
		stockage['seuil-depart'] = 'quatre';
		expect(reponsesDuJour(undefined, '2027-02-01')).toEqual(ECARTES.essentiel);
		// une case touchée l'emporte sur le départ
		const le = '2027-01-20T10:00:00.000Z';
		const p = { date: le, reponses: { [cleDuChoix('courtes')]: { v: 'oui', le } } };
		expect(reponsesDuJour(p, '2027-02-01')?.[cleDuChoix('courtes')]).toBe('oui');
		stockage['seuil-habituel'] = 'supererogatoria';
		expect(reponsesDuJour(undefined, '2027-02-01')).toBeUndefined();
	});
});

describe('« Les petites prières » coupées en deux : rien ne change pour qui avait répondu', () => {
	const [COURTES, PARTICULIERES] = ['courtes', 'particulieres'].map(cleDuChoix);
	it('sans réponse à elle, la seconde moitié suit la première, toute l’année', () => {
		for (const v of ['oui', 'non']) {
			const base: Record<string, string> = { ...reponsesDuNiveau('plus'), [COURTES]: v };
			expect(annee(base)).toEqual(annee({ ...base, [PARTICULIERES]: v }));
			expect(estPris(choix('particulieres'), etat('plus', { [COURTES]: v }))).toBe(v === 'oui');
		}
		expect(estPris(choix('particulieres'), etat('tout'))).toBe(true);
	}, 20_000);
	it('sa propre réponse l’emporte', () => {
		expect(estPris(choix('particulieres'), etat('tout', { [COURTES]: 'non', [PARTICULIERES]: 'oui' }))).toBe(true);
		expect(estPris(choix('courtes'), etat('tout', { [COURTES]: 'non', [PARTICULIERES]: 'oui' }))).toBe(false);
	});
});

describe('les trois temps, toute l’année', () => {
	it('l’essentiel : les quatre, sans ajout, sans annotation du plan, sans lecture', () => {
		const fournies = new Set(Object.keys(DEMANDEES));
		for (const jr of auNiveau('essentiel')) {
			expect(
				vues(jr, 'essentiel').map((l) => l.id),
				jr.date
			).toEqual(QUATRE);
			for (const l of vues(jr, 'essentiel')) {
				expect(
					l.invites.filter((i) => !fournies.has(i)),
					`${jr.date} ${l.id}`
				).toEqual([]);
				expect(l.annotations, `${jr.date} ${l.id}`).toEqual([]);
			}
			expect(jr.lectures, jr.date).toEqual([]);
		}
	});
	it('tout : la journée de qui n’a jamais répondu', () => {
		const sans = annee();
		auNiveau('tout').forEach((jr, i) => expect(vues(jr, 'tout').map((l) => l.id)).toEqual(sans[i].lignes.map((l) => l.id)));
	});
	it('un peu plus : ce que donnent les rangs, avec l’Évangile et la méditation', () => {
		const sans = annee();
		auNiveau('plus').forEach((jr, i) => {
			expect(
				vues(jr, 'plus').map((l) => l.id),
				jr.date
			).toEqual(lignesAuRang(sans[i], PLAN, 'pia').map((l) => l.id));
			expect(jr.lectures.map((l) => l.id).filter((id) => ['lec:office', 'lec:doctrine', 'lec:saint'].includes(id))).toEqual([]);
			expect(jr.lectures.some((l) => l.id === 'lec:ecriture')).toBe(true);
		});
	});
	it('aucun doublon, aucune insertion sans hôte', () => {
		for (const { id } of NIVEAUX) enOrdre(auNiveau(id), id);
	});
	it('à la première ouverture : « Un peu plus » et « Tout » sans les cases de goût, sans doublon', () => {
		const neuf = (n: Niveau) => ({ ...etat(n), reponses: reponsesDuNiveau(n, undefined, true) });
		const decochees = (n: Niveau) => CHOIX.filter((c) => !c.ajoutee && !pris(neuf(n)).has(c.id)).map((c) => c.id);
		expect(reponsesDuNiveau('essentiel', undefined, true)).toEqual(reponsesDuNiveau('essentiel'));
		expect([...pris(neuf('plus'))]).toEqual(['semaine', 'neuvaines', 'mois', 'courtes', 'evangile', 'meditation']);
		expect(decochees('tout')).toEqual(['brigitte', 'particulieres', 'somme', 'breviaire']);
		expect(Object.keys(ECARTES_NEUF.tout)).toHaveLength(4);
		for (const n of ['plus', 'tout'] as const) enOrdre(annee(reponsesDuNiveau(n, undefined, true)), `${n}, nouveau`);
	});
});

describe('chaque case seule, sur les quatre', () => {
	for (const c of CHOIX)
		it(`${c.nom} : elle paraît, sans rien d’autre ni doublon`, () => {
			const { reponse, suites } = basculer(c, true, etat('essentiel'));
			const r = { ...(reponse && { [cleDuChoix(c.id)]: reponse }), ...suites };
			const base = { ...ECARTES.essentiel, ...r };
			if (!reponse) delete base[cleDuChoix(c.id)];
			const jours = annee(base);
			enOrdre(jours, c.id);
			const permis = new Set([...QUATRE, ...c.entrees]);
			let paru = 0;
			for (const jr of jours) {
				for (const l of vues(jr, 'essentiel')) {
					const duPlan = l.id.startsWith('plan:');
					expect(duPlan ? !!c.plan : permis.has(l.id), `${jr.date} : ${l.id}`).toBe(true);
					if (duPlan || c.entrees.includes(l.id) || l.invites.some((i) => c.entrees.includes(i))) paru++;
				}
				paru += jr.lectures.filter((l) => c.entrees.includes(l.id)).length;
			}
			expect(paru, c.id).toBeGreaterThan(0);
		}, 20_000);
});

describe('les prières qu’on ajoute soi-même', () => {
	const ajoutees = CHOIX.filter((c) => c.ajoutee);
	const oui = Object.fromEntries(ajoutees.map((c) => [cleDuChoix(c.id), 'oui']));
	const DE_SOI = {
		'apostolat-de-la-priere': 'oui',
		'confrerie-du-rosaire': 'oui',
		'tiers-ordre-saint-francois': 'oui',
		'garde-d-honneur': 'oui',
		'medaille-saint-benoit': 'oui',
		'scapulaire-autre': 'oui',
		'medaille-scapulaire': 'oui',
		'cordon-autre': 'oui'
	};
	it('aucun temps ne les coche, ni pour un nouveau ni au Profil ; sans elles, aucune n’entre dans la journée', () => {
		expect(ajoutees).toHaveLength(12);
		const siennes = new Set(ajoutees.flatMap((c) => c.entrees));
		for (const { id } of NIVEAUX)
			for (const neuf of [true, false]) {
				const r = reponsesDuNiveau(id, undefined, neuf);
				for (const c of ajoutees) {
					expect(r[cleDuChoix(c.id)]).toBeUndefined();
					expect(estPris(c, { ...etat(id), reponses: r })).toBe(false);
				}
			}
		for (const jr of annee()) for (const l of jr.lignes) for (const i of [l.id, ...l.invites]) expect(siennes.has(i), jr.date).toBe(false);
	});
	it('« Régler le programme » ne montre que celles qu’on a demandées, et toujours les autres lignes', () => {
		const attente = PROGRAMME.entrees.map((e) => e.id).filter((id) => nonDemandee(id, {}));
		expect(attente.sort()).toEqual(
			[...ajoutees.flatMap((c) => c.entrees), 'prog:offrande-apostolat', 'prog:douze-pater', 'prog:heure-de-garde'].sort()
		);
		expect(attente.filter((id) => nonDemandee(id, { ...oui, ...DE_SOI }))).toEqual([]);
	});
	it('changer de temps les garde, et ne les efface pas de la base', () => {
		const avant = { ...reponsesDuNiveau('tout'), [cleDuChoix('famille')]: 'oui', [cleDuChoix('semaine')]: 'non' };
		const apres = reponsesDuNiveau('essentiel', avant);
		expect(apres[cleDuChoix('famille')]).toBe('oui');
		expect(apres[cleDuChoix('semaine')]).toBeUndefined();
		for (const c of ajoutees) expect(Object.keys(aEcrire('plus'))).not.toContain(cleDuChoix(c.id));
	});
	it('toutes ensemble, avec les confréries, à chaque temps : aucun doublon, aucune garde déclenchée', () => {
		for (const { id } of NIVEAUX) {
			const jours = auNiveau(id, { ...oui, ...DE_SOI });
			enOrdre(jours, id);
			expect(jours.flatMap((j) => j.conflits)).toEqual([]);
		}
	}, 30_000);
	it('le De profundis une fois chaque jour, le lundi aussi', () => {
		for (const n of ['essentiel', 'tout'] as const)
			for (const jr of auNiveau(n, { [cleDuChoix('defunts')]: 'oui' }))
				expect(
					vues(jr, n)
						.filter((l) => l.sections.some((s) => s.texte === 'paroissien:de-profundis'))
						.map((l) => l.id),
					jr.date
				).toEqual(['prog:priere-du-soir']);
	});
	it('le chemin de la Croix : le vendredi, jamais au temps pascal ni à Noël', () => {
		const jours = auNiveau('essentiel', { [cleDuChoix('chemin-de-croix')]: 'oui' }).flatMap((jr, i) =>
			jr.lignes.some((l) => l.id === 'prog:chemin-de-croix') ? [CALENDRIER[i]] : []
		);
		expect(jours.every((j) => new Date(j.date + 'T12:00:00').getDay() === 5 && j.temps !== 'Temps pascal')).toBe(true);
		expect(jours.map((j) => j.date)).toContain('2027-03-26');
		expect(jours.map((j) => j.date)).not.toContain('2026-12-25');
		expect(jours.length).toBeGreaterThan(35);
	});
	it('la famille chaque soir, sauf quand la Sainte Famille est priée ; saint Antoine le mardi, hors des treize mardis', () => {
		const origines = (jr: Journee) => new Set(jr.lignes.flatMap((l) => l.sections.map((s) => s.origine)));
		for (const n of NIVEAUX)
			for (const jr of auNiveau(n.id, oui)) {
				const o = origines(jr);
				expect([o.has('prog:pour-votre-famille'), o.has('prog:sainte-famille')].filter(Boolean), jr.date).toHaveLength(1);
				const mardi = new Date(jr.date + 'T12:00:00').getDay() === 2;
				const treize = jr.lignes.some((l) => l.id.endsWith('treize-mardis-de-s-antoine'));
				expect(o.has('prog:saint-antoine-du-mardi'), jr.date).toBe(mardi && !treize);
			}
	});
	it('Apostolat de la prière : une offrande de plus seulement les jours sans acte d’abandon ni recommandation', () => {
		const matin = (jr: Journee) => jr.lignes.find((l) => l.id === 'prog:priere-du-matin')!.sections.map((s) => s.texte);
		const sans = annee();
		annee({ 'apostolat-de-la-priere': 'oui' }).forEach((jr, i) => {
			const t = matin(jr);
			expect(t.filter((x) => x === 'ramiere:offrande-quotidienne')).toHaveLength(1);
			expect(t).not.toContain('thesaurisons:suscipe');
			expect(t).not.toContain('ench1952:entre-vos-mains-saint-edmond');
			const communion = t.includes('jardin:acte-d-intention-de-communion-spirituelle-perpetuelle');
			expect(t.filter(Boolean).length - matin(sans[i]).filter(Boolean).length, jr.date).toBe(communion ? 1 : 0);
		});
	});
});

describe('l’état des cases', () => {
	it('rien à l’essentiel, tout au dernier ; au milieu, les rangs décident', () => {
		expect([...pris(etat('essentiel'))]).toEqual([]);
		expect([...pris(etat('tout'))]).toEqual(CHOIX.filter((c) => !c.ajoutee).map((c) => c.id));
		const milieu = pris(etat('plus'));
		for (const c of CHOIX.filter((x) => !x.horsRang && !x.ajoutee)) {
			const rangs = PROGRAMME.entrees.filter((e) => c.entrees.includes(e.id)).map((e) => e.rang ?? 'pia');
			expect(milieu.has(c.id), c.id).toBe(rangs.includes('pia'));
		}
		for (const id of ['saint', 'somme', 'breviaire']) expect(milieu.has(id)).toBe(false);
		for (const id of ['courtes', 'neuvaines', 'evangile', 'meditation', 'plaies', 'semaine']) expect(milieu.has(id), id).toBe(true);
	});
	it('cocher puis décocher, à chaque temps : l’état suit, et revient sans laisser de trace inutile', () => {
		for (const { id: n } of NIVEAUX)
			for (const c of CHOIX) {
				const e = etat(n);
				const avant = estPris(c, e);
				const aller = basculer(c, !avant, e);
				expect(aller.aOublier).toEqual([]);
				const e2 = { ...e, reponses: { ...e.reponses, [cleDuChoix(c.id)]: aller.reponse ?? '' } };
				if (!aller.reponse) delete e2.reponses[cleDuChoix(c.id)];
				expect(estPris(c, e2), `${n} ${c.id}`).toBe(!avant);
				const retour = basculer(c, avant, e2);
				const e3 = { ...e2, reponses: { ...e2.reponses, [cleDuChoix(c.id)]: retour.reponse ?? '' } };
				if (!retour.reponse) delete e3.reponses[cleDuChoix(c.id)];
				expect(estPris(c, e3), `${n} ${c.id}, retour`).toBe(avant);
			}
	});
	it('cocher une ligne à l’essentiel la montre : elle prend le premier rang', () => {
		expect(basculer(choix('brigitte'), true, etat('essentiel'))).toEqual({ reponse: 'oui', aOublier: [], suites: {} });
		expect(basculer(choix('neuvaines'), true, etat('essentiel')).reponse).toBe('oui');
		expect(basculer(choix('courtes'), true, etat('essentiel')).reponse).toBeNull();
	});
	it('un réglage fait à la main l’emporte sur la case, jusqu’à ce qu’on touche la case', () => {
		const main = [regle('prog:brigitte', { actif: false, duree: 12 })];
		expect(estPris(choix('brigitte'), etat('tout', {}, main))).toBe(false);
		const { reponse, aOublier } = basculer(choix('brigitte'), true, etat('tout', {}, main));
		expect(aOublier.map((r) => r.id)).toEqual(['prog:brigitte']);
		expect(reponse).toBeNull();
		// une seule petite prière rallumée à la main, les autres écartées : elle reste
		const salve = appliquerChoix([regle('prog:salve-regina', { actif: true })], ECARTES.essentiel);
		expect(salve.find((r) => r.id === 'prog:salve-regina')?.actif).toBe(true);
		expect(salve.find((r) => r.id === 'prog:agonisants')?.actif).toBe(false);
	});
	it('les autres réglages d’une ligne (heure, durée) ne sont jamais perdus', () => {
		const r = appliquerChoix([regle('prog:brigitte', { duree: 12, heures: ['06:00'] })], { [cleDuChoix('brigitte')]: 'oui' });
		expect(r.find((x) => x.id === 'prog:brigitte')).toMatchObject({ duree: 12, heures: ['06:00'], rang: 'praecipua' });
	});
});

describe('« Me parler de vous » avec les quatre seules', () => {
	const jour = (date: string, r: Record<string, string>) =>
		vues(
			journee(PROGRAMME, {
				jour: CALENDRIER.find((j) => j.date === date)!,
				pratiques: PLAN,
				corps,
				profil: PROFIL,
				reponses: { ...ECARTES.essentiel, ...r }
			}),
			'essentiel'
		).map((l) => l.id);
	it('ce qu’on dit porter paraît, et rien de plus', () => {
		expect(jour('2027-02-27', {})).toEqual(QUATRE);
		expect(jour('2027-02-27', { 'medaille-miraculeuse': 'oui' })).toContain('prog:supplique-medaille-miraculeuse');
		expect(jour('2027-02-27', { 'medaille-miraculeuse': 'non' })).toEqual(QUATRE);
		expect(jour('2027-02-27', { 'cordon-saint-joseph': 'oui' })).toContain('prog:cordon-gloria');
		expect(jour('2027-02-27', { 'cordon-saint-joseph': 'non' })).toEqual(QUATRE);
	});
	it('les dates du baptême appellent leurs pages', () => {
		expect(jour('2026-12-01', { 'neuvaine-bapteme': 'oui' })).toContain('prog:neuvaine-quatorze-auxiliaires');
		expect(jour('2027-03-14', {})).toContain('prog:ceremonies-bapteme-anniversaire');
	});
});
