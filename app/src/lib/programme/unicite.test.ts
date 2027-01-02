/**
 * Garantie d'unicité (SPEC § 11, principe 1) : sur toute l'année liturgique 2026-2027, aucun texte ne paraît deux fois
 * dans une journée, ni en entier ni contenu dans un autre ; chaque identifiant existe ; chaque ancre se trouve dans
 * son texte.
 */
import { describe, expect, it } from 'vitest';
import { CHOIX, cleDuChoix } from '../choix.ts';
import { texteDeLaJournee } from './bilan.ts';
import { journee, repetee } from './journee.ts';
import { couper, extraire, fragments, normaliser, partIncluse } from './texte.ts';
import { candidats, sectionsDuProgramme } from './inventaire.ts';
import type { Journee, Section } from './types.ts';
import { CALENDRIER, calendrierDe, corps, PLAN, planDe, PROGRAMME, TEXTES } from './donnees-de-test.ts';

const toutesLesSections = sectionsDuProgramme(PROGRAMME);

const FORMULES = PROGRAMME.formules.map(normaliser);

describe('données du programme', () => {
	it('chaque identifiant de texte existe', () => {
		const manquants: string[] = [];
		for (const { ou, s } of toutesLesSections) {
			const c = 'texte' in s ? s.texte : 'notice' in s ? s.notice : null;
			if (c) for (const id of candidats(c)) if (!TEXTES.has(id)) manquants.push(`${ou} → ${id}`);
		}
		for (const e of PROGRAMME.entrees) for (const id of e.explication ?? []) if (!TEXTES.has(id)) manquants.push(`${e.id} → ${id}`);
		expect(manquants).toEqual([]);
	});

	it('chaque ancre se trouve dans son texte, et une page coupée se recompose à l’identique', () => {
		const fautes: string[] = [];
		for (const { ou, s } of toutesLesSections) {
			if (!('texte' in s) && !('notice' in s)) continue;
			const c = 'texte' in s ? s.texte : s.notice;
			for (const id of candidats(c)) {
				const t = corps(id);
				if (!t) continue;
				if (s.extrait && !s.extrait.rang_du_jour && extraire(t, s.extrait) === null) fautes.push(`${ou} : extrait absent de ${id}`);
				if (s.extrait?.rang_du_jour && extraire(t, s.extrait, 1) === null) fautes.push(`${ou} : pas de 1er jour dans ${id}`);
				if ('coupures' in s && s.coupures) {
					const m = couper(t, s.coupures);
					if (!m) {
						fautes.push(`${ou} : coupure impossible dans ${id}`);
						continue;
					}
					const recompose = m
						.filter((x) => !x.vide)
						.map((x) => extraire(t, x.extrait))
						.join('\n\n');
					if (normaliser(recompose) !== normaliser(t)) fautes.push(`${ou} : ${id} ne se recompose pas`);
				}
			}
		}
		expect(fautes).toEqual([]);
	});

	it('chaque invité a un hôte déclaré qui porte le point demandé', () => {
		const fautes: string[] = [];
		const points = (sections: Section[]) =>
			sections.flatMap((s) => ('point' in s ? [s.point] : 'coupures' in s && s.coupures ? s.coupures.map((c) => c.point) : []));
		for (const e of PROGRAMME.entrees)
			for (const i of e.insertions ?? []) {
				const h = PROGRAMME.entrees.find((x) => x.id === i.hote);
				const p = points([...(h?.page?.sections ?? []), ...(h?.lecture?.sections ?? [])]);
				if (!p.includes(i.point)) fautes.push(`${e.id} → ${i.hote}:${i.point}`);
			}
		for (const [cle, r] of Object.entries(PROGRAMME.plan))
			if ('annote' in r && !PROGRAMME.entrees.some((e) => e.id === r.annote)) fautes.push(`plan:${cle} → ${r.annote}`);
		expect(fautes).toEqual([]);
	});

	it('chaque pratique du plan importé a sa règle dans le programme', () => {
		const sans = PLAN.map((p) => p.id.replace(/^plan:(\d{4}:)?/, '')).filter((c) => !(c in PROGRAMME.plan));
		expect(sans).toEqual([]);
	});
});

