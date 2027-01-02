import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	anneesDuParcours,
	choisir,
	choisirAvecMois,
	cleDuMois,
	clesDuJour,
	entreesDuJour,
	estOrdinaire,
	moisDuLivre,
	propresDuJour,
	ORIGINE_DU_PARCOURS,
	rangParcours,
	ordreDeLecture,
	recueilDuMois,
	refsDuJour,
	type Recueil
} from './meditations.ts';

const r: Recueil = {
	id: 'x',
	titre: '',
	auteur: '',
	editions: {},
	provenance: '',
	entrees: [
		{ cle: 'T:Adv1-5', titre: 'Règne de Jésus-Christ en nous', tome: 1, page: 18, corps: '' },
		{ cle: 'D:12-08', titre: 'Immaculée Conception', tome: 1, page: 409, corps: '' },
		{ cle: 'T:Adv2-2', titre: 'Décret du mode', tome: 1, page: 30, corps: '' },
		{ cle: 'F:sacre-coeur', titre: 'Première méditation', tome: 2, page: 397, corps: '' },
		{ cle: 'F:sacre-coeur', titre: 'Deuxième méditation', tome: 2, page: 401, corps: '' }
	]
};

describe('méditation du jour', () => {
	it('prend le jour du temporal', () => {
		expect(entreesDuJour(r, '2026-12-04', { tempora: 'Adv1-5' }).map((e) => e.page)).toEqual([18]);
	});
	it('préfère la date fixe à la férie', () => {
		expect(entreesDuJour(r, '2026-12-08', { tempora: 'Adv2-2' }).map((e) => e.page)).toEqual([409]);
	});
	it('donne toutes les méditations d’une fête qui en a plusieurs', () => {
		expect(entreesDuJour(r, '2027-06-04', { tempora: 'Pent02-5' }).length).toBe(2);
	});
	it('jours ordinaires : parcours de Chaignon dans l’ordre ; dimanches et temps forts : Hamon', () => {
		const ch: Recueil = {
			...r,
			id: 'chaignon',
			entrees: [
				{ cle: 'S:1', titre: 'La fin de l’homme', tome: 1, page: 0, corps: '' },
				{ cle: 'S:2', titre: 'Les créatures', tome: 1, page: 0, corps: '' }
			]
		};
		const ham: Recueil = {
			...r,
			entrees: [
				{ cle: 'T:Pent13-2', titre: 'H', tome: 2, page: 1, corps: '' },
				{ cle: 'T:Pent13-0', titre: 'Dim', tome: 2, page: 1, corps: '' }
			]
		};
		const annee = [
			{ date: '2027-08-15', tempora: 'Pent13-0' },
			{ date: '2027-08-16', tempora: 'Pent13-1' },
			{ date: '2027-08-17', tempora: 'Pent13-2' },
			{ date: '2027-08-18', tempora: 'Pent13-3' }
		];
		const mardi = choisir('2027-08-17', { tempora: 'Pent13-2' }, annee, ham, ch);
		expect(mardi[0].entree.titre).toBe('Les créatures');
		expect(mardi.map((x) => x.entree.titre)).toContain('H');
		expect(choisir('2027-08-15', { tempora: 'Pent13-0' }, annee, ham, ch)[0].entree.titre).toBe('Dim');
		expect(rangParcours('2027-08-18', annee, ham, ch)).toBe(1);
	});
	it('compte les dimanches d’octobre', () => {
		expect(clesDuJour('2027-10-03', { tempora: 'Pent19-0' })[0]).toBe('O:10-1');
		expect(clesDuJour('2027-10-17', { tempora: 'Pent21-0' })[0]).toBe('O:10-3');
	});
	it('une fête reportée amène sa lecture, devant celle de la date', () => {
		const le = (date: string, f: string) => clesDuJour(date, { tempora: 'Pasc1-1', fichier_divinum_officium: f });
		expect(le('2027-04-05', 'Sancti/03-25')).toEqual(['D:03-25', 'D:04-05', 'T:Pasc1-1']);
		expect(le('2027-03-25', 'Sancti/03-25')).toEqual(['D:03-25', 'T:Pasc1-1']);
		// la Vierge Reine (1954) : au 31 mai, les livres ont sainte Angèle
		expect(le('2027-06-05', 'Sancti/05-31')).toEqual(['D:06-05', 'T:Pasc1-1']);
	});
});

