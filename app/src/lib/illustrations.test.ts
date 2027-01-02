// Illustrations : chaque œuvre a son fichier et son crédit, chaque jour a une image, et un saint n'a jamais celle d'un homonyme.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { lireRef, type Livre } from './ecriture.ts';
import { LIVRES } from './livres-bible.ts';
import { dimensionsEffectives } from './dimensions.ts';
import { CLASSEMENTS, PLAN, TEXTES } from './programme/donnees-de-test.ts';
import { HEURES_CANONIALES } from './programme/heures.ts';
import {
	choisir,
	gravureDuJour,
	illustrationDeLEcran,
	illustrationDePage,
	illustrationDuJour,
	illustrationDuMois,
	illustrationDuSaint,
	oeuvreDeLecture,
	oeuvreDeLHeure,
	oeuvreDePriere,
	oeuvresDuJour,
	pourLeBreviaire,
	selonDirection,
	sujetsDeLaDevotion,
	sujetsDeLaFete,
	sujetsDeLaPriere,
	sujetsDeLaSomme,
	sujetsDuJour,
	sujetsDuPassage,
	sujetsDuRecueil,
	type DonneesIllustrations,
	type Ecran
} from './illustrations.ts';

const racine = join(import.meta.dirname, '..', '..', '..');
const lire = <T>(...c: string[]) => JSON.parse(readFileSync(join(racine, 'data', ...c), 'utf-8')) as T;
const livrees = lire<DonneesIllustrations>('programme', 'illustrations.json');
const d = selonDirection(livrees, 'latine');
const enCouleur = [...d.oeuvres, ...d.grecques, ...d.francaises];
const toutes = [...enCouleur, ...d.gravures];
const programme = lire<{
	plan: Record<string, unknown>;
	entrees: { id: string; titres?: { titre: string }[]; page?: { sous_titre?: { valeurs?: string[] } } }[];
}>('programme', 'programme.json');
const jours = readdirSync(join(racine, 'data', 'calendar')).flatMap((f) => lire<Jour[]>('calendar', f));
const joursDeFrance = readdirSync(join(racine, 'data', 'calendar-france')).flatMap((f) =>
	Object.entries(lire<{ jours: Record<string, Partial<Jour>> }>('calendar-france', f).jours).map(([date, j]) => ({ ...j, date }) as Jour)
);
const fichiers = join(racine, 'app', 'static', 'illustrations');
const grands = join(racine, 'app', 'static', 'oeuvres');