// ------------------------------------------------------------------ l'année entière

/** Contenu réel de chaque section du jour, pour chercher un texte contenu dans un autre. */
const cache = new Map<string, Set<string>>();
function fragmentsDe(id: string, extrait: Parameters<typeof extraire>[1], rang = 0): Set<string> {
	const cle = `${id}|${JSON.stringify(extrait ?? null)}|${rang}`;
	let f = cache.get(cle);
	if (!f) {
		const t = corps(id);
		f = fragments(t ? (extraire(t, extrait, rang) ?? '') : '', FORMULES);
		cache.set(cle, f);
	}
	return f;
}

/**
 * Part d'un texte contenue dans un autre. Les deux mêmes textes se rencontrent des centaines de jours : chaque couple n'est
 * compté qu'une fois (`fragmentsDe` rend toujours le même ensemble pour le même extrait).
 */
const parts = new WeakMap<Set<string>, WeakMap<Set<string>, number>>();
function partDe(a: Set<string>, b: Set<string>): number {
	let deA = parts.get(a);
	if (!deA) parts.set(a, (deA = new WeakMap()));
	let part = deA.get(b);
	if (part === undefined) deA.set(b, (part = partIncluse(a, b)));
	return part;
}

// un baptême fictif au 8 décembre : la neuvaine des quatorze saints Auxiliaires (ancre du profil) entre dans l'année
// et recouvre les neuvaines de l'Immaculée Conception, du premier vendredi et de sainte Barbe
const PROFIL = { bapteme: '12-08' };
const JOURS = CALENDRIER.map((j) => journee(PROGRAMME, { jour: j, pratiques: PLAN, corps, profil: PROFIL }));