describe('Palatin 1877, exercices pour le mois des morts (relus sur l’image)', () => {
	it('un jour par entrée, J:1… dans l’ordre, chacun avec considérations, prière et exemple', async () => {
		const { readFileSync } = await import('node:fs');
		const p = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-purgatoire-palatin.json', import.meta.url), 'utf-8')) as Recueil;
		expect(p.entrees.length).toBe(30);
		p.entrees.forEach((e, k) => {
			expect(e.cle).toBe(`J:${k + 1}`);
			if (e.cle !== 'J:30') expect(e.corps, e.cle ?? '').toMatch(/### Considérations/);
			expect(e.corps, e.cle ?? '').toMatch(/### (Prière|Pratique)/);
			expect(e.corps, e.cle ?? '').toMatch(/### Exemple/);
			expect(e.corps, e.cle ?? '').not.toMatch(/⟦|MOIS DES MORTS/);
		});
	});
	it('chaque jour de novembre 2027 a son entrée, commence à son numéro ou à son titre, sans reste de lecture machine ni alinéa répété', () => {
		const p = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-purgatoire-palatin.json', import.meta.url), 'utf-8')) as Recueil;
		const vus = new Set<string>();
		p.entrees.forEach((e, k) => {
			const date = `2027-11-${String(k + 1).padStart(2, '0')}`;
			expect(choisirAvecMois(date, null, [], null, null, p), date).toEqual([{ recueil: p, entree: e }]);
			if (k) expect(e.page, e.cle ?? '').toBeGreaterThan(p.entrees[k - 1].page);
			expect(e.corps, e.cle ?? '').toMatch(k === 29 ? /^En ce dernier jour du mois/ : /^(#### [IV]+\.\n\n)?### Considérations\n\n/);
			expect(`${e.titre}\n${e.corps}`, e.cle ?? '').not.toMatch(/\[\[|[|^~_■<>]|'|\p{Ll}-\n|(^|[ \n])(À|à) (mon|ma) (Dieu|Jésus|Mère),/u);
			for (const a of e.corps.split('\n\n').filter((x) => x.length > 200)) {
				expect(vus.has(a), `${e.cle} ${a.slice(0, 60)}`).toBe(false);
				vus.add(a);
			}
		});
	});
});

describe('Palatin 1877, 16 novembre : l’alinéa que l’imprimeur a composé deux fois (décision du 30 déc. 2026)', () => {
	it('ne se lit qu’une fois, dans son meilleur état ; l’autre est noté en entier', () => {
		const p = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-purgatoire-palatin.json', import.meta.url), 'utf-8')) as {
			entrees: (Recueil['entrees'][number] & { note_interne?: string })[];
		};
		const { corps, note_interne } = p.entrees[15];
		expect(corps.split('Oh ! mon cœur serait-il assez froid').length).toBe(2);
		expect(corps).toContain('à si juste titre ma commisération ? rien que je ne sois capable de faire');
		expect(corps).toContain('par ma tendre mère, la sainte Église.\n\nVotre sainte Église m’enseigne');
		expect(note_interne).toContain('à si juste titre commisération ? rien qus je ne sois capable de faire');
		expect(note_interne).toContain('la sainte Eglise. »');
	});
});

describe('Berlioux 1888, mois des âmes du Purgatoire (relu en entier sur l’image)', () => {
	const berlioux = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-purgatoire.json', import.meta.url), 'utf-8')) as Recueil;
	it('chaque jour de novembre 2028 a son entrée, dans l’ordre du livre', () => {
		expect(berlioux.entrees.length).toBe(30);
		berlioux.entrees.forEach((e, k) => {
			const date = `2028-11-${String(k + 1).padStart(2, '0')}`;
			expect(e.cle).toBe(`J:${k + 1}`);
			expect(choisirAvecMois(date, null, [], null, null, berlioux), date).toEqual([{ recueil: berlioux, entree: e }]);
			if (k) expect(e.page, e.cle ?? '').toBeGreaterThan(berlioux.entrees[k - 1].page);
		});
	});
	it('chaque jour commence à son sujet, avec deux points, un exemple et une prière ; ni reste de lecture machine, ni alinéa répété', () => {
		const vus = new Set<string>();
		for (const e of berlioux.entrees) {
			const [debut] = e.corps.split('\n\nPREMIER POINT. — ');
			const sujet = (e.titre ?? '').split(' — ')[1];
			if (sujet) expect(debut, e.cle ?? '').toContain(`${sujet}.\n\n`);
			expect(debut, e.cle ?? '').toMatch(/(^|\n\n)1° .+\n\n2° .+$/);
			for (const x of ['\n\nDEUXIÈME POINT. — ', '\n\nEXEMPLE.\n\n', '\n\nPRIÈRE.\n\n'])
				expect(e.corps.split(x).length, `${e.cle} ${x}`).toBe(2);
			expect(`${e.titre}\n${e.corps}`, e.cle ?? '').not.toMatch(/\[\[|[|^~_■<>]|'|\p{Ll}-[\n ]/u);
			for (const x of e.corps.split('\n\n').filter((s) => s.length > 200)) {
				expect(vus.has(x), `${e.cle} ${x.slice(0, 60)}`).toBe(false);
				vus.add(x);
			}
		}
	});
});

describe('Lefebvre 1890, mois de saint Joseph (relu en entier sur l’image)', () => {
	const joseph = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-joseph.json', import.meta.url), 'utf-8')) as Recueil;
	it('chaque jour de mars a exactement son entrée, dans l’ordre du livre', () => {
		expect(joseph.entrees.length).toBe(31);
		joseph.entrees.forEach((e, k) => {
			const date = `2027-03-${String(k + 1).padStart(2, '0')}`;
			expect(recueilDuMois(date)).toBe('mois-joseph');
			expect(choisirAvecMois(date, null, [], null, null, joseph), date).toEqual([{ recueil: joseph, entree: e }]);
			expect(e.cle).toBe(`J:${k + 1}`);
			if (k) expect(e.page, e.cle ?? '').toBeGreaterThan(joseph.entrees[k - 1].page);
		});
	});
	it('les jours 9, 18 et 24 commencent à leur titre ; ni repère de page, ni titre courant, ni reste de lecture machine', () => {
		const corps = (n: number) => joseph.entrees[n - 1].corps;
		expect(corps(9)).toMatch(/^\[r\]— Troisième vertu —\[\/r\]\n\n\*Vir obediens loquetur victoriam\.\*/);
		expect(corps(8)).not.toContain('Vir obediens loquetur');
		expect(corps(18)).toMatch(/^\*Qui se humiliat, exaltabitur\.\*/);
		expect(corps(17)).not.toContain('exaltabitur');
		expect(corps(24)).toMatch(/^\*Adjutor meus et liberator meus es tu !\*/);
		expect(corps(23)).not.toContain('Adjutor meus et liberator');
		const vus = new Set<string>();
		for (const e of joseph.entrees) {
			expect(e.corps, e.cle ?? '').not.toMatch(/\[\[|\bJOUR\.|[|^~_■]|'|\p{Ll}-\n/u);
			// aucun alinéa répété d'un jour à l'autre (les jours 28 et 29 ont la même épigraphe dans le livre)
			for (const a of e.corps.split('\n\n').filter((x) => x.length > 200)) {
				expect(vus.has(a), `${e.cle} ${a.slice(0, 60)}`).toBe(false);
				vus.add(a);
			}
		}
	});
});

describe('Lefebvre 1888, mois de Marie (relu en entier sur l’image)', () => {
	const marie = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-marie.json', import.meta.url), 'utf-8')) as Recueil;
	it('chaque jour de mai a exactement son entrée, dans l’ordre du livre', () => {
		marie.entrees.slice(0, 31).forEach((e, k) => {
			const date = `2027-05-${String(k + 1).padStart(2, '0')}`;
			expect(recueilDuMois(date)).toBe('mois-marie');
			expect(choisirAvecMois(date, null, [], null, null, marie), date).toEqual([{ recueil: marie, entree: e }]);
			expect(e.cle).toBe(`J:${k + 1}`);
			if (k) expect(e.page, e.cle ?? '').toBeGreaterThan(marie.entrees[k - 1].page);
		});
	});
	it('« Le 30 avril », ajouté, est au dernier rang du fichier et se lit avant le premier jour', () => {
		// Les corrections de l'utilisateur tiennent au rang : aucun jour déjà livré ne change de place.
		expect(marie.entrees.map((e) => e.cle)).toEqual([...Array.from({ length: 31 }, (_, k) => `J:${k + 1}`), 'J:0']);
		const lus = ordreDeLecture(marie.entrees).map((i) => marie.entrees[i]);
		expect(lus.map((e) => e.cle)).toEqual(Array.from({ length: 32 }, (_, k) => `J:${k}`));
		expect(lus.map((e) => e.page)).toEqual([...new Set(lus.map((e) => e.page))].sort((a, b) => a - b));
		const { titre, corps, page } = lus[0];
		expect([titre, page]).toEqual(['Le 30 avril — Ouverture du mois de Marie', 13]);
		expect(corps).toMatch(
			/^\*Mensis iste vobis\.{4} primus erit in mensibus anni\.\*\n\nCe mois sera pour vous le premier des mois de l’année\./
		);
		expect(corps).toMatch(/agréable à son Cœur Immaculé\.\n\nSancta Maria,\n\nSancta Dei Genitrix,\n\nOra pro nobis\.$/);
	});
	it('le 30 avril, l’ouverture passe en tête et rien de ce que le jour propose ne disparaît (2027-2030)', () => {
		type J = { date: string; tempora: string | null; est_fete_sanctorale: boolean };
		const lire = <T>(p: string) => JSON.parse(readFileSync(new URL(`../../../data/${p}`, import.meta.url), 'utf-8')) as T;
		const ha = lire<Recueil>('recueils/hamon.json');
		const ch = lire<Recueil>('recueils/chaignon.json');
		for (const a of [2027, 2028, 2029, 2030]) {
			const annee = lire<J[]>(`calendar/${a - 1}-${a}.json`);
			const jour = annee.find((j) => j.date === `${a}-04-30`)!;
			expect(recueilDuMois(jour.date)).toBe('mois-marie');
			const sans = choisir(jour.date, jour, annee, ha, ch);
			const avec = choisirAvecMois(jour.date, jour, annee, ha, ch, marie);
			expect(avec, jour.date).toEqual([{ recueil: marie, entree: marie.entrees[31] }, ...sans]);
			expect(avec).toEqual(choisirAvecMois(jour.date, jour, annee, ha, ch, marie));
			expect(new Set(avec.map((x) => x.entree.corps)).size, jour.date).toBe(avec.length);
			// la veille n'a pas de livre du mois ; le 1er mai est au premier jour, le 30 mai au trentième
			expect(recueilDuMois(`${a}-04-29`)).toBeUndefined();
			for (const [d, cle] of [
				['05-01', 'J:1'],
				['05-30', 'J:30']
			])
				expect(choisirAvecMois(`${a}-${d}`, null, [], null, null, marie).map((x) => x.entree.cle)).toEqual([cle]);
		}
	});
	it('le 30 avril : un recueil de l’utilisateur pour avril garde son trentième jour ; sans ouverture au fichier, rien d’un autre jour', () => {
		const avril: Recueil = { ...marie, id: 'recueil-de-l-utilisateur' };
		expect(choisirAvecMois('2027-04-30', null, [], null, null, avril).map((x) => x.entree.cle)).toEqual(['J:30']);
		const ancien: Recueil = { ...marie, entrees: marie.entrees.slice(0, 31) };
		expect(choisirAvecMois('2027-04-30', null, [], null, null, ancien)).toEqual([]);
		expect([moisDuLivre('2027-04-29'), moisDuLivre('2027-04-30'), moisDuLivre('2027-05-30')]).toEqual([4, 5, 5]);
		expect(cleDuMois('2027-04-30', 'mois-marie')).toBe('J:0');
	});
	it('chaque jour commence à son titre : l’épigraphe latine du livre, en tête ou sous le titre à plusieurs lignes', () => {
		// Premiers mots de l'épigraphe de chaque jour, lus sur l'image.
		const debuts = [
			'Noli metuere, non',
			'Puer natus est',
			'Et ego, in',
			'Unam petii a',
			'Ecce Virgo concipiet',
			'Missus est angelus',
			'Exsurgens autem Maria',
			'Expectans expectavi Dominum',
			'Et peperit filium',
			'Transeamus usque Bethleem',
			'Et intrantes domum',
			'Ecce angelus Domini',
			'Et postquam impleti',
			'Remansit puer Jesus',
			'Et descendit cum',
			'Nonne hic est',
			'Et Jesus proficiebat',
			'Nuptiae factae sunt',
			'Beatus venter qui',
			'O vos omnes',
			'Stabant juxta crucem',
			'Fasciculus myrrhae, dilectus',
			'Ego derelicta sum',
			'Dominare nostri, tu',
			'Secundum multitudinem dolorum',
			'Non relinquam vos',
			'Spiritus sanctus superveniet',
			'Non morieris, non',
			'Non dabis sanctum',
			'Quae est ista',
			'Qui me invenerit',
			'Mensis iste vobis'
		];
		marie.entrees.forEach((e, k) => {
			const [tete, suite] = e.corps.split('\n\n');
			const epigraphe = tete.startsWith('[r]') ? suite : tete;
			expect(epigraphe, e.cle ?? '').toMatch(/^\*.+\*$/);
			expect(epigraphe.startsWith(`*${debuts[k]}`), `${e.cle} ${epigraphe}`).toBe(true);
			// ni à la fin du jour d'avant
			if (k) expect(marie.entrees[k - 1].corps.split('\n\n').slice(-6).join(' '), e.cle ?? '').not.toContain(debuts[k]);
		});
	});
	it('ni repère de page, ni titre courant, ni reste de lecture machine, ni alinéa répété', () => {
		const vus = new Set<string>();
		for (const e of marie.entrees) {
			expect(e.corps, e.cle ?? '').not.toMatch(/\[\[|\bJOUR\.|[|^~_■]|'|\p{Ll}-\n/u);
			for (const a of e.corps.split('\n\n').filter((x) => x.length > 200)) {
				expect(vus.has(a), `${e.cle} ${a.slice(0, 60)}`).toBe(false);
				vus.add(a);
			}
		}
	});
});

describe('novembre : Berlioux et Palatin alternent d’une année civile à l’autre (décision du 3 déc. 2026)', () => {
	it('années paires Berlioux, impaires Palatin, tout le mois ; les autres mois inchangés', () => {
		for (const j of ['01', '15', '27', '30']) {
			expect(recueilDuMois(`2026-11-${j}`)).toBe('mois-purgatoire');
			expect(recueilDuMois(`2027-11-${j}`)).toBe('mois-purgatoire-palatin');
			expect(recueilDuMois(`2028-11-${j}`)).toBe('mois-purgatoire');
		}
		expect(recueilDuMois('2027-05-03')).toBe('mois-marie');
		expect(recueilDuMois('2027-12-03')).toBeUndefined();
	});
});

describe('leçons du Bréviaire (engine/recueils/breviaire.py)', () => {
	const { entrees } = JSON.parse(readFileSync(new URL('../../../data/recueils/breviaire.json', import.meta.url), 'utf-8')) as {
		entrees: { cle: string; titre: string; titre_la?: string; corps: string; latin?: string }[];
	};
	it('aucun code du fichier d’origine ne reste dans un titre ou une leçon', () => {
		// en-têtes de section, conditions de rubriques, renvois, suites de ligne, champs du calendrier
		const code = /\[(?!\/?r\]|de l’Église\])|\((sed |nisi )?(rubrica|communi) |^\(|@|~|;;|\bs\/.*\/|^[!$&_]|<\w/m;
		for (const e of entrees) for (const t of [e.titre, e.corps, e.titre_la, e.latin]) expect(t ?? '', e.cle).not.toMatch(code);
	});
	it('chaque leçon une fois, dans l’édition des rubriques de 1911', () => {
		for (const e of entrees)
			for (const t of [e.corps, e.latin ?? '']) {
				const titres = t.match(/^## .*$/gm) ?? [];
				expect(new Set(titres).size, e.cle).toBe(titres.length);
			}
		const thomas = entrees.find((e) => e.cle === 'O:Sancti/03-07')!;
		expect(thomas.corps.match(/^## .*$/gm)).toEqual(['## Leçon IV', '## Leçon V', '## Leçon VI']);
		expect(thomas.corps).toContain('Léon XIII');
		expect(entrees.find((e) => e.cle === 'O:Sancti/01-03')!.titre).toBe('Octave de saint Jean, Apôtre et Évangéliste');
	});
});

describe('Chaignon : chaque méditation de l’année liturgique au jour de son titre imprimé (2026-2030)', () => {
	type J = { date: string; tempora: string | null; est_fete_sanctorale: boolean; office: string; fichier_divinum_officium: string | null };
	const lire = <T>(p: string) => JSON.parse(readFileSync(new URL(`../../../data/${p}`, import.meta.url), 'utf-8')) as T;
	const ch = lire<Omit<Recueil, 'entrees'> & { entrees: (Recueil['entrees'][number] & { numero: string })[] }>('recueils/chaignon.json');
	const jours = [2025, 2026, 2027, 2028, 2029, 2030]
		.flatMap((a) => lire<J[]>(`calendar/${a}-${a + 1}.json`))
		.filter((j) => j.date >= '2026-01-01' && j.date <= '2030-12-31');
	const de = (j: J) => (propresDuJour(ch, j.date, j) as (typeof ch.entrees)[number][]).map((e) => e.numero);
	const jour = (d: string) => jours.find((j) => j.date === d)!;
	/** Numéro imprimé du dimanche après la Pentecôte (1 = Trinité) → méditation. Chaignon n'en a pas pour les 4e et 6e. */
	const DIMANCHES: Record<number, string> = Object.fromEntries(
		'LXXIX LXXXIII XC - XCII - XCIV XCV XCVI XCVII XCVIII XCIX C CI CII CIII CIV CV CVI CVII CVIII CIX CX CXI'
			.split(' ')
			.map((n, i) => [i + 1, n])
	);
	it('chaque dimanche après la Pentecôte a la sienne, une seule fois dans l’année', () => {
		for (let a = 2026; a <= 2030; a++) {
			const vus = new Map<string, number>();
			for (const j of jours.filter((x) => x.date.startsWith(`${a}`))) {
				for (const n of de(j)) vus.set(n, (vus.get(n) ?? 0) + 1);
				const m = /^Pent(\d\d)-0$/.exec(j.tempora ?? '');
				if (!m) continue;
				const n = DIMANCHES[Number(m[1])];
				const attendu = de(j).filter((x) => Object.values(DIMANCHES).includes(x));
				expect(attendu, j.date).toEqual(n === '-' ? [] : [n]);
				if (n !== '-' && !j.est_fete_sanctorale) expect(de(j)[0], j.date).toBe(n);
			}
			// une fête reportée a la sienne deux fois : en second à sa date, en tête au jour où elle se célèbre
			const dates = jours
				.filter((x) => x.date.startsWith(`${a}`))
				.map((x) => [x.date.slice(5), /^Sancti\/(\d\d-\d\d)$/.exec(x.fichier_divinum_officium ?? '')?.[1]])
				.flatMap(([date, md]) => (md && md !== date ? [`D:${md}`] : []));
			const reportees = ch.entrees.filter((e) => dates.includes(e.cle ?? '')).map((e) => e.numero);
			for (const [n, x] of vus) expect(x, `${a} ${n}`).toBe(reportees.includes(n) ? 2 : 1);
		}
	});
	it('fin du temps après la Pentecôte : le jugement universel au dernier dimanche ; dimanches repris de l’Épiphanie sans méditation', () => {
		const derniers = { 2026: '11-22', 2027: '11-21', 2028: '11-26', 2029: '11-25', 2030: '11-24' };
		for (const [a, d] of Object.entries(derniers)) {
			if (!jour(`${a}-${d}`)) throw new Error(`${a}-${d}`);
			expect(de(jour(`${a}-${d}`)), a).toEqual(['CXI']);
		}
		for (const d of ['2026-11-08', '2026-11-15', '2027-10-31', '2027-11-07', '2027-11-14', '2028-11-19'])
			expect(de(jour(d)), d).toEqual([]);
	});
	it('la Pentecôte n’a que la sienne ; Fête-Dieu, octave et Sacré-Cœur à leur jour', () => {
		expect(de(jour('2027-05-16'))).toEqual(['LXIX']);
		expect(['24', '27', '28', '29', '30', '31'].map((d) => de(jour(`2027-05-${d}`)).join())).toEqual([
			'',
			'LXXX',
			'LXXXI',
			'LXXXII',
			'LXXXIII',
			'LXXXIV'
		]);
		expect(['01', '02', '03', '04', '05', '06'].map((d) => de(jour(`2027-06-${d}`)).join())).toEqual([
			'LXXXV',
			'LXXXVI',
			'LXXXVII',
			'LXXXVIII',
			'LXXXIX',
			'XC'
		]);
	});
	it('une date fixe ne cache pas l’office du temps ; une fête qui l’emporte passe devant', () => {
		expect(de(jour('2026-07-19'))).toEqual(['XCV', 'CXIX']);
		expect(de(jour('2027-02-10'))).toEqual(['XXXIV', 'LXXII']);
		expect(de(jour('2027-08-15'))).toEqual(['CXXII', 'C']);
	});
	it('les entrées sans jour imprimé (L:) ne sortent jamais ; toute autre clé sort', () => {
		// Par clé : le numéro imprimé se répète d'une partie du livre à l'autre.
		const sorties = new Set(jours.flatMap((j) => propresDuJour(ch, j.date, j).map((e) => e.cle)));
		for (const e of ch.entrees.filter((x) => !x.cle!.startsWith('S:')))
			expect(sorties.has(e.cle), `${e.cle} ${e.numero}`).toBe(!e.cle!.startsWith('L:'));
	});
	it('le parcours S: suit la table des matières des deux tomes, sans trou (106 méditations)', () => {
		// Pages relevées sur l'image des tables : t. I, p. 481-492 ; t. II, p. 553-560.
		const table: [number, string][] = [
			[
				1,
				'1 8 15 21 25 31 39 45 51 58 65 71 78 84 92 99 107 114 121 129 135 142 148 154 161 168 174 180 186 192 199 207 212 218 225 231 239 246 253 259 267 274 280 287 296 306 312 320 328 333 340 346 353 361 365'
			],
			[1, '377 384 392 398 404 409 416 423 429 435 442 448 453'],
			[
				2,
				'1 7 13 20 27 33 38 43 49 55 60 67 72 76 83 89 96 103 110 117 123 130 138 146 153 158 166 174 180 188 194 200 209 213 219 227 236 244'
			]
		];
		const attendu = table.flatMap(([tome, pages]) => pages.split(' ').map((page) => `${tome} ${page}`));
		const suite = ch.entrees.filter((e) => e.cle!.startsWith('S:')).sort((a, b) => Number(a.cle!.slice(2)) - Number(b.cle!.slice(2)));
		expect(suite.map((e) => e.cle)).toEqual(attendu.map((_, i) => `S:${i + 1}`));
		expect(suite.map((e) => `${e.tome} ${e.page}`)).toEqual(attendu);
		for (const e of suite) expect(e.corps.length, e.cle!).toBeGreaterThan(2000);
	});
	it('les clés sont uniques parmi L: et S:, et les rangs (corrections de l’utilisateur) inchangés', () => {
		const libres = ch.entrees.map((e) => e.cle!).filter((c) => /^[LS]:/.test(c));
		expect(new Set(libres).size).toBe(libres.length);
		expect(ch.entrees.length).toBe(241);
		expect([96, 100, 215, 216, 226, 230, 236, 239].map((i) => ch.entrees[i].numero)).toEqual([
			'I',
			'V',
			'CXXXIII',
			'LVIII',
			'XIX',
			'XXXVI',
			'Méthode',
			'XLVII'
		]);
	});
});

describe('ordre des méditations du jour : celle de l’office d’abord (2026-2030)', () => {
	type J = { date: string; tempora: string | null; est_fete_sanctorale: boolean };
	const lire = <T>(p: string) => JSON.parse(readFileSync(new URL(`../../../data/${p}`, import.meta.url), 'utf-8')) as T;
	const ha = { ...lire<Recueil>('recueils/hamon.json'), id: 'hamon' };
	const ch = { ...lire<Recueil>('recueils/chaignon.json'), id: 'chaignon' };
	const annees = [2025, 2026, 2027, 2028, 2029, 2030].map((a) => lire<J[]>(`calendar/${a}-${a + 1}.json`));
	// les jours à lire pour chaque année, comme sur la page (anneesDuParcours)
	const pour = new Map(annees.map((an, i) => [an, anneesDuParcours(2025 + i).flatMap((a) => annees[a - 2025])]));
	const jours = annees
		.flatMap((an) => an.map((j) => ({ j, an: pour.get(an)! })))
		.filter(({ j }) => j.date >= '2026-01-01' && j.date <= '2030-12-31');
	const cles = ({ j, an }: (typeof jours)[number]) => choisir(j.date, j, an, ha, ch).map((x) => `${x.recueil.id} ${x.entree.cle}`);
	const le = (d: string) => cles(jours.find(({ j }) => j.date === d)!);

	it('Fête-Dieu et octave : la méditation du jour, puis celle du parcours', () => {
		for (const x of jours.filter(({ j }) => /^Pent0(1-[456]|2-[1234])$/.test(j.tempora ?? ''))) {
			if (x.j.est_fete_sanctorale && ch.entrees.some((e) => e.cle === `D:${x.j.date.slice(5)}`)) continue;
			const c = cles(x).filter((k) => k.startsWith('chaignon'));
			expect(c[0], x.j.date).toBe(`chaignon T:${x.j.tempora}`);
			// le mois consacré met le parcours en pause : celle qui attend reste au choix, en dernier
			expect(c.at(-1), x.j.date).toMatch(/^chaignon S:/);
		}
		expect(le('2027-05-27')[0]).toBe('chaignon T:Pent01-4');
	});
	it('chaque jour ordinaire garde une méditation du parcours, la sienne ou celle qui attend', () => {
		for (const x of jours) {
			const s = cles(x).filter((k) => k.startsWith('chaignon S:'));
			const n = rangParcours(x.j.date, x.an, ha, ch);
			expect(s, x.j.date).toEqual(estOrdinaire(x.j.date, x.j) ? [`chaignon S:${n}`] : []);
		}
	});
	it('parcours de Chaignon : d’une année à l’autre, sans saut ni redite, en pause pendant les mois consacrés (31 déc. 2026)', () => {
		const T = ch.entrees.filter((e) => e.cle?.startsWith('S:')).length;
		expect(T).toBe(106);
		const enTete = jours
			.filter(({ j }) => j.date >= ORIGINE_DU_PARCOURS && !recueilDuMois(j.date))
			.map((x) => ({ date: x.j.date, cle: cles(x)[0] }))
			.filter((x) => x.cle?.startsWith('chaignon S:'));
		// une après l'autre, de la première à la dernière, puis de nouveau la première
		enTete.forEach((x, i) => expect(x.cle, x.date).toBe(`chaignon S:${(i % T) + 1}`));
		// les 106 passent en tête avant la fin d'août 2028, et au moins trois fois en quatre ans
		expect(new Set(enTete.filter((x) => x.date <= '2028-08-31').map((x) => x.cle)).size).toBe(T);
		expect(enTete.length).toBeGreaterThanOrEqual(3 * T);
		// pendant un mois consacré, le rang ne bouge pas, et la méditation qui attend est la première d'après
		const rang = (d: string) => rangParcours(d, jours.find(({ j }) => j.date === d)!.an, ha, ch);
		expect(rang('2027-06-14')).toBe(rang('2027-07-30'));
		expect(enTete.find((x) => x.date > '2027-07-31')!.cle).toBe(`chaignon S:${rang('2027-07-30')}`);
		// jamais en tête pendant ces mois-là, même sans le livre du mois (masqué par l'utilisateur)
		for (const x of jours.filter(({ j }) => j.date >= ORIGINE_DU_PARCOURS && recueilDuMois(j.date)))
			expect(cles(x)[0] ?? '', x.j.date).not.toMatch(/^chaignon S:/);
	});
	it('calendrier non lu : aucune méditation du parcours, plutôt qu’une fausse', () => {
		const { j } = jours.find((x) => x.j.date === '2027-08-16')!;
		expect(choisir(j.date, j, [], ha, ch).every((x) => !x.entree.cle?.startsWith('S:'))).toBe(true);
	});
	it('chaque dimanche a sa méditation de Hamon, en tête quand l’office est du dimanche', () => {
		const t = new Set(ha.entrees.map((e) => e.cle));
		for (const x of jours.filter(({ j }) => /-0$/.test(j.tempora ?? '') && t.has(`T:${j.tempora}`))) {
			const c = cles(x);
			expect(c, x.j.date).toContain(`hamon T:${x.j.tempora}`);
			if (!x.j.est_fete_sanctorale) expect(c[0], x.j.date).toMatch(/^hamon [TO]:/);
		}
		expect(le('2026-07-19')[0]).toBe('hamon T:Pent08-0');
		expect(le('2027-08-15').slice(0, 2)).toEqual(['hamon D:08-15', 'chaignon D:08-15']);
	});
	it('rien ne se répète dans une même journée', () => {
		for (const { j, an } of jours) {
			const c = choisir(j.date, j, an, ha, ch);
			expect(new Set(c.map((x) => x.entree.corps)).size, j.date).toBe(c.length);
		}
	});
});

describe('Guéranger : la lecture de l’office d’abord, aucune cachée (2026-2030)', () => {
	type J = { date: string; tempora: string | null; est_fete_sanctorale: boolean; fichier_divinum_officium: string | null };
	const lire = <T>(p: string) => JSON.parse(readFileSync(new URL(`../../../data/${p}`, import.meta.url), 'utf-8')) as T;
	const { index } = lire<{ index: Record<string, [number, number][]> }>('recueils/gueranger/index.json');
	const jours = [2025, 2026, 2027, 2028, 2029, 2030]
		.flatMap((a) => lire<J[]>(`calendar/${a}-${a + 1}.json`))
		.filter((j) => j.date >= '2026-01-01' && j.date <= '2030-12-31');
	it('le temporal et la date fixe sont tous deux donnés, celui de l’office en tête, sans répétition', () => {
		let deux = 0;
		for (const j of jours) {
			const r = refsDuJour(index, j.date, j).map(String);
			const fixe = (index[`D:${j.date.slice(5)}`] ?? []).map(String);
			const temps = (index[`T:${j.tempora}`] ?? []).map(String);
			for (const x of [...fixe, ...temps]) expect(r, j.date).toContain(x);
			expect(new Set(r).size, j.date).toBe(r.length);
			if (fixe.length && temps.length) {
				deux++;
				// fête reportée : la sienne, puis celle de la date (la Vierge Reine, de 1954, n'en a pas)
				const md = /^Sancti\/(\d\d-\d\d)$/.exec(j.fichier_divinum_officium ?? '')?.[1];
				const deLaFete = md && md !== '05-31' ? index[`D:${md}`]?.map(String) : undefined;
				expect(r[0], j.date).toBe((j.est_fete_sanctorale ? (deLaFete ?? fixe) : temps)[0]);
			}
		}
		expect(deux).toBeGreaterThan(0);
	});
});

describe('Lefebvre 1869, mois du Sacré-Cœur (relu en entier sur l’image)', () => {
	const juin = JSON.parse(readFileSync(new URL('../../../data/recueils/mois-sacre-coeur.json', import.meta.url), 'utf-8')) as Recueil;
	const ordre = ordreDeLecture(juin.entrees);
	it('chaque jour de juin a exactement son entrée ; le 23, ajouté, est au dernier rang', () => {
		expect(juin.entrees.length).toBe(30);
		for (let n = 1; n <= 30; n++) {
			const date = `2027-06-${String(n).padStart(2, '0')}`;
			expect(recueilDuMois(date)).toBe('mois-sacre-coeur');
			expect(juin.entrees.filter((e) => e.cle === `J:${n}`).length, date).toBe(1);
			expect(choisirAvecMois(date, null, [], null, null, juin)[0].entree.cle).toBe(`J:${n}`);
		}
		// Les corrections de l'utilisateur tiennent au rang : aucun jour déjà livré ne change de place.
		expect(juin.entrees.map((e) => e.cle)).toEqual(
			[...Array.from({ length: 30 }, (_, k) => k + 1).filter((n) => n !== 23), 23].map((n) => `J:${n}`)
		);
	});
	it('la lecture suit l’ordre du livre : 22, 23, 24', () => {
		expect(ordre.map((i) => juin.entrees[i].cle)).toEqual(Array.from({ length: 30 }, (_, k) => `J:${k + 1}`));
		const pages = ordre.map((i) => juin.entrees[i].page);
		expect(pages).toEqual([...new Set(pages)].sort((a, b) => a - b));
	});
	it('un recueil sans jours du mois garde l’ordre du fichier', () => {
		expect(ordreDeLecture([{ cle: 'T:Adv1-0' }, { cle: null }, { cle: 'J:1' }])).toEqual([0, 1, 2]);
	});
	it('chaque jour commence à son titre : l’épigraphe latine du livre suit les rubriques de tête', () => {
		// Premiers mots de l'épigraphe de chaque jour, lus sur l'image.
		const debuts = [
			'Dabo eis Cor, ut',
			'Dabo eis Cor... et',
			'Proposito sibi gaudio sustinuit',
			'Proposito sibi gaudio sustinuit',
			'Plectentes coronam de spinis',
			'Unus militum latus ejus',
			'Hic est qui venit',
			'Ignem veni mittere in',
			'Zelus domus tuæ comedit',
			'Erunt oculi mei et',
			'Et lacrymatus est Jesus',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Ex abundantia Cordis os',
			'Dedi Cor meum in',
			'Discite a me quia',
			'Pertransiit bene faciendo',
			'Dilexit me, et tradidit',
			'Dedit semetipsum pro nobis',
			'Dolor meus super dolorem',
			'Tristitia mihi magna est',
			'Saturabitur opprobriis',
			'Majorem hac dilectionem nemo',
			'Abyssus abyssum invocat',
			'Præbe, fili mi, Cor',
			'Invenisti Cor ejus fidele'
		];
		ordre.forEach((i, k) => {
			const e = juin.entrees[i];
			const epigraphe = e.corps.split('\n\n').find((x) => !x.startsWith('[r]'))!;
			expect(epigraphe, e.cle ?? '').toMatch(/^\*.+\*$/);
			expect(epigraphe.startsWith(`*${debuts[k]}`), `${e.cle} ${epigraphe}`).toBe(true);
			const suite = juin.entrees[ordre[k + 1]]?.titre.split(' — ')[1];
			if (suite) expect(e.corps.slice(-600).toUpperCase(), e.cle ?? '').not.toContain(suite.toUpperCase());
		});
	});
	it('ni repère de page, ni titre courant, ni reste de lecture machine, ni alinéa répété', () => {
		const vus = new Set<string>();
		for (const e of juin.entrees) {
			expect(e.corps, e.cle ?? '').not.toMatch(/\[\[|\bJOUR\.|[|^~_■]|'|\p{Ll}-\n|\n> /u);
			for (const a of e.corps.split('\n\n').filter((x) => x.length > 200)) {
				expect(vus.has(a), `${e.cle} ${a.slice(0, 60)}`).toBe(false);
				vus.add(a);
			}
		}
	});
});
