/**
 * « Pourquoi aujourd'hui ? » (REFONTE § 2.6) : chaque ligne, invité, annotation et lecture de chaque jour a sa phrase et sa
 * source, et la phrase dit la règle vraiment active ce jour-là.
 */
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Pratique } from '../types.ts';
import { CALENDRIER, calendrierDe, corps, PLAN, planDe, PROGRAMME } from './donnees-de-test.ts';
import { cleDuPlan, journee, type Contexte } from './journee.ts';
import { rangDu } from './quand.ts';
import type { Journee, Programme } from './types.ts';

const PROFIL = { bapteme: '05-20', 'ceremonies-bapteme': '03-14' };
/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : les lignes et les phrases qui ne paraissent que sur une
 * réponse sont relues avec elle, en plus de l'année de tous. Chaque lot qui ajoute une réponse l'ajoute ici.
 */
const REPONSES: Record<string, string>[] = [
	{ 'cordon-saint-joseph': 'non', 'medaille-miraculeuse': 'non' },
	{ 'scapulaire-carmel': 'porte', 'scapulaire-saint-michel': 'oui', 'chapelet-selon-le-temps': 'oui' },
	{ recollection: 'veille', 'recollection-exercice': 'bapteme' },
	{ recollection: 'premier', 'recollection-exercice': 'bapteme' },
	{ recollection: 'second', 'recollection-exercice': 'bapteme' },
	{
		...Object.fromEntries(
			[
				'communion-spirituelle',
				'souvenez-vous',
				'famille',
				'defunts',
				'lourdes',
				'antoine',
				'therese',
				'malade',
				'mere',
				'pretres',
				'france',
				'chemin-de-croix'
			].map((c) => [`choix:${c}`, 'oui'])
		),
		'apostolat-de-la-priere': 'oui',
		'tiers-ordre-saint-francois': 'oui',
		'garde-d-honneur': 'oui'
	}
];
const ANNEES = new Map<string, { annee: typeof CALENDRIER; plan: Pratique[] }>([['2026-2027', { annee: CALENDRIER, plan: PLAN }]]);
const an = (cle: string) => {
	if (!ANNEES.has(cle)) {
		const annee = calendrierDe(cle);
		ANNEES.set(cle, { annee, plan: planDe(annee) });
	}
	return ANNEES.get(cle)!;
};
const calculer = (date: string, cle = '2026-2027', extra: Partial<Contexte> = {}, programme: Programme = PROGRAMME) => {
	const { annee, plan } = an(cle);
	return journee(programme, {
		jour: annee.find((x) => x.date === date)!,
		pratiques: plan,
		corps,
		profil: PROFIL,
		examenActif: true,
		...extra
	});
};
/** Tout ce qui doit une phrase : lignes, pages facultatives, lectures, prières insérées, annotations du plan. */
const presents = (jr: Journee) =>
	new Set([
		...[...jr.lignes, ...jr.proposees, ...jr.lectures].flatMap((h) => [h.id, ...h.invites, ...h.sections.map((s) => s.origine)]),
		...jr.lignes.flatMap((l) => l.annotations.map((a) => a.source))
	]);
const phrase = (date: string, id: string, cle?: string) => {
	const jr = calculer(date, cle);
	const trouve = Object.keys(jr.pourquoi).find((k) => k === id || (k.startsWith('plan:') && cleDuPlan(k) === id));
	return trouve ? jr.pourquoi[trouve].texte : undefined;
};
const INTERDIT = /[{}_]|§|\bdocs\b|\.(md|json|ts)\b|SPEC|audit|arbitrage|prog:|lec:|plan:|\bD\d\b|undefined|\bde les?\b/iu;
const PROMESSE = /indulgence|promesse|promet|gagne|obtien|plénière|sauvé|prescri|obligatoire(?!\.)/iu;