describe('œuvres', () => {
	it('chacune a son fichier, ses dimensions, son musée et sa notice ; aucun fichier orphelin', () => {
		for (const o of toutes) {
			expect(existsSync(join(fichiers, `${o.id}.webp`)), o.id).toBe(true);
			expect(o.l * o.h, o.id).toBeGreaterThan(0);
			for (const c of [o.titre, o.auteur, o.date, o.musee, o.inventaire, o.licence]) expect(c, o.id).toBeTruthy();
			if (o.genre === 'gravure') expect(o.page, o.id).toBe('https://archive.org/details/bnf-bpt6k10443187');
			else
				expect(o.page, o.id).toMatch(
					/^https:\/\/(clevelandart\.org|www\.artic\.edu|www\.nga\.gov|www\.getty\.edu|www\.metmuseum\.org|artgallery\.yale\.edu|art\.thewalters\.org|id\.rijksmuseum\.nl|www\.slam\.org|musees-reims\.fr|zbiory\.mnk\.pl|commons\.wikimedia\.org|www\.navigart\.fr|www\.petitpalais\.paris\.fr)\//
				);
		}
		expect(new Set(toutes.map((o) => o.id)).size).toBe(toutes.length);
		expect(readdirSync(fichiers).length).toBe(toutes.length);
		expect(readdirSync(grands).length).toBe(toutes.length);
	});
	it('le grand fichier est la même image, jamais plus petite, et la teinte d’attente est une couleur', () => {
		for (const o of toutes) {
			expect(existsSync(join(grands, `${o.id}.webp`)), o.id).toBe(true);
			expect(o.grand[0], o.id).toBeGreaterThanOrEqual(o.l);
			expect(Math.abs(o.grand[0] / o.grand[1] / (o.l / o.h) - 1), o.id).toBeLessThan(0.01);
			expect(o.fond, o.id).toMatch(/^#[0-9a-f]{6}$/);
			for (const x of o.centre ?? []) expect(x >= 0 && x <= 100, o.id).toBe(true);
		}
	});
	it('œuvre détourée : ses deux fichiers ont des points transparents ; aucune autre', () => {
		for (const o of toutes)
			for (const dossier of [fichiers, grands]) {
				const b = readFileSync(join(dossier, `${o.id}.webp`));
				const transparent = b.toString('latin1', 12, 16) === 'VP8X' && (b[20] & 0x10) > 0;
				expect(transparent, `${dossier} ${o.id}`).toBe(!!o.detourage);
			}
	});
	it('le cadrage est un point de l’image ; une œuvre très large garde sa niche dans l’arche', () => {
		for (const o of toutes) {
			for (const x of o.centre ?? []) expect(x >= 0 && x <= 100, o.id).toBe(true);
			if (o.l > o.h * 1.5) expect(o.niche, o.id).toBe(true);
		}
	});
	it('que des œuvres en couleur : ni gravure, ni grisaille, hors les cinq gravures de Doré', () => {
		for (const o of enCouleur) {
			expect(['tableau', 'enluminure', 'émail'], o.id).toContain(o.genre);
			// mesurée sur le fichier livré par engine/illustrations/construire.py : 0 pour une gravure, 10 à 40 pour une peinture
			// une peinture très sombre est dite telle dans les données, après l'avoir regardée
			expect(o.couleur, o.id).toBeGreaterThan(o.sombre ? 5 : 9);
		}
	});
	it('chaque sujet nommé par une règle a au moins une œuvre', () => {
		const pages = Object.values(d.pages).flatMap((p) => (Array.isArray(p) ? p : Object.values(p).flat()));
		const cycles = [d.heures.parvum, d.heures['sacre-coeur']].flatMap((c) => Object.values(c).flat());
		const nommes = [...d.fetes, ...d.temps, ...d.semaine].flatMap((r) => r.sujets).concat(pages, Object.values(d.mois).flat(), cycles);
		for (const s of new Set(nommes)) expect(choisir(d, [s], '2026-12-24'), s).not.toBeNull();
	});
	it('quand la fête change la prière et le titre d’une page, son œuvre change aussi', () => {
		const titres = programme.entrees.flatMap((e) => (e.titres ?? []).map((t) => t.titre));
		expect(new Set(Object.keys(d.titres_de_fete!))).toEqual(new Set(titres));
		const j = { date: '2027-03-29', temps: 'Temps pascal', office: 'Lundi de Pâques' };
		const o = (titre?: string) => illustrationDePage(d, 'prog:devotion-lundi', undefined, j, titre)!.sujets;
		expect(o('Dévotion du lundi : Jésus ressuscité')).toContain('resurrection');
		expect(o()).toContain('purgatoire');
	});
	it('les pages illustrées existent au programme, et les mystères du chapelet portent les sous-titres du programme', () => {
		const ids = new Set(programme.entrees.map((e) => e.id));
		for (const id of Object.keys(d.pages)) expect(id.startsWith('plan:') ? id.slice(5) in programme.plan : ids.has(id), id).toBe(true);
		const st = programme.entrees.find((e) => e.id === 'prog:chapelet')?.page?.sous_titre?.valeurs ?? [];
		expect(new Set(Object.keys(d.pages['prog:chapelet']))).toEqual(new Set(st));
	});
});

describe('les saints en peinture réaliste seulement (2 janvier 2027)', () => {
	it('latine et française : jamais une enluminure pour ces sujets ; grecque et bréviaires : rien ne change', () => {
		for (const dir of ['latine', 'francaise'] as const) {
			const v = selonDirection(livrees, dir);
			for (const s of v.peints)
				for (let n = 1; n <= 28; n++) {
					const date = `2027-02-${String(n).padStart(2, '0')}`;
					expect(choisir(v, [s], date)!.classique, `${dir} ${s}`).toBe(true);
					expect(oeuvreDePriere(v, [s], `cle-${n}`, { date, office: 'Férie' })!.genre, `${dir} ${s}`).toBe('tableau');
				}
			expect(choisir(pourLeBreviaire(v), ['saint-marc'], '2027-02-01')!.genre).toBe('enluminure');
		}
		const grecque = selonDirection(livrees, 'grecque');
		for (const s of livrees.peints) expect(choisir(grecque, [s], '2027-02-01')!.classique, s).toBeUndefined();
		for (const s of ['saint-luc', 'saint-nicolas']) expect(choisir(grecque, [s], '2027-02-01')!.or, s).toBe(true);
	});
});

describe('sainte Jeanne d’Arc', () => {
	it('sa peinture le jour de son office, même remis, et dans ses prières', () => {
		const siens = joursDeFrance.filter((j) => /^Ste Jeanne d’Arc/.test(j.office ?? ''));
		expect(siens.length).toBeGreaterThan(0);
		for (const j of siens) expect(illustrationDuSaint(d, j)?.id, j.date).toBe('jeanne-matejko');
		for (const titre of ['Prière à sainte Jeanne d’Arc', "À sainte Jeanne d'Arc"])
			expect(sujetsDeLaPriere(d, { id: 'x', titre }, []).sujets, titre).toEqual(['sainte-jeanne-d-arc']);
	});
});

describe('choix', () => {
	const du = (date: string) => jours.find((j) => j.date === date)!;
	const office = (o: string) => jours.find((j) => j.office === o)!;
	it('chaque jour du calendrier a une image, toujours la même', () => {
		for (const j of jours) {
			const o = illustrationDuJour(d, j);
			expect(o, `${j.date} ${j.office}`).not.toBeNull();
			expect(illustrationDuJour(d, j)).toBe(o);
		}
	});
	it('chaque règle de fête sert au moins un jour', () => {
		for (const r of d.fetes)
			expect(
				[...jours, ...joursDeFrance].some((j) => sujetsDeLaFete(d, j) === r.sujets),
				r.quand.office
			).toBe(true);
	});
	it('les fêtes et les temps', () => {
		expect(sujetsDuJour(d, du('2026-12-24'))).toEqual(['nativite']);
		expect(sujetsDuJour(d, office('Vendredi saint'))).toEqual(['crucifixion']);
		expect(sujetsDuJour(d, office('Dimanche de Pâques'))).toEqual(['resurrection']);
		expect(sujetsDuJour(d, office('Octave de l’Épiphanie (Baptême du Seigneur)'))).toEqual(['bapteme']);
		expect(sujetsDuJour(d, office('Notre-Seigneur Jésus-Christ Roi'))).toEqual(['majeste']);
		expect(sujetsDuJour(d, office('Dimanche de la Quinquagésime'))).toEqual(['agonie', 'face']);
		// le Carême commence aux Cendres, même si le calendrier compte ces jours dans la Septuagésime
		expect(sujetsDuJour(d, office('Mercredi des Cendres'))).toEqual(['agonie', 'flagellation', 'epines', 'portement']);
	});
	it('un saint sans image n’en a pas, et surtout pas celle d’un homonyme', () => {
		for (const o of [
			'S. Thomas de Villeneuve, Évêque et Confesseur',
			'S. Martin Ier, Pape et Martyr',
			'S. Antoine Marie Zaccaria, Confesseur',
			'S. Eustache et ses compagnons, Martyrs',
			'S. Vincent Ferrier, Confesseur',
			'S. Philippe Benizi, Confesseur',
			'S. François de Borgia, Confesseur',
			'S. Augustin de Cantorbéry, Évêque et Confesseur',
			'S. Jean-Baptiste de La Salle, Confesseur',
			'S. Joseph Calasanz, Confesseur',
			'S. Jérôme Émilien, Confesseur',
			'S. François de Sales, Évêque, Confesseur et Docteur de l’Église',
			'S. Étienne, Roi et Confesseur',
			'S. Nicolas de Tolentino, Confesseur',
			'S. Grégoire VII, Pape et Confesseur',
			'S. André Avellin, Confesseur',
			'S. Pierre, Martyr',
			'S. Laurent Justinien, Évêque et Confesseur',
			'Ste Marie-Madeleine de Pazzi, Vierge',
			'S. Gabriel de l’Addolorata (de N.-D. des Douleurs), Confesseur'
		]) {
			expect(office(o), o).toBeTruthy();
			expect(illustrationDuSaint(d, office(o)), o).toBeNull();
		}
		expect(illustrationDuSaint(d, office('S. Thomas, Apôtre'))?.id).toBe('thomas-caravage');
		expect(illustrationDuSaint(d, office('S. Thomas, Évêque et Martyr'))?.id).toBe('thomas-becket');
		expect(illustrationDuSaint(d, office('S. Antoine de Padoue, Confesseur et Docteur de l’Église'))?.sujets).toEqual([
			'saint-antoine-padoue'
		]);
	});
	it('le chapelet suit les mystères du jour ; une page sans sujet propre suit le jour', () => {
		const j = du('2026-12-24');
		expect(illustrationDePage(d, 'prog:chapelet', 'Mystères douloureux', j)?.sujets.join()).toMatch(
			/agonie|flagellation|epines|portement|crucifixion/
		);
		expect(illustrationDePage(d, 'prog:priere-du-matin', undefined, j)?.sujets).toContain('nativite');
	});
	it('le même jour, chaque écran montre une autre œuvre', () => {
		const ecrans: Ecran[] = ['jour', 'accueil', 'matin', 'soir', 'communion', 'spirituelle', 'meditation', 'office'];
		for (const j of jours) {
			const n = Math.min(ecrans.length, oeuvresDuJour(d, j).length);
			// quand un jour n'a pas huit œuvres, au moins Aujourd'hui, matin, soir et carte diffèrent
			expect(n, `${j.date} ${j.office}`).toBeGreaterThanOrEqual(4);
			const o = ecrans.map((e) => illustrationDeLEcran(d, e, j));
			expect(new Set(o).size, `${j.date} ${j.office}`).toBe(n);
			expect(o[0]).toBe(illustrationDuJour(d, j));
			// le chapelet garde ses mystères, sans reprendre l'image d'un autre écran quand il a le choix
			expect(illustrationDePage(d, 'prog:priere-du-matin', undefined, j)).toBe(o[2]);
		}
	});
	it('chaque mois a son image', () => {
		for (let m = 1; m <= 12; m++) expect(illustrationDuMois(d, 2027, m), String(m)).not.toBeNull();
	});
});

/** Les jours d'une octave : peu de tableaux y alternent avec les autres œuvres. */
const REVIENT = /octave|^(?:Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi) (?:de|dans)/i;
describe('le tableau d’abord (31 déc. 2026)', () => {
	it('le jour d’une fête, Aujourd’hui montre un tableau dès qu’il en existe un', () => {
		for (const j of jours) {
			const s = sujetsDeLaFete(d, j);
			if (!s || REVIENT.test(j.office ?? '')) continue;
			const existe = d.oeuvres.some((o) => o.classique && o.sujets.some((x) => s.includes(x)));
			expect(!!illustrationDuJour(d, j)!.classique, `${j.date} ${j.office}`).toBe(existe);
		}
	});
	it('jamais plus de trois jours de suite la même œuvre', () => {
		for (const f of readdirSync(join(racine, 'data', 'calendar'))) {
			const an = lire<Jour[]>('calendar', f).map((j) => illustrationDuJour(d, j)!);
			for (let i = 3; i < an.length; i++) expect(new Set(an.slice(i - 3, i + 1)).size, `${f} ${i}`).toBeGreaterThan(1);
		}
	});
	it('dans les bréviaires, l’œuvre médiévale d’abord', () => {
		for (const dir of ['latine', 'francaise', 'grecque'] as const) {
			const dd = selonDirection(livrees, dir);
			for (const j of jours.filter((_, i) => i % 9 === 0))
				for (const h of HEURES_CANONIALES) {
					const o = oeuvreDeLHeure(dd, 'parvum', h.cle, j)!;
					expect(!!o.classique, `${dir} ${j.date} ${h.cle} ${o.id}`).toBe(false);
				}
		}
	});
	it('un tableau est un tableau ; aucun n’est un fond d’or', () => {
		for (const o of toutes.filter((x) => x.classique)) {
			expect(o.genre, o.id).toBe('tableau');
			expect(o.or, o.id).toBeUndefined();
		}
	});
});

describe('saints entrés avec les tableaux', () => {
	const office = (o: string) => illustrationDuSaint(d, { date: '2027-07-31', office: o })?.id;
	it('leur jour, et aucun homonyme', () => {
		for (const [o, id] of [
			['S. Basile le Grand, Confesseur et Docteur de l’Église', 'basile-subleyras'],
			['S. Ignace, Confesseur', 'ignace-rubens'],
			['S. Louis, Roi et Confesseur', 'louis-signol'],
			['S. Louis de Gonzague, Confesseur', 'louis-gonzague-guerchin'],
			['2e dimanche après Pâques', 'bon-pasteur-murillo'],
			['Lundi de Pâques', 'emmaus-velazquez'],
			['Dimanche in Albis (Quasimodo)', 'thomas-caravage']
		])
			expect(office(o), o).toBe(id);
		expect(office('S. Ignace d’Antioche, Évêque et Martyr')).toBeUndefined();
	});
	it('chacun a bien un jour dans l’année', () => {
		for (const s of ['saint-basile', 'saint-ignace', 'saint-louis', 'bon-pasteur', 'carmel', 'emmaus'])
			expect(
				jours.some((j) => sujetsDeLaFete(d, j)?.includes(s)),
				s
			).toBe(true);
	});
});

describe('heures de l’office', () => {
	const heures = HEURES_CANONIALES.map((h) => h.cle);
	const annee = jours.filter((j) => j.date >= '2026-11-29' && j.date < '2027-11-28');
	const sujets = { parvum: d.heures.parvum, 'sacre-coeur': d.heures['sacre-coeur'] };
	it('le cycle des livres d’heures : Vierge à l’Officium parvum, Passion au Petit bréviaire du Sacré-Cœur', () => {
		expect(heures.map((h) => sujets.parvum[h].join())).toEqual(
			['annonciation', 'visitation', 'nativite', 'bergers', 'mages', 'presentation', 'fuite', 'couronnement'] // McGill, structure.html
		);
		expect(heures.map((h) => sujets['sacre-coeur'][h].join())).toEqual(
			['agonie', 'arrestation', 'pilate', 'flagellation', 'portement', 'crucifixion', 'descente-de-croix', 'tombeau'] // McGill, structure.html
		);
	});
	it('chaque jour, chaque heure a son œuvre : la scène du cycle, en hauteur, toujours la même, jamais celle d’Aujourd’hui', () => {
		for (const j of annee) {
			const aujourdhui = illustrationDuJour(d, j)!.id;
			for (const b of ['parvum', 'sacre-coeur'] as const) {
				const o = heures.map((h) => oeuvreDeLHeure(d, b, h, j)!);
				const fautes = o.filter((x, i) => !x?.sujets.includes(sujets[b][heures[i]][0]) || x.id === aujourdhui || x.l > x.h * 1.15);
				expect(fautes, `${j.date} ${b}`).toEqual([]);
				expect(new Set(o).size, `${j.date} ${b}`).toBe(8);
			}
		}
		expect(oeuvreDeLHeure(d, 'parvum', 'sexte', annee[40])).toBe(oeuvreDeLHeure(d, 'parvum', 'sexte', annee[40]));
		expect(oeuvreDeLHeure(d, 'sacre-coeur', 'recommandation', jours[0])?.sujets).toContain('sacre-coeur');
	});
	it('Bréviaire romain : une œuvre du jour, qui change d’une heure à l’autre, jamais celle d’Aujourd’hui', () => {
		let moins = 8;
		for (const j of annee) {
			const o = heures.map((h) => oeuvreDeLHeure(d, 'romain', h, j)?.id);
			const duMois = d.oeuvres.filter((x) => d.mois[Number(j.date.slice(5, 7))].some((s) => x.sujets.includes(s)));
			// les bréviaires gardent aussi leurs enluminures
			const duJour = [...oeuvresDuJour(d, j), ...oeuvresDuJour(pourLeBreviaire(d), j), ...duMois].map((x) => x.id);
			expect(
				o.filter((x, i) => !x || !duJour.includes(x) || x === duJour[0] || x === o[i - 1]),
				j.date
			).toEqual([]);
			moins = Math.min(moins, new Set(o).size);
		}
		expect(moins).toBeGreaterThanOrEqual(2);
	});
	it('un saint qui a plusieurs œuvres : les autres ouvrent son office', () => {
		const j = jours.find((x) => x.date === '2026-12-26')!;
		expect(oeuvreDeLHeure(d, 'romain', 'matines', j)?.sujets).toContain('saint-etienne');
	});
});

describe('lectures', () => {
	const L = d.lectures;
	const an = jours.filter((j) => j.date >= '2026-11-29' && j.date < '2027-11-28');
	it('les gravures de Doré : cinq jours par an, une chacune, et jamais ailleurs que sur la page Lecture du jour', () => {
		expect(an.flatMap((j) => gravureDuJour(d, j)?.id ?? []).sort()).toEqual(d.gravures.map((g) => g.id).sort());
		expect(d.gravures).toHaveLength(5);
		const le = (date: string) =>
			gravureDuJour(
				d,
				jours.find((j) => j.date === date)!
			)?.id;
		expect(le('2027-03-25')).toBe('oliviers-dore');
		expect(le('2027-03-26')).toBe('mort-dore');
		expect(le('2027-03-28')).toBe('sepulcre-dore');
		expect(le('2027-03-29')).toBe('emmaus-dore');
		expect(le('2027-08-06')).toBe('transfiguration-dore');
		// sans sujet et hors des œuvres en couleur, aucune règle ne peut les choisir
		for (const g of d.gravures) expect([g.genre, g.sujets]).toEqual(['gravure', []]);
		expect(enCouleur.some((o) => o.genre === 'gravure')).toBe(false);
	});
	const auHasard = an.filter((_, i) => i % 11 === 0);
	const ordinaire = jours.find((j) => j.date === '2027-05-12')!;
	const du = (ref: string, j = ordinaire) => oeuvreDeLecture(d, sujetsDuPassage(d, lireRef(ref)!), j);
	it('chaque sujet nommé a une œuvre', () => {
		const r = L.recueils;
		const nommes = [L.livres, L.episodes, L.somme.questions, L.pages, r.sujets, r.jours].flatMap((x) => Object.values(x).flat());
		nommes.push(...L.somme.defaut, ...[...r.cles, ...Object.values(r.propres).flat()].flatMap((x) => x.sujets));
		for (const s of new Set(nommes)) expect(choisir(d, [s], '2026-12-24'), s).not.toBeNull();
	});
	it('tous les livres de la Bible ont leur auteur ou leur figure ; chaque épisode est un passage livré', () => {
		expect(new Set(Object.keys(L.livres))).toEqual(new Set(Object.keys(LIVRES)));
		for (const ref of Object.keys(L.episodes)) {
			const r = lireRef(ref)!;
			const c = lire<Livre>('ecriture', `${LIVRES[r.livre].id}.json`).chapitres.find((x) => x.n === r.chapitre)!;
			const versets = c.fr.map(([n]) => n);
			expect(versets, ref).toContain(r.de);
			expect(versets, ref).toContain(r.a);
			// et sa scène peut être montrée : une œuvre en hauteur
			expect(
				d.oeuvres.some((o) => o.l <= o.h * 1.15 && o.sujets.some((s) => L.episodes[ref].includes(s))),
				ref
			).toBe(true);
		}
	});
	it('la scène du passage lu, la principale pour le chapitre entier, sinon l’auteur sacré', () => {
		for (const [ref, sujet] of [
			['Mt 2', 'mages'],
			['Mt 2, 13-15', 'fuite'],
			['Mt 5', 'saint-matthieu'],
			['Mt 11, 28-30', 'venez-a-moi'],
			['Mc 15', 'crucifixion'],
			['Lc 1, 46-55', 'visitation'],
			['Lc 2', 'nativite'],
			['Lc 2, 10', 'bergers'],
			['Lc 2, 40', 'saint-luc'],
			['Jn 3', 'saint-jean'],
			['Jn 19, 1-3', 'flagellation'],
			['Ps 51', 'david-penitent'],
			['Ps 23', 'david'],
			['Is 53', 'isaie'],
			['Ac 28', 'saint-paul'],
			['Ga 2', 'saint-paul'],
			['Ap 12, 7', 'saint-michel']
		])
			expect(du(ref)?.sujets, ref).toContain(sujet);
	});
	it('jamais l’œuvre d’Aujourd’hui, toujours une œuvre en hauteur, la même au même jour', () => {
		const listes = [
			...Object.keys(LIVRES).map((l) => sujetsDuPassage(d, { livre: l, chapitre: 1 })),
			...Object.keys(L.episodes).map((r) => sujetsDuPassage(d, lireRef(r)!)),
			...[1, 2, 8].map((n) => sujetsDeLaSomme(d, n)),
			...Object.keys(L.recueils.sujets).map((r) => sujetsDuRecueil(d, r)),
			...Object.values(L.pages).map((p) => [p]),
			[]
		];
		const mauvais: string[] = [];
		for (const j of auHasard)
			for (const s of listes) {
				const o = oeuvreDeLecture(d, s, j);
				if (!o || o === illustrationDuJour(d, j) || o.l > o.h * 1.15 || o !== oeuvreDeLecture(d, s, j))
					mauvais.push(`${j.date} ${s} ${o?.id}`);
			}
		expect(mauvais).toEqual([]);
	});
	it('la Somme : saint Thomas, et Dieu dans les questions sur Dieu', () => {
		expect(oeuvreDeLecture(d, sujetsDeLaSomme(d, 1), ordinaire)?.id).toBe('thomas-aquin-zurbaran');
		expect(oeuvreDeLecture(d, sujetsDeLaSomme(d, 3), ordinaire, 'doctrine', 3)?.sujets).toContain('majeste');
		expect(oeuvreDeLecture(d, sujetsDeLaSomme(d, 90), ordinaire)?.id).toBe('thomas-aquin-zurbaran');
		// la q. 3 de la deuxième partie (la béatitude) ne prend pas le sujet de la q. 3 de la première
		expect(sujetsDeLaSomme(d, 3, 'Ia-IIae')[0]).toEqual(d.lectures.somme.defaut);
	});
	it('une entrée de recueil montre sa fête, son temps ou son mystère', () => {
		for (const [r, cle, sujet] of [
			['hamon', 'T:Quad6-5', 'crucifixion'],
			['hamon', 'T:Quad1-3', 'agonie'],
			['hamon', 'T:Quad2-0', 'transfiguration'],
			['hamon', 'T:Pent05-3', 'joseph'],
			['hamon', 'D:12-26', 'saint-etienne'],
			['hamon', 'D:06-29', 'saint-pierre'],
			['hamon', 'T:Epi1-0', 'mages'],
			['chaignon', 'S:97', 'pilate'],
			['chaignon', 'S:32', 'majeste'],
			['chaignon', 'D:12-24', 'nativite'],
			['chaignon', 'T:Epi1-0', 'bapteme'],
			['chaignon', 'T:Pent01-4', 'eucharistie'],
			['chaignon', 'D:10-02', 'anges'],
			['chaignon', 'D:11-02', 'purgatoire'],
			['breviaire', 'O:Sancti/07-25', 'saint-jacques'],
			['breviaire', 'O:Sancti/05-27', 'toussaint'],
			['mois-marie', 'J:4', 'vierge']
		])
			expect(sujetsDuRecueil(d, r, cle)[0], `${r} ${cle}`).toContain(sujet);
		// les clés propres existent dans leur recueil
		for (const [r, regles] of Object.entries(L.recueils.propres)) {
			const cles = lire<{ entrees: { cle: string | null }[] }>('recueils', `${r}.json`).entrees.map((e) => e.cle ?? '');
			for (const x of regles)
				expect(
					cles.some((c) => new RegExp(x.cle).test(c)),
					x.cle
				).toBe(true);
		}
	});
	it('une fête à date fixe a bien cette fête au calendrier', () => {
		for (const [jour, sujets] of Object.entries(L.recueils.jours))
			expect(
				jours.some((j) => j.date.slice(5) === jour && sujetsDeLaFete(d, j)?.join() === sujets.join()),
				jour
			).toBe(true);
	});
});

describe('prières', () => {
	const prieres = [...TEXTES.values()].map((t) => {
		const { valeurs, devinees } = dimensionsEffectives(t, CLASSEMENTS[t.id]);
		return { ...t, ...sujetsDeLaPriere(d, t, devinees.has('objet') ? [] : (valeurs.objet ?? [])) };
	});
	const sujetsDe = (id: string) => prieres.find((p) => p.id === id)!.sujets;
	const an = jours.filter((j) => j.date >= '2026-11-29' && j.date < '2027-11-28');
	const personnelle = (titre: string, objets: string[] = []) => sujetsDeLaPriere(d, { id: 'a-moi', titre }, objets);

	it('chaque sujet nommé a une œuvre en hauteur ; chaque prière à part existe', () => {
		const r = d.prieres;
		const nommes = [r.titres, r.suite, r.saints, r.objets].flatMap((x) => x.flatMap((y) => y.sujets));
		nommes.push(...[r.propres, r.livres].flatMap((x) => Object.values(x).flat()));
		for (const s of new Set(nommes))
			expect(
				d.oeuvres.some((o) => o.sujets.includes(s) && o.l <= o.h * 1.15),
				s
			).toBe(true);
		for (const id of Object.keys(r.propres)) expect(TEXTES.has(id), id).toBe(true);
		for (const x of Object.keys(r.livres)) expect(prieres.some((p) => p.id.startsWith(x))).toBe(true);
	});
	it('chaque prière livrée a son sujet, et jamais au hasard du jour', () => {
		expect(prieres.length).toBeGreaterThan(900);
		expect(prieres.filter((p) => p.par === 'jour').map((p) => p.id)).toEqual([]);
	});
	it('son œuvre est de son sujet, en hauteur, la même au même jour, jamais celle d’Aujourd’hui', () => {
		const mauvaises: string[] = [];
		for (const dir of ['latine', 'grecque', 'francaise'] as const) {
			const dd = selonDirection(livrees, dir);
			for (const j of an.filter((_, i) => i % 73 === 0)) {
				const aujourdhui = illustrationDuJour(dd, j);
				for (const p of prieres) {
					const o = oeuvreDePriere(dd, p.sujets, p.id, j);
					// une seule œuvre pour ce sujet, et c'est celle d'Aujourd'hui : une autre du jour
					const autres = dd.oeuvres.some((x) => x !== aujourdhui && x.l <= x.h * 1.15 && x.sujets.some((s) => p.sujets.includes(s)));
					const juste = autres ? o?.sujets.some((s) => p.sujets.includes(s)) : !!o;
					if (!o || !juste || o === aujourdhui || o.l > o.h * 1.15 || o !== oeuvreDePriere(dd, p.sujets, p.id, j))
						mauvaises.push(`${dir} ${j.date} ${p.id} ${o?.id}`);
				}
			}
		}
		expect(mauvaises).toEqual([]);
	});
	it('le mystère, le saint, l’objet de la prière', () => {
		for (const [id, sujet] of [
			['paroissien:te-deum', 'trinite'],
			['paroissien:angelus', 'annonciation'],
			['paroissien:de-profundis', 'purgatoire'],
			['paroissien:litanies-sainte-vierge', 'vierge'],
			['jardin:veni-creator-spiritus', 'pentecote'],
			['jardin:magnificat', 'visitation'],
			['jardin:priere-pour-demander-la-sagesse', 'salomon'],
			['jardin:heure-sainte', 'agonie'],
			['jardin:les-treize-mardis-de-saint-antoine', 'saint-antoine-padoue'],
			['jardin:quinze-mardis-de-saint-dominique', 'saint-dominique'],
			['juillet1878:neuvaine-sainte-anne', 'anne'],
			['gertrude:a-sainte-marie-madeleine', 'sainte-marie-madeleine'],
			['lefebvre1870:autres-litanies-notre-dame-des-sept-douleurs', 'douleurs'],
			['beringer:don-crainte', 'douleurs'],
			['liguori1841:therese-6', 'sainte-therese'],
			['anselme1848:t2-meditation-66-a-saint-andre', 'saint-andre'],
			['anselme1848:t2-meditation-56-fete-de-la-nativite-de-marie', 'naissance-vierge']
		])
			expect(sujetsDe(id), id).toContain(sujet);
	});
	it('prière d’un saint à la Vierge : la Vierge ; saint sans image : la Toussaint, jamais un homonyme', () => {
		for (const p of prieres.filter((x) => /^Prière de saint.* à la sainte Vierge$/.test(x.titre)))
			expect(p.sujets, p.titre).toEqual(['vierge']);
		for (const titre of [
			'Neuvaine à saint Antoine Marie Claret',
			'Litanies de saint François de Sales',
			'Prière à saint Jean Bosco',
			'Prière à saint Thomas de Villeneuve',
			'À saint Martin de Porrès',
			'À S. Gabriel de l’Addolorata',
			'Prière à sainte Thérèse de l’Enfant-Jésus',
			'À saint Jean-Baptiste de La Salle'
		])
			expect(personnelle(titre).sujets, titre).toEqual(['toussaint']);
		expect(personnelle('Prière à saint Antoine de Padoue').sujets).toEqual(['saint-antoine-padoue']);
		for (const titre of ['Prière à saint Joseph', 'Neuvaine à S. Joseph']) expect(personnelle(titre).sujets).toEqual(['joseph']);
	});
	it('une prière ajoutée : l’objet relu, sinon l’œuvre du jour', () => {
		expect(personnelle('Ma prière', ['passion', 'sainte-vierge'])).toEqual({ par: 'objet', sujets: ['douleurs'] });
		expect(personnelle('Ma prière').par).toBe('jour');
		const j = an[40];
		const o = oeuvreDePriere(d, [], 'a-moi', j);
		expect(o).not.toBeNull();
		expect(o).not.toBe(illustrationDuJour(d, j));
	});
	it('chaque dévotion du plan a une œuvre', () => {
		for (const p of PLAN) {
			const s = sujetsDeLaDevotion(d, p, TEXTES.get(p.textes[0]));
			expect(oeuvreDePriere(d, s, p.id, an[40]), p.titre).not.toBeNull();
		}
	});
});

describe('direction grecque', () => {
	const grec = selonDirection(livrees, 'grecque');
	const reservees = new Set(d.grecques.map((o) => o.id));
	it('la direction latine ne voit aucun fond d’or réservé', () => {
		expect(selonDirection(livrees, 'latine')).toBe(d);
		for (const o of d.oeuvres) expect(reservees.has(o.id), o.id).toBe(false);
	});
	it('chaque fond d’or réservé a un sujet que l’app demande', () => {
		const connus = new Set(d.oeuvres.flatMap((o) => o.sujets));
		for (const o of d.grecques) for (const s of o.sujets) expect(connus.has(s), `${o.id} ${s}`).toBe(true);
	});
	it('un fond d’or chaque fois que le sujet du jour en a un, sinon une autre œuvre du même sujet', () => {
		for (const j of jours) {
			const o = illustrationDuJour(grec, j)!;
			const sujets = sujetsDuJour(grec, j);
			const existe = grec.oeuvres.some((x) => x.or && x.sujets.some((s) => sujets.includes(s)));
			expect(!!o.or, `${j.date} ${j.office}`).toBe(existe);
			expect(o.sujets.some((s) => sujets.includes(s))).toBe(true);
			expect(illustrationDuJour(selonDirection(livrees, 'grecque'), j)).toBe(o);
		}
	});
	it('un fond d’or au moins neuf jours sur dix, 150 œuvres différentes par an, jamais plus de trois jours de suite la même', () => {
		for (const f of readdirSync(join(racine, 'data', 'calendar'))) {
			const an = lire<Jour[]>('calendar', f).map((j) => illustrationDuJour(grec, j)!);
			expect(an.filter((o) => o.or).length / an.length, f).toBeGreaterThan(0.9);
			expect(new Set(an).size, f).toBeGreaterThanOrEqual(150);
			for (let i = 3; i < an.length; i++) expect(new Set(an.slice(i - 3, i + 1)).size, `${f} ${i}`).toBeGreaterThan(1);
		}
	});
	it('les écrans d’un même jour diffèrent ; le saint et le mois prennent aussi un fond d’or', () => {
		const ecrans: Ecran[] = ['jour', 'accueil', 'matin', 'soir', 'communion', 'spirituelle', 'meditation', 'office'];
		for (const j of jours) {
			const n = Math.min(ecrans.length, oeuvresDuJour(grec, j).length);
			expect(new Set(ecrans.map((e) => illustrationDeLEcran(grec, e, j))).size, j.date).toBe(n);
		}
		const andre = jours.find((j) => j.office === 'S. André, Apôtre')!;
		expect(illustrationDuSaint(grec, andre)?.id).toBe('andre-martini-2');
		expect(illustrationDuMois(grec, 2027, 5)?.or).toBe(true);
	});
});

describe('direction française', () => {
	const fr = selonDirection(livrees, 'francaise');
	it('les œuvres réservées restent à elle, et chacune a un sujet que l’app demande', () => {
		const connus = new Set(d.oeuvres.flatMap((o) => o.sujets));
		for (const autre of [d, selonDirection(livrees, 'grecque')])
			for (const r of d.francaises)
				expect(
					autre.oeuvres.some((o) => o.id === r.id),
					r.id
				).toBe(false);
		for (const o of d.francaises) for (const s of o.sujets) expect(connus.has(s), `${o.id} ${s}`).toBe(true);
	});
	it('le jour d’une fête, le tableau d’abord, celui fait en France s’il existe ; sans tableau, l’œuvre faite en France', () => {
		for (const j of jours) {
			const s = sujetsDeLaFete(fr, j);
			if (!s || REVIENT.test(j.office ?? '')) continue;
			const o = illustrationDuJour(fr, j)!;
			const les = fr.oeuvres.filter((x) => x.sujets.some((y) => s.includes(y)));
			const tableaux = les.filter((x) => x.classique);
			const attendues = [tableaux.filter((x) => x.fr), tableaux, les.filter((x) => x.fr), les].find((x) => x.length)!;
			expect(attendues.includes(o), `${j.date} ${j.office} ${o.id}`).toBe(true);
		}
	});
	it('deux jours sur cinq une œuvre faite en France, cent œuvres différentes par an, jamais plus de trois jours de suite la même', () => {
		for (const f of readdirSync(join(racine, 'data', 'calendar'))) {
			const an = lire<Jour[]>('calendar', f).map((j) => illustrationDuJour(fr, j)!);
			expect(an.filter((o) => o.fr).length / an.length, f).toBeGreaterThan(0.4);
			expect(new Set(an).size, f).toBeGreaterThanOrEqual(100);
			for (let i = 3; i < an.length; i++) expect(new Set(an.slice(i - 3, i + 1)).size, `${f} ${i}`).toBeGreaterThan(1);
		}
	});
	it('les écrans d’un même jour diffèrent', () => {
		const ecrans: Ecran[] = ['jour', 'accueil', 'matin', 'soir', 'communion', 'spirituelle', 'meditation', 'office'];
		for (const j of jours) {
			const n = Math.min(ecrans.length, oeuvresDuJour(fr, j).length);
			expect(new Set(ecrans.map((e) => illustrationDeLEcran(fr, e, j))).size, j.date).toBe(n);
		}
	});
});