describe(`unicité sur ${CALENDRIER.length} jours (${CALENDRIER[0].date} → ${CALENDRIER.at(-1)!.date})`, () => {
	it('aucun texte apporté par deux entrées le même jour (garde jamais déclenchée)', () => {
		const conflits = JOURS.flatMap((j) => j.conflits.map((c) => `${j.date} ${c.texte} : ${c.garde} et ${c.retire}`));
		expect(conflits).toEqual([]);
		// seules exceptions : les répétitions déclarées dans programme.json (décision, raison, source)
		const doubles = JOURS.flatMap((j) =>
			[...j.textes]
				.filter(([t, o]) => o.length > 1 && !o.every((x) => o.every((y) => x === y || repetee(PROGRAMME, t, x, y))))
				.map(([t, o]) => `${j.date} ${t} : ${o.join(', ')}`)
		);
		expect(doubles).toEqual([]);
	});

	/** `avec` : seulement les couples où paraît l'une de ces entrées. */
	const inclusions = (jours: Journee[], avec?: Set<string>) => {
		const inclus = new Set<string>();
		// Fragments mis en cache : le calcul est quadratique et passait la limite de 5 s quand la suite tourne en parallèle.
		const cache = new Map<string, ReturnType<typeof fragmentsDe>>();
		const frag = (s: (typeof JOURS)[number]['lignes'][number]['sections'][number]) => {
			const cle = `${s.texte}|${JSON.stringify(s.extrait ?? null)}|${s.rang ?? ''}`;
			let f = cache.get(cle);
			if (!f) cache.set(cle, (f = fragmentsDe(s.texte!, s.extrait, s.rang)));
			return f;
		};
		for (const j of jours) {
			const sections = [...j.lignes, ...j.lectures].flatMap((l) => l.sections.filter((s) => s.texte && s.genre === 'texte'));
			for (const a of sections)
				for (const b of sections) {
					if (a === b || a.origine === b.origine) continue;
					if (avec && !avec.has(a.origine) && !avec.has(b.origine)) continue;
					// répétition déclarée : le même texte, ou une invocation que l'autre entrée porte dans une plus longue prière
					if (repetee(PROGRAMME, a.texte!, a.origine, b.origine)) continue;
					const fa = frag(a);
					if (fa.size < 2) continue;
					const part = partDe(fa, frag(b));
					if (part >= 1 / 3) inclus.add(`${a.texte} (${a.origine}) ⊂ ${b.texte} (${b.origine}) : ${Math.round(part * 100)} %`);
				}
		}
		return [...inclus];
	};
	it('aucun texte du jour n’est contenu dans un autre texte du même jour', () => {
		expect(inclusions(JOURS)).toEqual([]);
	}, 30_000);

	// questionnaire pour tous (janvier 2027) : chaque prière qu'on ajoute soi-même, seule puis avec toutes les autres et les confréries
	const ajoutees = CHOIX.filter((c) => c.ajoutee).map((c) => cleDuChoix(c.id));
	const NOUVELLES = new Set([
		...CHOIX.filter((c) => c.ajoutee).flatMap((c) => c.entrees),
		'prog:offrande-apostolat',
		'prog:douze-pater',
		'prog:heure-de-garde'
	]);
	const CONFRERIES = ['apostolat-de-la-priere', 'confrerie-du-rosaire', 'tiers-ordre-saint-francois', 'garde-d-honneur'];
	it.each([...[...ajoutees, ...CONFRERIES].map((k) => [k, [k]] as const), ['toutes ensemble', [...ajoutees, ...CONFRERIES]] as const])(
		'%s : ni doublon, ni texte contenu dans un autre',
		(_nom, cles) => {
			const reponses = Object.fromEntries(cles.map((k) => [k, 'oui']));
			const jours = CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps, profil: PROFIL, reponses }));
			expect(jours.flatMap((j) => j.conflits.map((c) => `${j.date} ${c.texte} : ${c.garde} et ${c.retire}`))).toEqual([]);
			expect(inclusions(jours, NOUVELLES)).toEqual([]);
		},
		60_000
	);

	it('l’heure sainte, chaque jeudi : aucun de ses textes n’est déjà dans la journée, ni contenu dans un autre', () => {
		const avecElle = JOURS.map((j) => ({ ...j, lignes: [...j.lignes, ...j.proposees] }));
		for (const j of avecElle)
			for (const l of j.proposees)
				for (const s of l.sections) if (s.genre === 'texte') expect(j.textes.has(s.texte!), `${j.date} ${s.texte}`).toBe(false);
		expect(inclusions(avecElle)).toEqual([]);
	}, 30_000);

	// cérémonies du baptême suppléées (décision du 26 déc.) : chaque jour de l'année pris tour à tour pour l'anniversaire, puis
	// pour le jour du mois ; dimanches, 31 décembre, neuvaine de la Toussaint et Christ-Roi compris. Dates toutes fictives.
	const enCeJour = (profil: (mmjj: string) => Record<string, string>) =>
		CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps, profil: profil(jour.date.slice(5)) }));
	const moisSuivant = (mmjj: string) => `${mmjj.startsWith('07') ? '08' : '07'}${mmjj.slice(2)}`;
	it.each([
		['anniversaire, quel qu’en soit le jour', 'prog:ceremonies-bapteme-anniversaire', (d: string) => ({ 'ceremonies-bapteme': d })],
		[
			'anniversaire le même jour que celui du baptême',
			'prog:ceremonies-bapteme-anniversaire',
			(d: string) => ({ 'ceremonies-bapteme': d, bapteme: d })
		],
		['jour du mois, quel qu’il soit', 'prog:ceremonies-bapteme-mois', (d: string) => ({ 'ceremonies-bapteme': moisSuivant(d) })]
	])(
		'cérémonies du baptême, %s : ni doublon, ni texte contenu dans un autre',
		(_nom, id, profil) => {
			const jours = enCeJour(profil as (d: string) => Record<string, string>);
			for (const j of jours) {
				const ids = j.lignes.map((l) => l.id).filter((x) => x.startsWith('prog:ceremonies-bapteme'));
				expect(ids, j.date).toEqual([id]);
				if (id.endsWith('anniversaire')) {
					// les litanies des saints et le Te Deum sont dits ce jour-là, une seule fois chacun
					expect(j.textes.get('paroissien:litanies-des-saints')?.length, j.date).toBe(1);
					expect(j.textes.get('paroissien:te-deum'), j.date).toEqual([id]);
				}
				// le chapelet garde sa litanie du jour
				const chapelet = j.lignes.find((l) => l.id === 'prog:chapelet')!;
				expect(chapelet.sections.filter((s) => s.texte && /litanies/.test(s.texte)).length, j.date).toBe(1);
			}
			expect(jours.flatMap((j) => j.conflits.map((c) => `${j.date} ${c.texte} : ${c.garde} et ${c.retire}`))).toEqual([]);
			expect(inclusions(jours)).toEqual([]);
		},
		60_000
	);

	// « Vos réponses » (lots 2 et 3) : chaque profil de réponses, avec les dates du profil aux jours chargés. La courte prière
	// à saint Michel du soir est un autre texte que le chapelet de saint Michel du mardi : rien à déclarer dans `repetitions`.
	it.each([
		[
			'tout « oui »',
			{
				'scapulaire-carmel': 'impose',
				'carmel-office': 'chapelet',
				'scapulaire-saint-michel': 'oui',
				'medaille-miraculeuse': 'oui',
				'cordon-saint-joseph': 'oui'
			}
		],
		[
			'porté sans imposition, le reste « non »',
			{ 'scapulaire-carmel': 'porte', 'scapulaire-saint-michel': 'non', 'medaille-miraculeuse': 'non', 'cordon-saint-joseph': 'non' }
		],
		['scapulaire de saint Michel seul', { 'scapulaire-saint-michel': 'oui' }],
		['chapelet selon le temps et le jour', { 'chapelet-selon-le-temps': 'oui' }]
	])(
		'avec les réponses, %s : ni doublon, ni texte contenu dans un autre',
		(_nom, reponses) => {
			for (const profil of [
				PROFIL,
				{ bapteme: '09-29', 'ceremonies-bapteme': '07-16' },
				{ bapteme: '05-08', 'ceremonies-bapteme': '09-15' }
			]) {
				const jours = CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps, profil, reponses }));
				expect(jours.flatMap((j) => j.conflits.map((c) => `${j.date} ${c.texte} : ${c.garde} et ${c.retire}`))).toEqual([]);
				const doubles = jours.flatMap((j) =>
					[...j.textes]
						.filter(([t, o]) => o.length > 1 && !o.every((x) => o.every((y) => x === y || repetee(PROGRAMME, t, x, y))))
						.map(([t, o]) => `${j.date} ${t} : ${o.join(', ')}`)
				);
				expect(doubles).toEqual([]);
				expect(inclusions(jours)).toEqual([]);
			}
		},
		180_000
	);

	it('2028-2029, autre année où l’Annonciation est transférée (9 avril) : ni doublon, ni texte contenu dans un autre', () => {
		const annee = calendrierDe('2028-2029');
		const plan = planDe(annee);
		const jours = annee.map((jour) => journee(PROGRAMME, { jour, pratiques: plan, corps }));
		expect(jours.flatMap((j) => j.conflits.map((c) => `${j.date} ${c.texte}`))).toEqual([]);
		expect(inclusions(jours)).toEqual([]);
	}, 30_000);

	it('2027-2031 : ni doublon ; litanies du vendredi et du samedi, à tour de rôle sans se répéter deux semaines de suite', () => {
		const PAIRES: Record<number, string[]> = {
			5: ['beringer:litanies-sacre-coeur', 'lefebvre1870:litanies-de-la-passion'],
			6: ['jardin:litanies-de-notre-dame-des-sept-douleurs', 'lefebvre1870:litanies-notre-dame-des-sept-douleurs']
		};
		for (const a of ['2027-2028', '2028-2029', '2029-2030', '2030-2031']) {
			const annee = calendrierDe(a);
			const plan = planDe(annee);
			const jours = annee.map((jour) => ({ jour, j: journee(PROGRAMME, { jour, pratiques: plan, corps }) }));
			expect(jours.flatMap(({ j }) => j.conflits.map((c) => `${j.date} ${c.texte}`))).toEqual([]);
			for (const k of [5, 6]) {
				// hors des fêtes et du temps pascal, qui ont leurs litanies (coherence.test.ts)
				const dites = jours
					.filter(
						({ jour }) => new Date(jour.date + 'T12:00:00').getDay() === k && jour.temps !== 'Temps pascal' && jour.rang !== '1re cl.'
					)
					.map(({ j }) => ({ date: j.date, t: PAIRES[k].find((t) => j.textes.get(t)?.includes('prog:chapelet')) }))
					.filter((x) => x.t);
				expect(dites.length, a).toBeGreaterThan(25);
				dites.slice(1).forEach((x, i) => {
					const semaines = Math.round((Date.parse(x.date) - Date.parse(dites[i].date)) / 6048e5);
					expect(x.t === dites[i].t, x.date).toBe(semaines % 2 === 0);
				});
			}
		}
	}, 60_000);

	it('chaque jour a sa prière du matin, son chapelet, sa prière du soir, la litanie du jour au chapelet et celle de la sainte Vierge à la petite couronne', () => {
		const LITANIES = /litanies/;
		// décision de l'utilisateur du 27 nov. : les litanies de S. François-Xavier s'ajoutent, dans sa neuvaine, à celle du jour
		// décision du 24 déc. : les litanies de l'humilité, un jour sur deux, à la prière du matin
		// décision du 26 déc. : celles de la sainte Vierge chaque jour, à la petite couronne
		const LORETTE = 'paroissien:litanies-sainte-vierge';
		const AJOUTEES = new Set([LORETTE, 'xavier1880:litanies-saint-francois-xavier', 'sylvain1873:litanies-de-l-humilite']);
		const SEPT_DOULEURS = ['jardin:litanies-de-notre-dame-des-sept-douleurs', 'lefebvre1870:litanies-notre-dame-des-sept-douleurs'];
		const samedis: [string, string][] = [];
		for (const j of JOURS) {
			const ids = j.lignes.map((l) => l.id);
			expect(ids, j.date).toEqual(expect.arrayContaining(['prog:priere-du-matin', 'prog:chapelet', 'prog:priere-du-soir', 'prog:angelus']));
			// les litanies d'une neuvaine du plan s'ajoutent à celle du jour : on ne compte que le programme ;
			// celles d'une neuvaine du programme aussi, quand l'utilisateur l'a décidé (AJOUTEES)
			const litanies = [...j.textes]
				.filter(([t, o]) => LITANIES.test(t) && !AJOUTEES.has(t) && o.some((x) => x.startsWith('prog:')))
				.map(([t]) => t);
			expect(litanies.length, `${j.date} : ${litanies.join(', ')}`).toBe(1);
			expect(j.textes.get(litanies[0]), j.date).toEqual(['prog:chapelet']);
			expect(j.textes.get(LORETTE), j.date).toEqual(['prog:petite-couronne']);
			expect(ids.indexOf('prog:petite-couronne'), j.date).toBe(ids.indexOf('prog:chapelet') + 1);
			// samedi : Notre-Dame des Sept Douleurs (26 déc.), sauf au temps pascal et dans l'octave de Noël (31 déc., « la fête
			// l'emporte, le temps donne le ton » : coherence.test.ts)
			const j1 = CALENDRIER.find((x) => x.date === j.date)!;
			const joie = j1.temps === 'Temps pascal' || ['12-26', '01-01'].includes(j.date.slice(5)) || j1.rang === '1re cl.';
			if (new Date(j.date + 'T12:00:00').getDay() === 6 && (!joie || j1.office === 'Samedi saint'))
				expect(SEPT_DOULEURS, j.date).toContain(litanies[0]);
			if (SEPT_DOULEURS.includes(litanies[0]) && new Date(j.date + 'T12:00:00').getDay() === 6) samedis.push([j.date, litanies[0]]);
		}
		// une semaine sur deux, l'une puis l'autre (31 déc., choix 48) : deux samedis de suite de la même année liturgique diffèrent
		expect(samedis.length).toBeGreaterThan(30);
		samedis.slice(1).forEach(([date, texte], i) => {
			const [avant, precedent] = samedis[i];
			const semaines = Math.round((Date.parse(date) - Date.parse(avant)) / 6048e5);
			expect(texte === precedent, date).toBe(semaines % 2 === 0);
		});
	});

	it('répétitions déclarées, justifiées : trois Ave de saint Alphonse (2 déc.), l’invocation du soir le jeudi (31 déc.)', () => {
		expect(PROGRAMME.repetitions?.map((r) => r.texte)).toEqual([
			'beringer:trois-ave-immaculee-conception',
			'thesaurisons:jac-85',
			'beringer:douze-pater-tiers-ordre' // seulement les noms des trois prières
		]);
		for (const r of PROGRAMME.repetitions ?? []) {
			expect(TEXTES.has(r.texte), r.texte).toBe(true);
			expect(r.entrees.length).toBeGreaterThan(1);
			for (const e of r.entrees)
				expect(
					PROGRAMME.entrees.some((x) => x.id === e),
					e
				).toBe(true);
			expect(r.raison.length > 20 && r.source.length > 10, r.texte).toBe(true);
		}
		for (const j of JOURS)
			expect(j.textes.get('beringer:trois-ave-immaculee-conception'), j.date).toEqual(['prog:priere-du-matin', 'prog:priere-du-soir']);
	});

	it('« Jésus, doux et humble de cœur » : une fois chaque soir, avant le Sub tuum ; ailleurs, seulement dans l’heure sainte', () => {
		const JESU = 'thesaurisons:jac-85';
		const dite = / jesus doux et humble de coeur rendez mon coeur semblable au votre /g;
		for (const j of JOURS) {
			expect(j.textes.get(JESU), j.date).toEqual(['prog:jesus-doux-et-humble']);
			const soir = j.lignes.find((l) => l.id === 'prog:priere-du-soir')!.sections.filter((s) => s.texte);
			expect(soir.at(-2)?.texte, j.date).toBe(JESU);
			expect(texteDeLaJournee([...j.lignes, ...j.lectures], corps).match(dite)?.length, j.date).toBe(1);
			// le jeudi, à chacun des mystères dits dans l'heure sainte : c'est la répétition déclarée
			for (const p of j.proposees) expect(texteDeLaJournee([p], corps).match(dite), j.date).not.toBeNull();
		}
	}, 30_000);

	it('renvois déclarés : la prière visée existe ; le soir, « psaume De profundis » renvoie au De profundis (décision du 2 déc.)', () => {
		for (const r of PROGRAMME.renvois ?? []) {
			expect(TEXTES.has(r.texte), r.texte).toBe(true);
			expect(r.expressions.length && r.source.length > 10, r.texte).toBeTruthy();
		}
		const r = PROGRAMME.renvois?.find((x) => x.texte === 'paroissien:de-profundis');
		expect(r).toBeDefined();
		// chaque soir sauf le lundi, la prière du jour pour les âmes (Beringer n° 615) finit par « psaume De profundis »
		for (const j of JOURS) {
			const soir = j.lignes.find((l) => l.id === 'prog:priere-du-soir')!;
			const dit = soir.sections.some((s) => s.texte && r!.expressions.some((e) => (corps(s.texte!) ?? '').includes(e)));
			expect(dit, j.date).toBe(new Date(j.date + 'T12:00:00').getDay() !== 1);
		}
	});

	it('neuvaine de S. François-Xavier : ses litanies s’ajoutent à celle du jour, qui reste (décision du 27 nov.)', () => {
		const LITANIES = /litanies/;
		const jours = JOURS.filter((j) => j.textes.has('xavier1880:litanies-saint-francois-xavier'));
		expect(jours.map((j) => j.date)).toEqual([
			'2027-03-04',
			'2027-03-05',
			'2027-03-06',
			'2027-03-07',
			'2027-03-08',
			'2027-03-09',
			'2027-03-10',
			'2027-03-11',
			'2027-03-12'
		]);
		for (const j of jours) {
			const autres = [...j.textes].filter(
				([t, o]) => LITANIES.test(t) && t !== 'xavier1880:litanies-saint-francois-xavier' && o.some((x) => x === 'prog:chapelet')
			);
			expect(autres.length, j.date).toBe(1);
			expect(j.textes.get('xavier1880:litanies-saint-francois-xavier'), j.date).toEqual(['prog:neuvaine-saint-francois-xavier']);
		}
	});
});