describe('pourquoi : toute l’année 2026-2027', () => {
	const vus = new Set<string>();
	it('chaque ligne de chaque jour a une phrase et une source, sans renvoi interne ni repère vide', () => {
		const fautes: string[] = [];
		for (const [date, reponses] of [undefined, ...REPONSES].flatMap((r) => CALENDRIER.map((j) => [j.date, r] as const))) {
			const jr = calculer(date, undefined, { reponses });
			for (const id of presents(jr)) {
				vus.add(id.startsWith('plan:') ? cleDuPlan(id) : id);
				const p = jr.pourquoi[id];
				if (!p?.texte || !p.source) fautes.push(`${date} ${id} : rien`);
				else if (INTERDIT.test(p.texte + p.source)) fautes.push(`${date} ${id} : ${p.texte} (${p.source})`);
				else if (!/^\p{Lu}.*\.$/u.test(p.texte) || /\s{2}|\.\.| ;$|^ ;/u.test(p.texte + p.source))
					fautes.push(`${date} ${id} : ${p.texte}`);
				else if (PROMESSE.test(p.texte)) fautes.push(`${date} ${id} : promesse, ${p.texte}`);
				else if (/est au plan de l’année/u.test(p.texte)) fautes.push(`${date} ${id} : phrase de secours`);
			}
			expect(Object.keys(jr.pourquoi).sort(), date).toEqual([...presents(jr)].sort());
		}
		expect(fautes).toEqual([]);
	}, 120_000);
	it('toutes les entrées et toutes les pratiques du plan ont été vues dans l’année, sauf la neuvaine des années paires', () => {
		const attendues = [...PROGRAMME.entrees.map((e) => e.id), ...Object.keys(PROGRAMME.plan)];
		expect(attendues.filter((x) => !vus.has(x))).toEqual(['neuvaine-a-s-joseph']);
		expect(phrase('2028-03-13', 'neuvaine-a-s-joseph', '2027-2028')).toBe(
			'Quatrième jour de la neuvaine à saint Joseph : ses sept Douleurs et Allégresses.'
		);
	});
	it('chaque cas déclaré sert au moins un jour des années calculées', () => {
		// un cas qui ne vaut jamais serait une phrase que personne n'a relue ; seuls restent les replis nommés ici (rang dépassé,
		// fête empêchée, jour hors calendrier)
		const rendues = new Set<string>();
		for (const f of readdirSync('../data/calendar').filter((x) => /^\d{4}-\d{4}\.json$/.test(x)))
			for (const { date } of an(f.replace('.json', '')).annee)
				for (const p of Object.values(calculer(date, f.replace('.json', '')).pourquoi)) rendues.add(p.texte);
		for (const reponses of REPONSES)
			for (const { date } of CALENDRIER)
				for (const p of Object.values(calculer(date, undefined, { reponses }).pourquoi)) rendues.add(p.texte);
		const toutes = [...rendues].join('\n');
		const fixe = (t: string) => t.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0];
		const jamais = [
			...PROGRAMME.entrees.flatMap((e) => e.motif?.pourquoi ?? []),
			...Object.values(PROGRAMME.plan).flatMap((r) => r.pourquoi ?? [])
		]
			.map((c) => c.texte)
			.filter((t) => !toutes.includes(fixe(t)));
		expect(jamais).toEqual([
			'Prière pour le Patronage de saint Joseph, après le triduum.',
			'L’office de ce jour, au calendrier.',
			'Le 24 mars est le jour de saint Gabriel archange.',
			'Le 15 septembre est le jour des sept Douleurs de la sainte Vierge.'
		]);
	}, 300_000);
});

describe('pourquoi : la règle vraiment active', () => {
	it('compte les jours des neuvaines, des dimanches et du mois', () => {
		expect(phrase('2027-03-12', 'prog:neuvaine-saint-joseph-montreal')).toBe(
			'Troisième jour de la neuvaine à saint Joseph, avant sa fête du 19 mars.'
		);
		expect(phrase('2027-08-08', 'prog:cinq-dimanches-berchmans')).toMatch(/^Cinquième des cinq dimanches/);
		expect(phrase('2027-03-31', 'prog:mois-saint-joseph')).toBe('Trente-et-unième jour du mois de saint Joseph.');
		expect(phrase('2027-05-06', 'prog:neuvaine-saint-esprit')).toMatch(/^Première méditation sur dix/);
		expect(rangDu({ jours_semaine: [1] }, { date: '2027-03-15' })).toBeUndefined();
	});
	it('le 24 mars 2027 est le mercredi saint : l’Église n’y fête pas saint Gabriel', () => {
		expect(phrase('2027-03-24', 'priere-a-s-gabriel')).toBe(
			'Le 24 mars est le jour de saint Gabriel archange ; cette année, l’office du jour est : Mercredi saint.'
		);
		expect(phrase('2028-03-24', 'priere-a-s-gabriel', '2027-2028')).toBe('Aujourd’hui, l’Église fête saint Gabriel archange.');
	});
	it('l’Annonciation déplacée est dite à son jour', () => {
		expect(phrase('2027-03-27', 'prog:neuvaine-annonciation')).toBe(
			'Premier jour de la neuvaine de l’Annonciation, fêtée cette année le 5 avril.'
		);
	});
	it('« l’Église fête » ne se dit que si l’office du jour est bien celui de la fête', () => {
		for (const { date, office } of CALENDRIER)
			for (const [id, p] of Object.entries(calculer(date).pourquoi)) {
				const m = /l’Église fête (?:le |la |les )?(?:saints? |saintes? )?(?:Très )?(?:Saint )?([\p{L}]+)/u.exec(p.texte);
				if (m) expect(office.toLowerCase(), `${date} ${id} : ${p.texte}`).toContain(m[1] === 'Christ' ? 'christ' : m[1].toLowerCase());
			}
	}, 120_000);
	it('nomme la litanie de la semaine et les saints Auxiliaires du moment', () => {
		const jr = calculer('2027-07-19');
		expect(jr.pourquoi['prog:neuvaine-saints-auxiliaires'].texte).toBe(
			'Neuvième jour de la neuvaine à sainte Marguerite, avant le 20 juillet, son jour au calendrier. ' +
				'Quatrième jour de la neuvaine à saint Christophe, avant le 25 juillet, son jour au calendrier. ' +
				'Deuxième jour de la neuvaine à saint Pantaléon, avant le 27 juillet, son jour au calendrier.'
		);
		const samedi = phrase('2027-01-03', 'prog:devotion-dimanche');
		expect(samedi).toBe('Le dimanche est donné à la très sainte Trinité.');
		// les litanies du jour se disent à la fin du chapelet (décision du 26 déc.), et il dit pourquoi celles-là
		expect(phrase('2027-01-03', 'prog:chapelet')).toBe(
			'Le dimanche, vous méditez les mystères glorieux, selon la coutume. À la fin, en janvier, les litanies du saint Nom de Jésus.'
		);
	});
	it('l’examen particulier ne nomme pas le défaut ; la formule du cordon est dite composée', () => {
		expect(phrase('2027-01-05', 'prog:examen-particulier')).toBe(
			'Vous avez choisi un examen particulier : résolution au lever, compte à midi et le soir.'
		);
		expect(phrase('2027-01-06', 'prog:devotion-mercredi')).toContain('une formule composée pour l’application');
	});
});

describe('pourquoi : ce que l’utilisateur a changé', () => {
	const modifieLe = '2026-12-25T10:00:00Z';
	it('jours changés, prière ajoutée', () => {
		const livree = PROGRAMME.entrees.find((e) => e.id === 'prog:supplique-medaille-miraculeuse')!;
		const jr = calculer('2027-01-05', undefined, {
			reglages: [
				{ id: livree.id, quand: { jours_semaine: [2] }, modifieLe },
				{ id: 'prog:brigitte', duree: 12, modifieLe },
				{
					id: 'perso:essai',
					modifieLe,
					entree: {
						id: 'perso:essai',
						titre: 'Essai',
						revision: 1,
						source: '',
						page: { moment: 'soir', ordre: 1, sections: [{ texte: 'x' }] }
					}
				}
			]
		});
		expect(jr.pourquoi[livree.id]).toEqual({ texte: 'Vous avez choisi ces jours.', source: 'Votre choix' });
		expect(jr.pourquoi['perso:essai'].texte).toBe('Vous l’avez ajoutée vous-même.');
		// une durée réglée ne change pas les jours : la phrase livrée reste
		expect(jr.pourquoi['prog:brigitte'].texte).toMatch(/^Chaque jour, pour méditer/);
	});
	it('entrée remplacée avant l’arrivée des phrases : la phrase livrée, si les jours sont les mêmes', () => {
		const livree = PROGRAMME.entrees.find((e) => e.id === 'prog:devotion-mardi')!;
		const entree = { ...livree, titre: 'Mon mardi', motif: undefined };
		const jr = calculer('2027-01-05', undefined, { reglages: [{ id: livree.id, entree, modifieLe }] });
		expect(jr.pourquoi[livree.id].texte).toMatch(/^Le mardi est donné aux saints Anges et à la sainte Face\./);
	});
	it('pratique du plan : mêmes jours, la phrase ; jours changés ou pratique personnelle, le choix', () => {
		const p = PLAN.find((x) => cleDuPlan(x.id) === 'veni-creator')!;
		const original = JSON.stringify({ id: p.id, regle: p.regle });
		const avec = (x: Pratique, date = '2027-05-16') => calculer(date, undefined, { pratiques: [x] }).pourquoi[x.id]?.texte;
		expect(avec({ ...p, original })).toBe('C’est la Pentecôte : l’hymne au Saint-Esprit.');
		expect(avec({ ...p, original, regle: { genre: 'fixe', mois: 1, jour: 5 } }, '2027-01-05')).toBe('Vous avez choisi ces jours.');
		expect(avec({ ...p, id: 'moi', origine: 'personnel', textes: ['jardin:veni-creator-spiritus'] })).toBe(
			'Vous l’avez ajoutée vous-même.'
		);
	});
	it('ne change ni les lignes ni leur ordre : la phrase décrit la journée', () => {
		const nu: Programme = {
			...PROGRAMME,
			entrees: PROGRAMME.entrees.map((e) => ({ ...e, motif: undefined })),
			plan: Object.fromEntries(Object.entries(PROGRAMME.plan).map(([k, r]) => [k, { ...r, pourquoi: undefined }])) as Programme['plan']
		};
		for (const date of ['2026-12-25', '2027-03-12', '2027-08-07', '2027-11-01'])
			expect(calculer(date, undefined, {}, nu).lignes).toEqual(calculer(date).lignes);
	});
});

describe('pourquoi : premiers vendredis et samedis après la série comptée (28 déc. 2026)', () => {
	it('sans rang, la phrase du mois', () => {
		expect(phrase('2027-09-03', 'premier-vendredi-du-mois')).toBe('Premier vendredi du mois, en l’honneur du Sacré-Cœur.');
		expect(phrase('2027-05-01', 'premier-samedi-du-mois')).toBe('Premier samedi du mois, en l’honneur du Cœur immaculé de Marie.');
		expect(phrase('2028-12-01', 'premier-vendredi-du-mois', '2027-2028')).toBe('Premier vendredi du mois, en l’honneur du Sacré-Cœur.');
	});
});
