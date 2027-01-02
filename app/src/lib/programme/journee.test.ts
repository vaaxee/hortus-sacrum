import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Indulgences } from '../indulgences.ts';
import { contenuDe, indulgencesDuJour, recitations } from './bilan.ts';
import { appliquerReglages, journee } from './journee.ts';
import { datesDuProfil, vaut } from './quand.ts';
import type { FetePerso } from '../types.ts';
import { couper, extraire, fragments, partIncluse, rubriqueDeTete } from './texte.ts';
import type { Journee, Programme } from './types.ts';
import { CALENDRIER, calendrierDe, corps, CYCLES, dimensions, PLAN, planDe, PROGRAMME, VOCABULAIRE } from './donnees-de-test.ts';

const INDULGENCES = JSON.parse(readFileSync('../data/prieres/indulgences.json', 'utf-8')) as Indulgences;
const jourDe = (date: string) => {
	const j = CALENDRIER.find((x) => x.date === date);
	if (!j) throw new Error(date);
	return j;
};
const calculer = (date: string, programme: Programme = PROGRAMME, extra = {}) =>
	journee(programme, { jour: jourDe(date), pratiques: PLAN, corps, ...extra });
const ligne = (jr: Journee, id: string) => jr.lignes.find((l) => l.id === id);
const textesDe = (jr: Journee, id: string) => (ligne(jr, id)?.sections ?? []).map((s) => s.texte);

/** Dévotions du lundi et du vendredi que la fête apporte (docs/audits/COHERENCE_DES_JOURS_2026-12-31.md). */
const DEVOTIONS_DE_FETE = [
	'eudes1905:elevation-mystere-enfance',
	'mechtilde1921:cinq-joies-de-la-resurrection',
	'anselme1848:t2-meditation-14-au-saint-esprit',
	'precieuxsang1890:sept-allegresses-de-marie'
];

/** La demande de Notre-Dame, puis ce qui se dit : réparation, consécration, le quart d'heure sur les quinze mystères. */
const PREMIER_SAMEDI = [
	'jardin:premiers-samedis-du-mois',
	'thesaurisons:reparation-injures-sainte-vierge',
	'desgenettes:oraison-consecration-coeur-de-marie',
	'liguori1841:quinze-mysteres-rosaire'
];

describe('texte.ts', () => {
	const t = '## A\n\nun\n\n### 1° x\n\ndeux\n\n### 2° y\n\ntrois\n\n## B\n\nquatre';
	it('extrait une section jusqu’au titre de même niveau', () => {
		expect(extraire(t, { section: '### 1° x' })).toBe('### 1° x\n\ndeux');
		expect(extraire(t, { section: '## A' })).toBe('## A\n\nun\n\n### 1° x\n\ndeux\n\n### 2° y\n\ntrois');
		expect(extraire(t, { section: '## Z' })).toBeNull();
	});
	it('extrait le n-ième titre (jour de neuvaine) et retire des paragraphes', () => {
		expect(extraire(t, { rang_du_jour: { niveau: 3 } }, 2)).toBe('### 2° y\n\ntrois');
		expect(extraire(t, { rang_du_jour: { niveau: 3 } }, 3)).toBeNull();
		expect(extraire(t, { retirer: ['deux'] })).not.toContain('deux');
	});
	it('coupe après chaque partie et se recompose', () => {
		const m = couper(t, [{ point: 'p', apres_chaque: { niveau: 3, motif: '^\\d+° ' } }])!;
		expect(m.map((x) => x.points.length)).toEqual([1, 1, 0]);
		expect(m.map((x) => extraire(t, x.extrait)).join('\n\n')).toBe(t);
	});
	it('sépare la rubrique qui ouvre un texte, sans perdre un mot ; sans rubrique seule en tête, tout est prière', () => {
		const t = corps('gueranger:laudate-dominum')!;
		const [rubrique, priere] = rubriqueDeTete(t);
		expect(`${rubrique}\n\n${priere}`).toBe(t);
		expect(priere).toMatch(/^Laudate Dominum/);
		for (const x of ['Ave', '[r]secreto[/r] Ave\n\nMaria']) expect(rubriqueDeTete(x)).toEqual(['', x]);
	});
	it('inclusion : le don de crainte est contenu dans le Cœur affligé de Marie', () => {
		const don = fragments(corps('beringer:don-crainte')!);
		expect(partIncluse(don, fragments(corps('beringer:coeur-afflige-de-marie')!))).toBeGreaterThan(0.5);
		expect(partIncluse(don, fragments(corps('paroissien:priere-du-soir')!))).toBe(0);
	});
});

describe('quand', () => {
	it('jours, mois, temps, office, ou, sauf', () => {
		const j = { date: '2027-03-27', temps: 'Temps de la Passion', office: 'Samedi saint' };
		expect(vaut({ jours_semaine: [6], mois: [3] }, j)).toBe(true);
		expect(vaut({ ou: [{ tempora: ['Temps pascal'] }, { office: '^Samedi saint$' }] }, j)).toBe(true);
		expect(vaut({ sauf: { jours_semaine: [6] } }, j)).toBe(false);
		expect(vaut({ dates: ['03-27'] }, j)).toBe(true);
		expect(vaut({ semaines_du_mois: [4] }, j)).toBe(true);
	});
	it('autour : jours comptés avant ou après une ancre (premier vendredi, jour du mois, fête fixe)', () => {
		const vendredi = { ancre: { rang: 1, jour_semaine: 5 }, de: -9, a: -1 };
		const jours = (q: Parameters<typeof vaut>[0], de: string, a: string) => {
			const out: string[] = [];
			for (let d = new Date(de + 'T12:00:00'); d <= new Date(a + 'T12:00:00'); d.setDate(d.getDate() + 1)) {
				const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
				if (vaut(q, { date })) out.push(date);
			}
			return out;
		};
		// premier vendredi le 1er janvier 2027 : la neuvaine passe d'une année à l'autre
		expect(jours({ autour: vendredi }, '2026-12-15', '2027-01-10')).toEqual([
			'2026-12-23',
			'2026-12-24',
			'2026-12-25',
			'2026-12-26',
			'2026-12-27',
			'2026-12-28',
			'2026-12-29',
			'2026-12-30',
			'2026-12-31'
		]);
		expect(jours({ autour: { ancre: { jour: 1 }, de: 0, a: 8 } }, '2027-02-25', '2027-03-12')[0]).toBe('2027-03-01');
		expect(jours({ autour: { ancre: { jour: 1 }, de: 0, a: 8 } }, '2027-02-25', '2027-03-12')).toHaveLength(9);
		// les cinq dimanches avant le 13 août 2027
		expect(jours({ jours_semaine: [0], autour: { ancre: '08-13', de: -35, a: -1 } }, '2027-06-01', '2027-09-01')).toEqual([
			'2027-07-11',
			'2027-07-18',
			'2027-07-25',
			'2027-08-01',
			'2027-08-08'
		]);
		// fête fixe au début de janvier : la fenêtre commence l'année civile d'avant
		expect(jours({ jours_semaine: [0], autour: { ancre: '01-06', de: -14, a: -1 } }, '2026-12-01', '2027-01-10')).toEqual([
			'2026-12-27',
			'2027-01-03'
		]);
	});
});

describe('journee()', () => {
	it('mercredi : une seule page pour le cordon, les Gloria avec leurs invocations (décision du 26 déc.)', () => {
		const jr = calculer('2026-12-02');
		expect(ligne(jr, 'prog:cordon-gloria')).toBeUndefined();
		const gloria = ligne(jr, 'prog:devotion-mercredi')!.sections.find((s) => s.texte === 'hortus:cordon-sept-gloria')!;
		// les litanies de saint Joseph sont passées au chapelet : le cordon se dit en entier, comme les autres jours
		expect(gloria.extrait).toBeUndefined();
		expect(textesDe(jr, 'prog:chapelet')).toContain('beringer:litanies-saint-joseph');
	});

	it('les autres jours : les Gloria avec leurs invocations', () => {
		// décision du 26 déc. : la prière pour la pureté chaque jour avec le cordon
		expect(textesDe(calculer('2026-12-01'), 'prog:cordon-gloria')).toEqual(
			expect.arrayContaining(['hortus:cordon-sept-gloria', 'beringer:saint-joseph-purete'])
		);
	});

	it('chapelet du jour, avec l’invocation à la fin de chaque dizaine', () => {
		const jr = calculer('2026-12-03'); // jeudi : mystères joyeux
		const l = ligne(jr, 'prog:chapelet')!;
		expect(l.sousTitre).toBe('Mystères joyeux');
		expect(l.sections.some((s) => s.genre === 'partie' && s.replie && s.contenu === 'Le chapelet de saint Dominique')).toBe(true);
		expect(l.sections.filter((s) => s.origine === 'prog:fin-dizaine-o-marie')).toHaveLength(5);
		expect(l.invites).toContain('prog:fin-dizaine-o-marie');
	});

	it('Angélus : Laudate Dominum, Flèche d’or et prière pour les agonisants à chacune des trois fois', () => {
		const l = ligne(calculer('2026-12-01'), 'prog:angelus')!;
		expect(l.heures).toEqual(['06:00', '12:00', '18:00']);
		expect(l.sections.map((s) => s.texte)).toEqual([
			'paroissien:angelus',
			'gueranger:laudate-dominum',
			'mechtilde1921:trois-laudate-dominum',
			'janvier:fleche-d-or',
			'jardin:priere-pour-les-agonisants'
		]);
		expect(l.sections[2].genre).toBe('notice');
		// décision du 26 déc. : aux trois Angélus, et non plus aux prières du matin et du soir
		expect(l.sections[4].heure).toBeUndefined();
		for (const id of ['prog:priere-du-matin', 'prog:priere-du-soir'])
			expect(textesDe(calculer('2026-12-01'), id)).not.toContain('jardin:priere-pour-les-agonisants');
	});

	it('temps pascal : Regina cæli ; samedi saint : les deux', () => {
		expect(textesDe(calculer('2027-04-03'), 'prog:angelus').slice(0, 1)).toEqual(['beringer:regina-caeli']);
		expect(textesDe(calculer('2027-03-27'), 'prog:angelus').slice(0, 2)).toEqual(['paroissien:angelus', 'beringer:regina-caeli']);
	});

	it('Laudate Dominum de sainte Mechtilde : trois fois chaque jour de l’année, après l’Angélus ou le Regina cæli', () => {
		for (const j of CALENDRIER) {
			const l = ligne(calculer(j.date), 'prog:angelus')!;
			expect(l.heures, j.date).toHaveLength(3);
			const t = l.sections.filter((s) => s.genre === 'texte').map((s) => s.texte);
			const k = t.indexOf('gueranger:laudate-dominum');
			expect(t.lastIndexOf('gueranger:laudate-dominum'), j.date).toBe(k);
			expect(['paroissien:angelus', 'beringer:regina-caeli'], j.date).toContain(t[k - 1]);
			// aucune heure propre : le psaume est dit à chacune des trois
			expect(l.sections.find((s) => s.texte === 'gueranger:laudate-dominum')?.heure, j.date).toBeUndefined();
		}
	});

	it('trois offrandes avant le Laudate, à la section du psaume seulement, déclarées composées et sans indulgence', () => {
		for (const d of ['2026-12-01', '2027-04-03']) {
			const l = ligne(calculer(d), 'prog:angelus')!;
			const s = l.sections.filter((x) => x.offrandes);
			expect(s.map((x) => x.texte)).toEqual(['gueranger:laudate-dominum']);
			const o = s[0].offrandes!;
			expect(o.formules.map((f) => f.moment)).toEqual(["À l'aurore", 'À midi', 'Le soir']);
			expect(o.formules).toHaveLength(l.heures!.length);
			expect(o.source).toMatch(/composée pour l’app.*ce ne sont pas les paroles du livre/);
			const psaume = corps('gueranger:laudate-dominum')!;
			for (const f of o.formules) expect(psaume).not.toContain(f.texte);
		}
	});

	it('prière du matin : Salve après l’invocation à la Vierge, Crux ave à la fin', () => {
		const s = (ligne(calculer('2026-12-01'), 'prog:priere-du-matin')?.sections ?? [])
			.filter((x) => x.genre !== 'editorial' && x.genre !== 'partie')
			.map((x) => x.texte);
		expect(s).toEqual([
			'paroissien:priere-du-matin',
			// décision du 26 nov. : l'oraison de Prime à la place du paragraphe d'offrande du Paroissien
			'thesaurisons:oraison-de-prime',
			'paroissien:priere-du-matin',
			// décision du 2 déc. : les trois Ave de saint Alphonse après l'Ave, comme le soir (Beringer n° 444)
			'beringer:trois-ave-immaculee-conception',
			'paroissien:priere-du-matin',
			// décision du 24 déc. : le Confiteor le soir seulement ; le Paroissien reprend à « Invoquons la sainte Vierge »
			'paroissien:priere-du-matin',
			'beringer:salve-regina',
			// décision du 24 déc. : Vierge, saint Joseph, tous les saints (Tournai, 1893) ; les âmes (Ench. 1952, n° 13)
			'tournai1893:sainte-marie-saint-joseph-tous-les-saints',
			'ench1952:repandez-vos-benedictions',
			'paroissien:priere-du-matin',
			// décision du 24 déc. : une intention et un devoir par jour ; le mardi, l'abandon, moi-même et les litanies
			'desgenettes:acte-d-offrande-pour-les-indulgences',
			'thesaurisons:suscipe',
			'jardin:devoir-envers-moi-meme',
			'sylvain1873:litanies-de-l-humilite',
			undefined, // champ des intentions
			'jahenny:scapulaire-benediction-protection',
			// du 1er au 9 du mois : l'offrande de la neuvaine de réparation (Beringer n° 671)
			'beringer:neuvaine-reparation-sacre-coeur'
		]);
	});

	it('prière du matin : l’offrande des indulgences chaque jour, une intention et un devoir par jour, tous vus dans la semaine ; une supplique chaque jour', () => {
		const INDULGENCES = 'desgenettes:acte-d-offrande-pour-les-indulgences';
		const INTENTIONS = [
			'thesaurisons:suscipe',
			'jardin:acte-d-intention-de-communion-spirituelle-perpetuelle',
			'ench1952:entre-vos-mains-saint-edmond'
		];
		const vues: string[] = [];
		const litanies: string[] = [];
		const devoirs = new Set<string>();
		// du dimanche 6 au samedi 12 décembre 2026
		for (const d of ['06', '07', '08', '09', '10', '11', '12']) {
			const s = ligne(calculer(`2026-12-${d}`), 'prog:priere-du-matin')!.sections;
			const t = s.map((x) => x.texte ?? '');
			const i = t.filter((x) => INTENTIONS.includes(x));
			const v = t.filter((x) => x.startsWith('jardin:devoir-envers-'));
			expect([t.filter((x) => x === INDULGENCES).length, i.length, v.length], d).toEqual([1, 1, 1]);
			// chaque texte sous son seul titre
			expect(s.filter((x) => x.genre === 'editorial' && x.origine === 'prog:priere-du-matin').length, d).toBe(3);
			// jamais deux jours de suite la même (et du samedi au dimanche)
			expect(vues.at(-1), d).not.toBe(i[0]);
			vues.push(i[0]);
			devoirs.add(v[0]);
			if (t.includes('sylvain1873:litanies-de-l-humilite')) litanies.push(d);
		}
		expect(new Set(vues).size).toBe(3);
		expect(vues[0]).not.toBe(vues[6]);
		expect(devoirs.size).toBe(5);
		expect(litanies).toEqual(['06', '08', '10', '12']);
		// les autres jours, la bonne mort en trois parties : lue dans l'ordre, elle est entière
		const parties = ['07', '09', '11'].map((d) => {
			const x = ligne(calculer(`2026-12-${d}`), 'prog:priere-du-matin')!.sections.filter((y) => y.texte === 'beringer:pour-une-bonne-mort');
			expect(x, d).toHaveLength(1);
			return contenuDe(x[0], corps);
		});
		expect(parties.join('\n\n')).toBe(corps('beringer:pour-une-bonne-mort')!.trim());
		// mois eucharistique (avril) et octave de la Fête-Dieu : l'intention est la communion spirituelle (n° 164 : plénière
		// si l'acte est récité chaque jour pendant un mois) ; une seule intention quand même
		for (const d of ['2027-04-13', '2027-04-17', '2027-05-28', '2027-05-31']) {
			const t = ligne(calculer(d), 'prog:priere-du-matin')!.sections.map((x) => x.texte ?? '');
			expect(
				t.filter((x) => INTENTIONS.includes(x)),
				d
			).toEqual([INTENTIONS[1]]);
			expect(t, d).toContain(INDULGENCES);
		}
	});

	it('samedi : pas de don séparé (il est dans le Cœur affligé) ; une seule litanie', () => {
		const jr = calculer('2026-12-12');
		expect(jr.textes.has('beringer:don-crainte')).toBe(false);
		expect(textesDe(jr, 'prog:devotion-samedi')).toContain('beringer:coeur-afflige-de-marie');
		expect(textesDe(jr, 'prog:devotion-samedi').filter((t) => t?.includes('litanies'))).toHaveLength(0);
		expect(textesDe(jr, 'prog:chapelet').filter((t) => t?.includes('litanies'))).toEqual([
			'lefebvre1870:litanies-notre-dame-des-sept-douleurs'
		]);
	});

	it('septembre : les sept Douleurs chaque jour, sans don ni Cœur affligé', () => {
		const jr = calculer('2027-09-04');
		expect(ligne(jr, 'prog:sept-douleurs-septembre')).toBeDefined();
		expect(jr.textes.has('beringer:coeur-afflige-de-marie')).toBe(false);
		expect([...jr.textes.keys()].some((t) => t.startsWith('beringer:don-'))).toBe(false);
	});

	it('premier samedi : sa ligne, avec la demande de Notre-Dame et ses prières ; le chapelet n’en parle plus', () => {
		const jr = calculer('2027-01-02');
		const l = jr.lignes.find((x) => x.id.endsWith('premier-samedi-du-mois'))!;
		expect(l.titre).toBe('Cinq premiers samedis du mois — 2/5');
		expect(l.sections.flatMap((s) => s.texte ?? [])).toEqual(PREMIER_SAMEDI);
		expect(ligne(jr, 'prog:chapelet')!.annotations.map((a) => a.texte)).not.toContainEqual(expect.stringMatching(/premiers samedis/i));
	});

	it('neuvaine de Noël : la partie du jour seulement, avec le compteur', () => {
		const l = calculer('2026-12-18').lignes.find((x) => x.id.endsWith('neuvaine-de-noel'))!;
		expect(l.titre).toMatch(/3\/9/);
		const s = l.sections[0];
		expect(extraire(corps(s.texte!)!, s.extrait, s.rang)).toMatch(/^### Troisième jour/);
	});

	it('une pratique du plan déjà dite dans la journée annote la ligne qui la porte', () => {
		// neuvaine à saint Michel (20-28 sept.) : le chapelet de saint Michel est déjà dit chaque jour, sur sa propre ligne
		const jr = calculer('2027-09-21');
		expect(jr.fusions.some((f) => f.texte === 'jardin:chapelet-de-saint-michel-archange' && f.vers === 'prog:couronne-angelique')).toBe(
			true
		);
		expect(
			ligne(jr, 'prog:couronne-angelique')!
				.annotations.map((a) => a.texte)
				.join()
		).toMatch(/Michel/);
	});

	describe('chapelet de saint Michel chaque matin, chapelet des Morts retiré (décisions du 28 déc. 2026)', () => {
		const ANGELIQUE = 'jardin:chapelet-de-saint-michel-archange';
		const LIGNE = 'prog:couronne-angelique';
		const annee = CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps }));
		const mots = (t: string) => t.split(/\s+/).join(' ');
		it('chaque jour de l’année : une ligne à elle, le matin, au rang optionnel, le texte entier et une seule fois', () => {
			const entree = PROGRAMME.entrees.find((e) => e.id === LIGNE)!;
			expect(entree.rang).toBe('supererogatoria');
			expect(entree.quand).toBeUndefined();
			for (const jr of annee) {
				const l = ligne(jr, LIGNE)!;
				expect(l, jr.date).toBeDefined();
				expect(l.rang, jr.date).toBe('supererogatoria');
				expect(l.moment, jr.date).toBe('matin');
				expect(jr.textes.get(ANGELIQUE), jr.date).toEqual([LIGNE]);
				const dits = l.sections.filter((s) => s.genre === 'texte');
				expect(
					dits.every((s) => s.texte === ANGELIQUE && s.origine === LIGNE),
					jr.date
				).toBe(true);
				expect(mots(dits.map((s) => contenuDe(s, corps)).join('\n\n')), jr.date).toBe(mots(corps(ANGELIQUE)!));
				// la notice des promesses est repliée, jamais comptée comme prière dite
				expect(l.sections[0], jr.date).toMatchObject({ genre: 'notice', texte: 'moissaintmichel1893:origine-couronne-angelique' });
				expect(l.sections[0].titre, jr.date).toMatch(/révélation privée/);
				expect(jr.conflits, jr.date).toEqual([]);
			}
		});
		it('le matin : après la prière du matin et le cordon de saint Joseph, avant l’Angélus', () => {
			for (const jr of annee) {
				const ids = jr.lignes.map((l) => l.id);
				const k = ids.indexOf(LIGNE);
				expect(k, jr.date).toBeGreaterThan(ids.indexOf('prog:priere-du-matin'));
				expect(k, jr.date).toBeLessThan(ids.indexOf('prog:angelus'));
				for (const avant of ['prog:cordon-gloria', 'prog:purete-saint-joseph', 'prog:devotion-mercredi'])
					if (ids.includes(avant)) expect(k, `${jr.date} ${avant}`).toBeGreaterThan(ids.indexOf(avant));
			}
		});
		it('le texte est celui de Beringer 1925 (n° 913), non plus celui du livret ; la prière de Léon XIII le suit', () => {
			const t = corps(ANGELIQUE)!;
			expect(t).toMatch(/^℣\. O Dieu, venez à mon aide\.\n℟\. Hâtez-vous, Seigneur, de me secourir\.\n\nGloire soit au Père, etc\./);
			expect(t.match(/^### \d\. Un \*Pater\* et trois \*Ave Maria\* au \*\S+\* chœur des anges\.$/gm)).toHaveLength(9);
			expect(t).toContain('dignes d’être enflammés d’une parfaite charité');
			expect(t.indexOf('[r]On récite ensuite quatre *Pater*')).toBeGreaterThan(t.indexOf('### 9. '));
			expect(t).toContain('en la présence de votre puissante et auguste Majesté');
			// l'ancien français du livret (« Raccolta, 1910 ») et sa notice sans source
			for (const ancien of ['grand prince des milices célestes', 'brûler du feu de la charité parfaite', 'Antonia d’Astonaco'])
				expect(t).not.toContain(ancien);
			expect(t.indexOf('## Prière à saint Michel Archange')).toBeGreaterThan(t.indexOf('## Prière\n'));
			expect(t).toMatch(/Saint Michel Archange, défendez-nous dans le combat ; soyez notre secours[^\n]+Ainsi soit-il\.$/);
		});
		it('un texte retouché par l’utilisateur, où les ancres manquent, se montre en entier, jamais une page vide', () => {
			const sien = '## Ma couronne\n\nSaint Michel, tel que je le prie.';
			const jr = calculer('2026-12-29', PROGRAMME, { corps: (id: string) => (id === ANGELIQUE ? sien : corps(id)) });
			const dits = ligne(jr, LIGNE)!.sections.filter((s) => s.genre === 'texte');
			expect(dits.map((s) => contenuDe(s, () => sien))).toEqual([sien]);
		});
		it('il n’est plus redit le mardi ; pendant la neuvaine, la pratique du plan annote la ligne', () => {
			const mardi = annee.find((jr) => new Date(jr.date + 'T12:00:00').getDay() === 2)!;
			expect(ligne(mardi, 'prog:devotion-mardi')!.sections[0].texte).toBe('hortus:saint-gabriel-hors-de-sa-fete');
			for (const jr of annee) expect(textesDe(jr, 'prog:devotion-mardi'), jr.date).not.toContain(ANGELIQUE);
		});
		it('saint Gabriel : la fête n’est nommée que le 24 mars, en français et en latin (décisions des 29 et 30 déc. 2026)', () => {
			const HORS = 'hortus:saint-gabriel-hors-de-sa-fete';
			const FETE = 'jardin:a-saint-gabriel-archange';
			for (const jr of annee) {
				expect(jr.textes.has(FETE), jr.date).toBe(jr.date.endsWith('-03-24'));
				if (jr.date.endsWith('-03-24')) expect(jr.textes.has(HORS), jr.date).toBe(false);
			}
			expect(corps(HORS)).toContain(
				'accordez-nous dans votre bonté que, l’honorant sur la terre, nous ressentions sa protection dans le ciel'
			);
			expect(corps(HORS)).not.toContain('fête');
			const latin = (id: string) => corps(id)!.match(/\*Deus, qui inter[^*]*\*/)![0];
			expect(latin(FETE)).toContain('qui festum ejus celebramus in terris');
			// un seul mot change, selon la rubrique du Missel
			expect(latin(HORS)).toBe(latin(FETE).replace('festum', 'commemorationem'));
			expect(corps(FETE)).toContain('qu’honorant sa fête sur la terre');
			// un 24 mars qui tombe un mardi : l’oraison de la fête, une seule fois
			const mardi24 = journee(PROGRAMME, { jour: { ...jourDe('2027-03-24'), date: '2026-03-24' }, corps });
			expect(ligne(mardi24, 'prog:devotion-mardi')!.sections[0].texte).toBe(FETE);
			expect(mardi24.textes.has(HORS)).toBe(false);
		});
		it('le chapelet des Morts n’est plus dit aucun jour ; son texte reste dans la bibliothèque, le lundi garde ses prières', () => {
			for (const jr of annee) expect(jr.textes.has('beringer:chapelet-des-morts'), jr.date).toBe(false);
			expect(corps('beringer:chapelet-des-morts')).toBeTruthy();
			const lundis = annee.filter((jr) => new Date(jr.date + 'T12:00:00').getDay() === 1);
			expect(lundis.length).toBeGreaterThan(50);
			// à Noël, à Pâques, à la Pentecôte et aux fêtes de la Vierge, la prière de la fête prend la place (31 déc.)
			const deFete = lundis.filter((jr) => DEVOTIONS_DE_FETE.includes(ligne(jr, 'prog:devotion-lundi')!.sections[0].texte!));
			expect(deFete.map((jr) => jr.date)).toEqual(['2026-12-28', '2027-03-29', '2027-04-05', '2027-05-17']);
			for (const jr of deFete) expect(jr.textes.has('paroissien:de-profundis'), jr.date).toBe(false);
			for (const jr of lundis.filter((x) => !deFete.includes(x))) {
				const s = ligne(jr, 'prog:devotion-lundi')!.sections;
				expect(s[0], jr.date).toMatchObject({ texte: 'paroissien:de-profundis' });
				expect(s[0].titre, jr.date).toBeUndefined();
				expect(s[1].texte, jr.date).toMatch(/^gertrude:(quatre-prieres-morts|pater-pour-les-morts)$/);
			}
		});
	});

	it('prière de sainte Gertrude à la fin de l’office du saint, avec son nom', () => {
		const jr = calculer('2026-12-03'); // S. François Xavier, Confesseur
		const s = jr.lectures.find((l) => l.id === 'lec:saint')!.sections[0];
		expect(s.texte).toBe('gertrude:a-un-confesseur');
		expect(s.nom).toBe('François-Xavier');
	});

	it('un invité dont l’hôte est désactivé devient une ligne à part', () => {
		const jr = calculer('2026-12-01', PROGRAMME, { reglages: [{ id: 'prog:angelus', actif: false }] });
		expect(ligne(jr, 'prog:angelus')).toBeUndefined();
		expect(textesDe(jr, 'prog:fleche-d-or')).toEqual(['janvier:fleche-d-or']);
	});

	it('un ajout personnel passe par la garde : un texte déjà dit est retiré et signalé', () => {
		const perso = {
			id: 'perso:1',
			titre: 'Mes litanies',
			revision: 1,
			source: 'ajout personnel',
			page: { moment: 'soir' as const, ordre: 95, sections: [{ texte: 'beringer:sub-tuum' }] }
		};
		const jr = calculer('2026-12-01', PROGRAMME, { reglages: [{ id: 'perso:1', entree: perso }] });
		expect(jr.conflits).toEqual([{ texte: 'beringer:sub-tuum', garde: 'prog:priere-du-soir', retire: 'perso:1' }]);
	});

	it('la liste d’avant la refonte aurait été refusée (doublons du mercredi et du samedi)', () => {
		const ancien: Programme = {
			...PROGRAMME,
			entrees: [
				...PROGRAMME.entrees,
				{
					id: 'x:devotion-mercredi',
					titre: 'ancienne',
					revision: 1,
					source: 'test',
					page: { moment: 'journee', ordre: 1, sections: [{ texte: 'beringer:saint-joseph-purete' }] }
				}
			]
		};
		expect(calculer('2026-12-02', ancien).conflits.map((c) => c.texte)).toEqual(['beringer:saint-joseph-purete']);
	});

	it('les réglages : ordre et durée changés, entrée livrée désactivée', () => {
		const e = appliquerReglages(PROGRAMME.entrees, [
			{ id: 'prog:chapelet', ordre: 5, duree: 25, modifieLe: '' },
			{ id: 'prog:brigitte', actif: false, modifieLe: '' }
		]);
		expect(e.find((x) => x.id === 'prog:chapelet')).toMatchObject({ duree: 25, page: { ordre: 5 } });
		expect(e.some((x) => x.id === 'prog:brigitte')).toBe(false);
	});

	it('textes à fournir du jour', () => {
		expect(
			calculer('2027-03-03')
				.a_fournir.map((a) => a.quoi)
				.join()
		).toMatch(/Chemin de croix/);
	});
});

describe('contexte dévotionnel et couverture (lot « Dimensions »)', () => {
	const avec = (date: string) => calculer(date, PROGRAMME, { cycles: CYCLES, dimensions, vocabulaire: VOCABULAIRE });

	it('vendredi → Passion, avec sa source ; couverte par la dévotion du vendredi', () => {
		const jr = avec('2026-12-04');
		expect(jr.contexte.objets).toContain('passion');
		expect(jr.contexte.sources).toContainEqual({ dimension: 'objet', valeur: 'passion', de: 'vendredi' });
		expect(jr.couverture.objet.find((c) => c.valeur === 'passion')?.par).toContain('prog:devotion-vendredi');
	});

	it('juillet → Précieux Sang ; Carême → réparation ; temps pascal → action de grâces', () => {
		expect(avec('2027-07-09').contexte.sources).toContainEqual({ dimension: 'objet', valeur: 'precieux-sang', de: 'mois de juillet' });
		expect(avec('2027-03-03').contexte.fins).toEqual(['reparation']);
		expect(avec('2027-04-06').contexte.fins).toEqual(['action-de-graces']);
		expect(avec('2026-12-02').contexte.fins).toEqual([]); // le thème de la semaine du mois n'est pas adopté
	});

	it('fête du sanctoral : le saint est noté ; fête de la Vierge : objet ajouté', () => {
		expect(avec('2026-12-03').contexte.sanctoral).toMatch(/François-Xavier/);
		expect(avec('2026-12-08').contexte.objets).toContain('sainte-vierge');
	});

	it('manques : les valeurs non couvertes, les fins principales marquées requises', () => {
		const jr = avec('2026-12-01');
		const couvertes = new Set(jr.couverture.fin.map((c) => c.valeur));
		for (const m of jr.manques) expect(couvertes.has(m.valeur) && m.dimension === 'fin').toBe(false);
		for (const m of jr.manques.filter((x) => x.dimension === 'fin' && VOCABULAIRE.fins_principales.includes(x.valeur)))
			expect(m.requis).toBe(true);
	});

	it('sans cycles ni dimensions : contexte vide, mêmes lignes', () => {
		const a = calculer('2026-12-04');
		expect(a.contexte.objets).toEqual([]);
		expect(a.lignes).toEqual(avec('2026-12-04').lignes);
	});
});

describe('prières de sainte Gertrude dans la dévotion du jour (demande du 22 nov.)', () => {
	const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
	it('une seule par jour, du thème du jour, et toutes reviennent au fil des semaines', () => {
		const vues = new Map<string, Set<string>>();
		for (const j of CALENDRIER) {
			const k = new Date(j.date + 'T12:00:00').getDay();
			const l = ligne(calculer(j.date), `prog:devotion-${JOURS[k]}`);
			if (!l) continue;
			const g = l.sections.filter((s) => s.texte?.startsWith('gertrude:'));
			// lundi ou vendredi de fête : la prière de la fête seule (31 déc.)
			if ([1, 5].includes(k) && l.sections.some((s) => DEVOTIONS_DE_FETE.includes(s.texte!))) {
				expect(g, j.date).toHaveLength(0);
				continue;
			}
			expect(g, j.date).toHaveLength(1);
			if (!vues.has(JOURS[k])) vues.set(JOURS[k], new Set());
			vues.get(JOURS[k])!.add(g[0].texte!);
		}
		expect([...vues.values()].map((v) => v.size)).toEqual([3, 2, 4, 2, 1, 8, 6]);
		// le salut des plaies est dit chaque jour dans les quinze oraisons (décision du 4 déc.) : il a quitté la roue
		expect(vues.get('vendredi')).not.toContain('gertrude:salut-plaies');
		expect(vues.get('vendredi')).toContain('gertrude:autre-salut-plaies');
		expect(vues.get('samedi')).toContain('gertrude:salutation-d-or');
	});
});

describe('salut des plaies de sainte Gertrude (décisions des 4 et 25 déc. 2026) : chaque jour, cinq fois, comme le livre', () => {
	const ID = 'prog:salut-plaies';
	const CONSIGNE = '*À dire cinq fois par jour ; l’offrande suit la cinquième salutation.*'.replaceAll('’', "'");
	it('sa propre ligne les 364 jours, juste après les quinze oraisons, qui ne le portent plus', () => {
		expect(CALENDRIER).toHaveLength(364);
		for (const j of CALENDRIER) {
			const jr = calculer(j.date);
			const apports = jr.lignes.flatMap((l) => l.sections.filter((s) => s.texte === 'gertrude:salut-plaies').map(() => l.id));
			expect(apports, j.date).toEqual([ID]);
			expect(textesDe(jr, 'prog:brigitte'), j.date).toEqual(['jardin:les-quinze-oraisons-de-sainte-brigitte']);
			const k = jr.lignes.findIndex((l) => l.id === ID);
			expect(jr.lignes[k - 1].id, j.date).toBe('prog:brigitte');
		}
	});
	it('cinq récitations, sans heure (donc sans rappel) ; la pièce entière, telle quelle', () => {
		const l = ligne(calculer('2026-12-04'), ID)!;
		expect(recitations(l)).toBe(5);
		expect(l.heures).toBeUndefined();
		expect(l.sections[0]).toMatchObject({ genre: 'editorial', contenu: CONSIGNE });
		expect(l.sections[1]).toMatchObject({ genre: 'texte', texte: 'gertrude:salut-plaies' });
		expect(l.sections[1].extrait).toBeUndefined();
		const t = corps('gertrude:salut-plaies')!;
		expect(t).toContain('dites cinq fois par jour pendant trois ans cette prière');
		expect(t).toContain('### Offrande qui suit les cinq salutations.');
	});
	it('des heures réglées par l’utilisateur remplacent les cinq fois', () => {
		const reglages = [{ id: ID, heures: ['09:00', '21:00'], modifieLe: '' }];
		expect(recitations(ligne(calculer('2026-12-04', PROGRAMME, { reglages }), ID)!)).toBe(2);
	});
	it('n’ajoute aucune indulgence au bilan : la pièce n’a pas de concession', () => {
		expect(INDULGENCES.fiches['gertrude:salut-plaies']).toBeUndefined();
		const jr = calculer('2026-12-04');
		const sans = { ...jr, lignes: jr.lignes.filter((l) => l.id !== ID) };
		const possibles = (x: Journee) => indulgencesDuJour(x, () => 0, new Map(), INDULGENCES).possibles;
		expect(possibles(jr)).toEqual(possibles(sans));
	});
});

describe('neuvaines à saint Joseph du 10 au 18 mars : une année sur deux (décision du 25 déc. 2026)', () => {
	const MONTREAL = 'prog:neuvaine-saint-joseph-montreal';
	const PLAN_JOSEPH = 'plan:neuvaine-a-s-joseph';
	it.each([
		['2026-2027', 2027, MONTREAL],
		['2027-2028', 2028, PLAN_JOSEPH],
		['2028-2029', 2029, MONTREAL],
		['2029-2030', 2030, PLAN_JOSEPH]
	])('%s : une seule des deux, les neuf jours (ligne propre, ou note là où les Douleurs sont déjà dites)', (annee, an, attendue) => {
		const cal = calendrierDe(annee);
		const plan = planDe(cal);
		const vues = cal.flatMap((jour) => {
			const jr = journee(PROGRAMME, { jour, pratiques: plan, corps });
			const ids = jr.lignes.flatMap((l) => [l.id, ...l.annotations.map((a) => a.source)]);
			return ids.filter((x) => x === MONTREAL || x === PLAN_JOSEPH).map((x) => [jour.date, x]);
		});
		expect(vues).toEqual(joursAvant(`${an}-03-19`, 9).map((d) => [d, attendue]));
	});
});

describe('prière de trente jours : tout le mois de mai (décision du 25 déc. 2026)', () => {
	it('les trente et un jours', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), 'prog:trentaine-sainte-vierge')).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-06-01', 31));
	});
});

describe('archiconfréries intégrées (décisions du 22 nov.)', () => {
	const textes = (date: string, id: string) => (ligne(calculer(date), id)?.sections ?? []).map((s) => s.texte);
	it('âmes du purgatoire : la prière du jour chaque soir, sauf le lundi', () => {
		expect(textes('2026-12-01', 'prog:priere-du-soir')).toContain('beringer:ames-purgatoire-mardi');
		expect(textes('2026-11-30', 'prog:priere-du-soir').some((t) => t?.startsWith('beringer:ames-purgatoire'))).toBe(false);
	});
	it('premier vendredi : prière réparatrice et rénovation de la Garde d’honneur', () => {
		expect(textes('2026-12-04', 'prog:devotion-vendredi')).toEqual(
			expect.arrayContaining(['garde1886:priere-reparatrice', 'garde1886:renovation-enrolement'])
		);
		expect(textes('2026-12-11', 'prog:devotion-vendredi')).not.toContain('garde1886:priere-reparatrice');
	});
	it('août : la louange du jour (Desgenettes) dans la dévotion du jour', () => {
		const l = ligne(calculer('2027-08-03'), 'prog:devotion-mardi');
		expect(l?.sections.find((s) => s.texte === 'desgenettes:louanges-de-la-semaine')?.extrait?.section).toBe('## Le mardi.');
		expect(textes('2027-07-06', 'prog:devotion-mardi')).not.toContain('desgenettes:louanges-de-la-semaine');
	});
	it('février et fête de la Sainte Famille ; consécrations le jour de leur fête', () => {
		expect(textes('2027-02-03', 'prog:priere-du-soir')).toContain('beringer:a-la-sainte-famille');
		expect(textes('2027-01-10', 'prog:priere-du-soir')).toContain('beringer:a-la-sainte-famille');
		expect(textes('2027-06-04', 'prog:priere-du-matin')).toContain('garde1886:consecration-coeur-de-jesus');
		expect(textes('2027-08-22', 'prog:priere-du-matin')).toContain('desgenettes:oraison-consecration-coeur-de-marie');
		expect(textes('2027-02-09', 'prog:priere-du-matin')).toContain('janvier:consecration-archiconfrerie');
		expect(textes('2027-02-10', 'prog:priere-du-matin')).not.toContain('janvier:consecration-archiconfrerie');
	});
});

describe('neuvaine à la très sainte Trinité (demande du 26 nov.)', () => {
	const ID = 'prog:neuvaine-trinite';
	const ORDINAUX = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
	const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
	it('tombe sur neuf jours, du samedi vigile de la Pentecôte au dimanche de la Trinité', () => {
		expect(jours).toEqual([
			'2027-05-15',
			'2027-05-16',
			'2027-05-17',
			'2027-05-18',
			'2027-05-19',
			'2027-05-20',
			'2027-05-21',
			'2027-05-22',
			'2027-05-23'
		]);
		expect(jourDe('2027-05-15').office).toBe('Vigile de la Pentecôte');
		expect(jourDe('2027-05-23').office).toBe('Très Sainte Trinité');
	});
	it('chaque date porte son jour de la neuvaine ; la consécration de dom Marmion le jour de la Trinité seulement', () => {
		jours.forEach((date, k) => {
			const sections = ligne(calculer(date), ID)!.sections;
			const titres = sections.filter((s) => s.genre === 'editorial').map((s) => s.contenu);
			expect(titres, date).toEqual([expect.stringMatching(new RegExp(`^### ${ORDINAUX[k]} jour de la neuvaine`))]);
			const textes = sections.map((s) => s.texte);
			expect(textes, date).toEqual(
				expect.arrayContaining([
					'beringer:trinite-adoration-action-de-graces',
					'beringer:trinite-trois-offrandes',
					'beringer:trinite-toute-puissance'
				])
			);
			expect(textes.includes('thibaut:marmion-consecration-trinite'), date).toBe(k === 8);
		});
	});
});

const ORDINAUX = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Les n jours qui précèdent une date (AAAA-MM-JJ), dans l'ordre. */
const joursAvant = (date: string, n: number) =>
	Array.from({ length: n }, (_, k) => {
		const d = new Date(date + 'T12:00:00');
		d.setDate(d.getDate() - n + k);
		return iso(d);
	});

describe('neuvaine au Sacré-Cœur avant le premier vendredi (Petit bréviaire, demande du 26 nov.)', () => {
	const ID = 'prog:neuvaine-premier-vendredi';
	const premiersVendredis = CALENDRIER.filter((j) => {
		const d = new Date(j.date + 'T12:00:00');
		return d.getDay() === 5 && d.getDate() <= 7;
	}).map((j) => j.date);
	const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
	it('les neuf jours qui finissent le jeudi, veille de chaque premier vendredi de 2026-2027', () => {
		expect(premiersVendredis).toHaveLength(12);
		const fin = CALENDRIER[CALENDRIER.length - 1].date;
		const attendus = [...premiersVendredis, '2027-12-03']
			.flatMap((v) => joursAvant(v, 9))
			.filter((d) => d >= CALENDRIER[0].date && d <= fin);
		expect(jours).toEqual(attendus);
		expect(jours.slice(0, 5)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']);
		expect(jours.slice(-4)).toEqual(['2027-11-24', '2027-11-25', '2027-11-26', '2027-11-27']);
	});
	it('chaque date porte son jour ; amende honorable et consécration le neuvième jour seulement', () => {
		for (const v of premiersVendredis.slice(1)) {
			joursAvant(v, 9).forEach((date, k) => {
				const sections = ligne(calculer(date), ID)!.sections;
				const titres = sections.filter((s) => s.genre === 'editorial').map((s) => s.contenu);
				expect(titres[0], date).toMatch(new RegExp(`^### ${ORDINAUX[k]} jour de la neuvaine`));
				const textes = sections.filter((s) => s.genre === 'texte');
				expect(textes[0].texte, date).toBe('breviaire-sc:neuvaine');
				expect(
					textes.slice(1).map((s) => s.extrait?.section),
					date
				).toEqual(k === 8 ? ['## ∗ Amende honorable au Sacré-Cœur', '## ∗ Consécration au Sacré-Cœur de Jésus'] : []);
				expect(new Date(date + 'T12:00:00').getDay() === 4 || k < 8, date).toBe(true);
			});
		}
	});
});

describe('neuvaine de la sainte Face (Janvier 1895), avant la fête de saint Pierre', () => {
	const ID = 'prog:neuvaine-sainte-face';
	const ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
	it('du 20 au 28 juin, chaque jour sa méditation, l’ouverture et les prières du premier jour', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-06-29', 9));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			const jourDuLivre = s.filter((x) => x.extrait?.section?.startsWith('## ')).map((x) => x.extrait!.section);
			expect(jourDuLivre, date).toEqual([expect.stringMatching(new RegExp(`^## ${ROMAINS[k]}e?r? jour\\. `))]);
			expect(
				s.some((x) => x.extrait?.de === 'Seigneur, je veux rechercher votre Face'),
				date
			).toBe(k > 0);
			expect(
				s.some((x) => x.extrait?.section === '### Prières'),
				date
			).toBe(k > 0 && k < 8);
			for (const x of s) expect(extraire(corps(x.texte!)!, x.extrait), date).not.toContain('Voir le Ier jour');
		});
	});
});

describe('dimanches de saint Jean Berchmans et de saint Stanislas Kostka (Jardin de l’âme)', () => {
	const dimanches = (id: string) => CALENDRIER.filter((j) => ligne(calculer(j.date), id)).map((j) => j.date);
	const titre = (date: string, id: string) => ligne(calculer(date), id)!.sections.find((s) => s.genre === 'editorial')?.contenu;
	it('les cinq dimanches avant le 13 août 2027, chacun son rang', () => {
		const d = dimanches('prog:cinq-dimanches-berchmans');
		expect(d).toEqual(['2027-07-11', '2027-07-18', '2027-07-25', '2027-08-01', '2027-08-08']);
		expect(d.map((x) => titre(x, 'prog:cinq-dimanches-berchmans'))).toEqual([
			'### Premier dimanche',
			'### Deuxième dimanche',
			'### Troisième dimanche',
			'### Quatrième dimanche',
			'### Cinquième et dernier dimanche'
		]);
	});
	it('les dix dimanches avant le 13 novembre 2027', () => {
		const d = dimanches('prog:dix-dimanches-stanislas');
		expect(d).toHaveLength(10);
		expect(d[0]).toBe('2027-09-05');
		expect(d[9]).toBe('2027-11-07');
		expect(d.every((x) => new Date(x + 'T12:00:00').getDay() === 0)).toBe(true);
		expect(titre(d[0], 'prog:dix-dimanches-stanislas')).toBe('### Premier dimanche');
		expect(titre(d[9], 'prog:dix-dimanches-stanislas')).toBe('### Dixième et dernier dimanche');
	});
});

describe('neuvaine à saint François d’Assise (Québec 1867), du 25 septembre au 3 octobre', () => {
	const ID = 'prog:neuvaine-saint-francois';
	it('chaque jour : l’hymne, la vertu du jour sans les renvois, le répons de la fin', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-10-04', 9));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual(['## Au commencement de chaque exercice', `## ${k + 1}${k ? 'e' : 'er'} jour`, '## A la fin de chaque exercice']);
			for (const x of s) {
				const t = extraire(corps(x.texte!)!, x.extrait)!;
				expect(t, date).toBeTruthy();
				expect(t, date).not.toMatch(/page 3[79]\./);
			}
		});
	});
});

describe('neuvaine pour la fête de saint Joseph (Confrérie de Montréal), du 10 au 18 mars', () => {
	const ID = 'prog:neuvaine-saint-joseph-montreal';
	const ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
	it('la prière préparatoire, puis la vertu du jour', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-03-19', 9));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual(['## Prière préparatoire', `## ${ORD[k]} jour`]);
			for (const x of s) expect(extraire(corps(x.texte!)!, x.extrait), date).toBeTruthy();
		});
	});
});

describe('neuvaine à saint François-Xavier (Québec 1880), aux dates de Beringer : 4-12 mars, veille le 3', () => {
	it('la veille, la considération préparatoire ; puis neuf jours (4-12 mars 2027) : considération du jour, prières, litanies', () => {
		const ID = 'prog:neuvaine-saint-francois-xavier';
		const JOURS = ['Premier', 'Second', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Dernier'];
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-03-13', 10));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			const attendu = k === 0 ? ['## Considération pour la veille de la neuvaine'] : [`## ${JOURS[k - 1]} jour`, undefined, undefined];
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual(attendu);
			if (k > 0)
				expect(
					s.slice(1).map((x) => x.texte),
					date
				).toEqual(['xavier1880:prieres-neuvaine', 'xavier1880:litanies-saint-francois-xavier']);
			const t = extraire(corps(s[0].texte!)!, s[0].extrait)!;
			expect(t, date).toBeTruthy();
			expect(t, date).not.toMatch(/page 41/);
		});
	});
});

describe('neuvaine à saint Joseph pour une grâce particulière (Confrérie de Montréal), sans date', () => {
	it('recueil de circonstance : la pièce a ses neuf jours, mais n’entre dans aucune journée', () => {
		const ID = 'confreriejoseph:neuvaine-grace-particuliere';
		const t = corps(ID)!;
		expect(t.match(/^## .*$/gm)).toEqual([
			'## Prière préparatoire',
			...['Ier', 'IIe', 'IIIe', 'IVe', 'Ve', 'VIe', 'VIIe', 'VIIIe', 'IXe'].map((n) =>
				expect.stringMatching(new RegExp(`^## ${n} jour\\. Saint Joseph`))
			)
		]);
		for (const j of CALENDRIER) {
			const jr = calculer(j.date);
			expect(
				[...jr.lignes, ...jr.lectures].some((l) => l.sections.some((x) => x.texte === ID)),
				j.date
			).toBe(false);
		}
	});
});

describe('neuvaine au Saint-Esprit de saint Alphonse (Tournois 1897), de l’Ascension à la vigile de la Pentecôte', () => {
	it('dix jours, 6-15 mai 2027 : une méditation par jour, dans l’ordre', () => {
		const ID = 'prog:neuvaine-saint-esprit';
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-05-16', 10));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual([`## ${k + 1}${k ? 'e' : 're'} méditation`]);
			expect(extraire(corps(s[0].texte!)!, s[0].extrait), date).toMatch(/### Affections et prières/);
		});
	});
});

describe('méditations de l’Avent de saint Alphonse (Tournois 1897), demande du 28 nov.', () => {
	const ID = 'prog:meditations-avent';
	const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
	const rang = (t: string) => `${t[3]}${t[3] === '1' ? 'er' : 'e'}`;
	const lecture = (date: string) => calculer(date).lectures.find((l) => l.id === ID);
	it('une méditation par jour du temporal, dans l’ordre du livre, jusqu’à la neuvaine de Noël', () => {
		const jours = CALENDRIER.filter((j) => lecture(j.date) && j.date < '2026-12-16');
		// 2026 : du 1er dimanche (29 nov.) au 3e mardi (15 déc.) ; le 3e mercredi tombe le 16, 1er jour de la neuvaine
		expect(jours.map((j) => j.date)).toEqual(joursAvant('2026-12-16', 17));
		for (const j of jours) {
			const s = lecture(j.date)!.sections.filter((x) => x.genre === 'texte');
			const attendu = `## ${rang(j.tempora!)} ${JOURS[Number(j.tempora!.slice(-1))]}`;
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				j.date
			).toEqual([attendu]);
			expect(extraire(corps(s[0].texte!)!, s[0].extrait), j.date).toMatch(/### Affections et prières/);
		}
	});
	it('dans Lecture › Spirituel, comptée dans « Lectures du jour », et non dans la liste de la journée (décision du 28 nov.)', () => {
		const jr = calculer('2026-12-06');
		const l = jr.lectures.find((x) => x.id === ID)!;
		expect([l.section, l.compte]).toEqual(['spirituel', true]);
		expect(decodeURIComponent(l.route)).toBe(`/pratique/${ID}`);
		expect(ligne(jr, ID)).toBeUndefined();
	});
	it('du 16 au 24 décembre, la méditation de la neuvaine de Noël, sans ses affections (déjà dans la neuvaine du plan)', () => {
		const jours = CALENDRIER.filter((j) => j.date >= '2026-12-16' && lecture(j.date)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2026-12-25', 9));
		jours.forEach((date, k) => {
			const s = lecture(date)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => [x.texte, x.extrait?.section?.split(',')[0]]),
				date
			).toEqual([['liguori:meditations-neuvaine-noel', `## ${k + 1}${k ? 'e' : 're'} Méditation`]]);
			const m = extraire(corps(s[0].texte!)!, s[0].extrait)!;
			expect(m, date).not.toMatch(/Affections/);
			// une citation commune (Is., 9, 6) au plus : aucun texte repris
			expect(partIncluse(fragments(m), fragments(corps('liguori:neuvaine-de-noel')!)), date).toBeLessThan(0.02);
		});
		expect(lecture('2026-12-25')).toBeUndefined();
	});
	it('quand l’Avent commence tard, le temporal s’arrête aussi au 16 décembre', () => {
		const tard = { ...jourDe('2026-12-16'), tempora: 'Adv2-6' };
		const jr = journee(PROGRAMME, { jour: tard, pratiques: PLAN, corps });
		const s = jr.lectures.find((l) => l.id === ID)!.sections.filter((x) => x.genre === 'texte');
		expect(s.map((x) => x.texte)).toEqual(['liguori:meditations-neuvaine-noel']);
	});
});

describe('méditations de Noël et de l’Épiphanie de saint Alphonse (Tournois 1897), demande du 2 déc.', () => {
	const ID = 'prog:meditations-noel-epiphanie';
	const lecture = (date: string) => calculer(date).lectures.find((l) => l.id === ID);
	const MOIS: Record<string, string> = { '12': 'décembre', '01': 'janvier' };
	it('une méditation par jour à partir du 25 décembre, datée comme dans le livre, avec ses affections', () => {
		const jours = CALENDRIER.filter((j) => lecture(j.date)).map((j) => j.date);
		expect(jours[0]).toBe('2026-12-25');
		expect(jours.at(-1)).toBe('2027-01-13');
		expect(jours).toHaveLength(20);
		for (const date of jours) {
			const l = lecture(date)!;
			expect([l.section, l.compte]).toEqual(['spirituel', true]);
			const s = l.sections.filter((x) => x.genre === 'texte');
			const jour = Number(date.slice(8));
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual([`## ${jour}${jour === 1 ? 'er' : ''} ${MOIS[date.slice(5, 7)]}`]);
			expect(extraire(corps(s[0].texte!)!, s[0].extrait), date).toMatch(/### Affections et prières/);
		}
		expect(ligne(calculer('2026-12-25'), ID)).toBeUndefined();
	});
	it('ne commence qu’après la neuvaine de Noël, sans recouvrir la méditation de l’Avent', () => {
		expect(lecture('2026-12-24')).toBeUndefined();
		expect(lecture('2027-01-14')).toBeUndefined();
		const ids = (date: string) => calculer(date).lectures.map((l) => l.id);
		expect(ids('2026-12-25')).not.toContain('prog:meditations-avent');
	});
});

describe('neuvaine à sainte Anne (Montréal 1878), du 17 au 25 juillet', () => {
	it('chaque jour sa considération, sans les renvois, puis les prières de la fin', () => {
		const ID = 'prog:neuvaine-sainte-anne';
		const ORD = ['Premier', 'Second', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-07-26', 9));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait?.section?.split('.')[0]),
				date
			).toEqual([
				`## ${ORD[k]} jour`,
				'## Prières que l’on doit faire chaque jour à la fin des Exercices de la Neuvaine'.replace('’', "'")
			]);
			for (const x of s) {
				const t = extraire(corps(x.texte!)!, x.extrait)!;
				expect(t, date).toBeTruthy();
				expect(t, date).not.toMatch(/Voir à la fin/i);
			}
		});
	});
});

describe('neuvaines recopiées des livres de la Bibliothèque catholique (2 janv. 2027)', () => {
	const textes = (date: string, id: string) =>
		ligne(calculer(date), id)!
			.sections.filter((x) => x.genre === 'texte')
			.map((x) => [x.texte, x.extrait?.section?.split('.')[0]]);
	const jours = (id: string) => CALENDRIER.filter((j) => ligne(calculer(j.date), id)).map((j) => j.date);

	it('saint Vincent de Paul (Paris, 1808), du 10 au 18 juillet : le jour, puis la prière pour l’humilité ; pas de seconde litanie', () => {
		const ID = 'prog:neuvaine-saint-vincent-de-paul';
		const ORD = ['Premier', 'Second', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
		expect(jours(ID)).toEqual(joursAvant('2027-07-19', 9));
		jours(ID).forEach((date, k) =>
			expect(textes(date, ID), date).toEqual([
				['vincent1808:neuvaine', `## ${ORD[k]} jour`],
				['vincent1808:humilite', undefined]
			])
		);
	});
	it('saint Joseph (Huguet, 1863), avant le 23 janvier : prière, méditation du jour, litanies ; consécration le dernier jour', () => {
		const ID = 'prog:neuvaine-saint-joseph-janvier';
		expect(jours(ID)).toEqual(joursAvant('2027-01-23', 9));
		jours(ID).forEach((date, k) => {
			const t = textes(date, ID);
			expect(t[0], date).toEqual([
				'huguet1863:prieres-de-chaque-jour',
				'## Prière pour tous les jours de la Neuvaine, avant la méditation'
			]);
			expect(t[1][0], date).toBe('huguet1863:neuvaine-saint-joseph');
			expect(
				t.some(([x]) => x === 'huguet1863:salutation-saint-joseph'),
				date
			).toBe(k === 1);
			expect(
				t.some(([, s]) => s === '## Acte de consécration à saint Joseph'),
				date
			).toBe(k === 8);
		});
	});
	it('aucune autre neuvaine à saint Joseph les mêmes jours', () => {
		for (const date of jours('prog:neuvaine-saint-joseph-janvier'))
			expect(
				calculer(date)
					.lignes.filter((l) => /joseph/.test(l.id))
					.map((l) => l.id),
				date
			).toEqual(['prog:neuvaine-saint-joseph-janvier']);
	});
});

describe('neuvaines qui manquaient au calendrier (2 janv. 2027)', () => {
	const textes = (date: string, id: string) =>
		ligne(calculer(date), id)!
			.sections.filter((x) => x.genre === 'texte')
			.map((x) => x.texte);
	const jours = (id: string) => CALENDRIER.filter((j) => ligne(calculer(j.date), id)).map((j) => j.date);

	it('Notre-Dame de Bon Conseil (Liège, 1887), du 17 au 25 avril : le jour, puis la petite couronne repliée', () => {
		const ID = 'prog:neuvaine-notre-dame-bon-conseil';
		expect(jours(ID)).toEqual(joursAvant('2027-04-26', 9));
		for (const date of jours(ID)) expect(textes(date, ID), date).toEqual(['bonconseil1887:neuvaine', 'bonconseil1887:petite-couronne']);
	});
	it('les âmes du purgatoire (saint Alphonse), du 2 au 10 novembre : prière, peine du jour, prières après', () => {
		const ID = 'prog:neuvaine-ames-du-purgatoire';
		const ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième'];
		expect(jours(ID)).toEqual(joursAvant('2027-11-11', 9));
		jours(ID).forEach((date, k) =>
			expect(
				ligne(calculer(date), ID)!.sections.map((x) => x.extrait?.section),
				date
			).toEqual(['## Prière', `## ${ORD[k]} jour.`, '## Prière à Jésus-Christ,', '## Prions.'])
		);
	});
	it('sainte Philomène, du 1er au 9 août : la considération du jour et l’oraison', () => {
		const ID = 'prog:neuvaine-sainte-philomene';
		expect(jours(ID)).toEqual(joursAvant('2027-08-10', 9));
		for (const date of jours(ID)) expect(textes(date, ID), date).toEqual(['philomene1880:neuvaine', 'philomene1880:neuvaine']);
	});
	it('saints Anges, du 23 septembre au 1er octobre : la communion conseillée le cinquième jour', () => {
		const ID = 'prog:neuvaine-saints-anges';
		expect(jours(ID)).toEqual(joursAvant('2027-10-02', 9));
		for (const date of jours(ID)) expect(textes(date, ID).length, date).toBe(date === '2027-09-27' ? 3 : 2);
	});
	it('sainte Thérèse d’Avila (saint Alphonse), du 6 au 14 octobre : fruit et prière, considération et couronne repliées', () => {
		const ID = 'prog:neuvaine-sainte-therese';
		expect(jours(ID)).toEqual(joursAvant('2027-10-15', 9));
		jours(ID).forEach((date, k) => {
			const t = `liguori1841:therese-${k + 1}`;
			expect(textes(date, ID), date).toEqual([t, t, 'liguori1841:therese-petite-couronne']);
			// les deux morceaux rendent la considération entière
			const [fin, debut] = ligne(calculer(date), ID)!.sections.filter((x) => x.texte === t);
			expect(`${extraire(corps(t)!, debut.extrait)}\n\n${extraire(corps(t)!, fin.extrait)}`, date).toBe(corps(t)!.trim());
		});
	});
});

describe('neuvaine au Très Saint Sacrement (Montréal), les neuf jours qui finissent la veille de la Fête-Dieu', () => {
	it('18-26 mai 2027 ; le 1er jour en entier, ensuite le début et la fin du 1er jour autour de la prière du jour', () => {
		const ID = 'prog:neuvaine-fete-dieu';
		const ORD = ['Ier', 'IIème', 'IIIème', 'IVème', 'Vième', 'VIème', 'VIIème', 'VIIIème', 'IXème'];
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-05-27', 9));
		expect(jourDe('2027-05-27').tempora).toBe('Pent01-4');
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			const titres = s.map((x) => x.extrait!.section);
			if (k === 0) expect(titres, date).toEqual(['## Ier jour']);
			else
				expect(titres, date).toEqual([
					'## Ier jour',
					`## ${ORD[k]} jour`,
					'## Ier jour',
					...(k === 8 ? ['## Prière pour la Cloture de la Neuvaine'] : [])
				]);
			for (const x of s) {
				const t = extraire(corps(x.texte!)!, x.extrait)!;
				expect(t, date).toBeTruthy();
				if (k > 0) expect(t, date).not.toMatch(/etc\.\*/);
			}
		});
	});
});

describe('octave du Patronage de saint Joseph (Huguet, 1859)', () => {
	const ID = 'prog:octave-patronage-saint-joseph';
	it('de la fête au mercredi suivant : un passage différent chaque jour, puis la même prière', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-04-22', 8));
		expect(jourDe('2027-04-14').office).toMatch(/^Patronage de S\. Joseph/);
		expect(jourDe('2027-04-21').office).toMatch(/^Octave de S\. Joseph/);
		const passages = jours.map((date) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.texte),
				date
			).toEqual(['huguet1859:octave-patronage', 'huguet1859:visite-saint-joseph']);
			expect(extraire(corps(s[0].texte!)!, s[0].extrait), date).toMatch(/\*Pratique\.\*/);
			return s[0].extrait!.section;
		});
		expect(passages).toEqual(corps('huguet1859:octave-patronage')!.match(/^## .+$/gm));
	});
});

describe('triduums des trois fêtes de saint Joseph (Confrérie de Montréal)', () => {
	const ID = 'prog:triduums-saint-joseph';
	const parties = (date: string) =>
		ligne(calculer(date), ID)!
			.sections.filter((s) => s.genre === 'texte')
			.map((s) => `${s.extrait?.section?.split('.')[0]} ${s.extrait?.de ? 'jour' : 'triduum'}`);
	it('Fiançailles, 19 mars, Patronage : trois jours, puis la prière du jour de la fête', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual([
			'2026-12-31',
			'2027-01-01',
			'2027-01-02',
			'2027-01-03',
			'2027-03-16',
			'2027-03-17',
			'2027-03-18',
			'2027-03-19',
			'2027-04-11',
			'2027-04-12',
			'2027-04-13',
			'2027-04-14'
		]);
		expect(parties('2027-01-01')).toEqual(['## I triduum']);
		expect(parties('2027-01-03')).toEqual(['## I jour']);
		expect(parties('2027-03-17')).toEqual(['## II triduum']);
		expect(parties('2027-03-19')).toEqual(['## II jour']);
		expect(parties('2027-04-12')).toEqual(['## III triduum']);
		expect(jourDe('2027-04-14').office).toMatch(/^Patronage de S\. Joseph/);
		expect(parties('2027-04-14')).toEqual(['## III jour']);
		for (const d of jours)
			for (const s of ligne(calculer(d), ID)!.sections.filter((x) => x.genre === 'texte'))
				expect(extraire(corps(s.texte!)!, s.extrait), d).toBeTruthy();
	});
});

describe('neuvaine de réparation au Sacré-Cœur, du 1er au 9 de chaque mois (Beringer n° 671)', () => {
	it('l’offrande à la fin de la prière du matin, les jours 1 à 9 de chaque mois seulement', () => {
		const jours = CALENDRIER.filter((j) =>
			ligne(calculer(j.date), 'prog:priere-du-matin')!.sections.some((s) => s.texte === 'beringer:neuvaine-reparation-sacre-coeur')
		).map((j) => j.date);
		expect(jours.length).toBe(12 * 9);
		expect(jours.every((d) => Number(d.slice(8)) <= 9)).toBe(true);
		expect(jours.slice(0, 9)).toEqual(Array.from({ length: 9 }, (_, k) => `2026-12-0${k + 1}`));
	});
});

describe('lot B des archiconfréries intégré (décisions du 26 nov.)', () => {
	const sections = (date: string, id: string) => ligne(calculer(date), id)?.sections ?? [];
	it('chapelet : le fruit propre de chaque mystère après chaque dizaine', () => {
		const s = sections('2026-11-30', 'prog:chapelet'); // lundi : mystères joyeux
		const fruits = s.filter((x) => x.texte === 'rosairevivant1841:fruits-des-quinze-mysteres').map((x) => x.extrait?.section);
		expect(fruits).toEqual([
			'## Premier mystère joyeux',
			'## Second mystère joyeux',
			'## Troisième mystère joyeux',
			'## Quatrième mystère joyeux',
			'## Cinquième mystère joyeux'
		]);
		// chaque fruit suit sa dizaine : il vient après la prière de fin de dizaine, et avant la dizaine suivante
		const k = s.findIndex((x) => x.texte === 'rosairevivant1841:fruits-des-quinze-mysteres');
		expect(s.slice(0, k).some((x) => x.texte === 'fsspx:o-mon-jesus-fatima')).toBe(true);
		expect(
			sections('2026-12-01', 'prog:chapelet').find((x) => x.texte === 'rosairevivant1841:fruits-des-quinze-mysteres')?.extrait?.section
		).toBe('## Premier mystère douloureux');
	});
	// Signalement du 3 déc. (« les mystères sont en double ») : Montfort annonce le mystère avant la dizaine ; le fruit du
	// Rosaire-Vivant, dit après, ne le réannonce pas (ni titre « Premier mystère joyeux », ni intitulé du manuel).
	it('chapelet : chaque mystère annoncé une seule fois, toute l’année', () => {
		const ANNONCE = /^#+ (\d+° |\S+ mystère (joyeux|douloureux|glorieux)\b)/;
		for (const { date } of CALENDRIER) {
			const s = sections(date, 'prog:chapelet');
			const lignes = s
				.map((x) => (x.genre === 'texte' ? extraire(corps(x.texte!)!, x.extrait) : (x.contenu ?? '')) ?? '')
				.flatMap((t) => t.split('\n'));
			const annonces = lignes.filter((l) => ANNONCE.test(l));
			expect(annonces, date).toHaveLength(5);
			expect(new Set(annonces).size, date).toBe(5);
			expect(
				annonces.filter((l) => !/^### \d+° /.test(l)),
				date
			).toEqual([]);
			const fruits = s.filter((x) => x.texte === 'rosairevivant1841:fruits-des-quinze-mysteres');
			expect(fruits, date).toHaveLength(5);
			for (const f of fruits) expect(extraire(corps(f.texte!)!, f.extrait), date).toMatch(/^\*Fruit d[eu] [Mm]ystère :\*/);
		}
	});
	it('mercredi, mardi, juillet et fête du saint Nom', () => {
		const t = (d: string, id: string) => sections(d, id).map((x) => x.texte);
		expect(t('2026-12-02', 'prog:devotion-mercredi')).toContain('cordonjoseph1871:souvenez-vous-a-saint-joseph');
		expect(t('2026-12-01', 'prog:devotion-mardi')).toContain('janvier:priere-de-pie-ix-sainte-face');
		expect(t('2027-07-02', 'prog:devotion-vendredi')).toContain('beringer:offrande-du-precieux-sang');
		expect(t('2027-06-04', 'prog:devotion-vendredi')).not.toContain('beringer:offrande-du-precieux-sang');
		expect(t('2027-01-03', 'prog:saint-nom-de-jesus')).toContain('saintnom1899:petit-office-saint-nom-de-jesus');
		expect(ligne(calculer('2027-01-04'), 'prog:saint-nom-de-jesus')).toBeUndefined();
	});
});

describe('lot A des archiconfréries intégré (décisions du 26 nov.)', () => {
	const t = (date: string, id: string) => (ligne(calculer(date), id)?.sections ?? []).map((s) => s.texte);
	const PREPARATION = [
		'lefebvre1870:protestation-pour-bien-mourir',
		'lefebvre1870:testament-spirituel-saint-charles',
		'lefebvre1870:priere-saint-vincent-ferrier-bonne-mort',
		'lefebvre1870:autre-testament-spirituel',
		'lefebvre1870:priere-sainte-gertrude-ave-candidum'
	];
	it('litanies du vendredi et du samedi : deux par jour, une semaine sur deux, hors des fêtes et du temps pascal (31 déc.)', () => {
		const litanie = (d: string) => t(d, 'prog:chapelet').filter((x) => x?.includes('litanies'));
		const [SACRE_COEUR, PASSION] = ['beringer:litanies-sacre-coeur', 'lefebvre1870:litanies-de-la-passion'];
		const [JARDIN, LEFEBVRE] = ['jardin:litanies-de-notre-dame-des-sept-douleurs', 'lefebvre1870:litanies-notre-dame-des-sept-douleurs'];
		for (const [vendredi, samedi, v, s] of [
			['2027-01-15', '2027-01-16', SACRE_COEUR, JARDIN],
			['2027-01-22', '2027-01-23', PASSION, LEFEBVRE],
			['2027-01-29', '2027-01-30', SACRE_COEUR, JARDIN],
			['2027-02-05', '2027-02-06', PASSION, LEFEBVRE]
		]) {
			expect(litanie(vendredi), vendredi).toEqual([v]);
			expect(litanie(samedi), samedi).toEqual([s]);
		}
		// au temps pascal, la règle du temps l'emporte sur l'alternance
		for (const d of ['2027-04-09', '2027-04-16', '2027-04-23']) expect(litanie(d), d).toEqual([SACRE_COEUR]);
		for (const d of ['2027-04-10', '2027-04-17']) expect([JARDIN, LEFEBVRE], d).not.toContain(litanie(d)[0]);
	});
	it('premier vendredi : un texte de préparation à la mort, qui change chaque mois', () => {
		const premiers = ['2026-12-04', '2027-02-05', '2027-03-05', '2027-05-07', '2027-06-04', '2027-07-02', '2027-08-06', '2027-09-03'];
		const choisis = premiers.map((d) => t(d, 'prog:devotion-vendredi').filter((x) => PREPARATION.includes(x ?? '')));
		for (const c of choisis) expect(c).toHaveLength(1);
		expect(new Set(choisis.flat())).toEqual(new Set(PREPARATION));
		// le 1er janvier (octave de Noël) et le vendredi de Pâques : la joie de la fête l’emporte (31 déc.)
		for (const d of ['2027-01-01', '2027-04-02'])
			expect(
				t(d, 'prog:devotion-vendredi').some((x) => PREPARATION.includes(x ?? '')),
				d
			).toBe(false);
		expect(t('2026-12-11', 'prog:devotion-vendredi').some((x) => PREPARATION.includes(x ?? ''))).toBe(false);
		expect(t('2026-12-04', 'prog:devotion-vendredi')).toEqual(t('2026-12-04', 'prog:devotion-vendredi')); // déterministe
	});
	it('novembre : les âmes les plus oubliées et la délivrance des âmes, une semaine sur deux, le soir', () => {
		const AMES = ['perpetuelsecours1878:ames-les-plus-oubliees', 'precieuxsang1890:priere-delivrance-ames-purgatoire'];
		const soirs = ['2027-11-02', '2027-11-09', '2027-11-16', '2027-11-23'].map((d) =>
			t(d, 'prog:priere-du-soir').filter((x) => AMES.includes(x ?? ''))
		);
		for (const s of soirs) expect(s).toHaveLength(1);
		expect(new Set(soirs.flat())).toEqual(new Set(AMES));
		expect(t('2026-12-01', 'prog:priere-du-soir').some((x) => AMES.includes(x ?? ''))).toBe(false);
	});
	it('1er juillet : consécration au Précieux Sang ; fête de N.-D. du Perpétuel-Secours : consécration de l’Archiconfrérie', () => {
		expect(t('2027-07-01', 'prog:priere-du-matin')).toContain('precieuxsang1890:consecration-au-precieux-sang');
		expect(t('2027-07-02', 'prog:priere-du-matin')).not.toContain('precieuxsang1890:consecration-au-precieux-sang');
		// fête « fixée au dimanche qui précède le 24 juin » (manuel de Montréal, 1878, p. 141) : le 20 juin 2027
		expect(t('2027-06-20', 'prog:priere-du-matin')).toContain('perpetuelsecours1878:consecration-archiconfrerie');
		expect(t('2027-06-27', 'prog:priere-du-matin')).not.toContain('perpetuelsecours1878:consecration-archiconfrerie');
		expect(t('2027-06-22', 'prog:priere-du-matin')).not.toContain('perpetuelsecours1878:consecration-archiconfrerie');
	});
});

describe('supplique de la Médaille miraculeuse (texte donné par l’utilisateur, 27 nov. 2026), le 27 de chaque mois', () => {
	const ID = 'prog:supplique-medaille-miraculeuse';
	it('le 27 de chaque mois seulement, à 17 h 30, sans la rubrique finale dans le texte compté', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours.length).toBeGreaterThanOrEqual(11);
		for (const d of jours) expect(d.slice(8), d).toBe('27');
		const l = ligne(calculer(jours[0]), ID)!;
		const s = l.sections.filter((x) => x.genre === 'texte');
		expect(s.map((x) => x.texte)).toEqual(['utilisateur:supplique-medaille-miraculeuse']);
		const t = extraire(corps(s[0].texte!)!, s[0].extrait)!;
		expect(t.trimEnd().endsWith('dans le Ciel. Ainsi soit-il.')).toBe(true);
		expect(l.sections.some((x) => x.genre === 'editorial' && x.contenu?.includes('Salve Regina'))).toBe(true);
	});
});

describe('neuvaine aux saints Auxiliaires (Hammer 1909, traduction de travail), une ligne pour les quatorze', () => {
	const ID = 'prog:neuvaine-saints-auxiliaires';
	const FETES: [string, string][] = [
		['2026-12-04', 'sainte Barbe'],
		['2027-02-03', 'saint Blaise'],
		['2027-04-23', 'saint Georges'],
		['2027-05-08', 'saint Acace'],
		['2027-06-02', 'saint Érasme'],
		['2027-06-15', 'saint Guy'],
		['2027-07-20', 'sainte Marguerite'],
		['2027-07-25', 'saint Christophe'],
		['2027-07-27', 'saint Pantaléon'],
		['2027-08-08', 'saint Cyriaque'],
		['2027-09-01', 'saint Gilles'],
		['2027-09-20', 'saint Eustache'],
		['2027-10-09', 'saint Denis'],
		['2027-11-25', 'sainte Catherine'],
		['2027-12-04', 'sainte Barbe']
	];
	const saints = (date: string) =>
		ligne(calculer(date), ID)
			?.sections.filter((s) => s.genre === 'texte')
			.map((s) => s.extrait!.section!);
	it('les neuf jours avant chaque fête : prière préparatoire, le saint du moment, prière de la fin', () => {
		const debut = CALENDRIER[0].date;
		const fin = CALENDRIER[CALENDRIER.length - 1].date;
		const attendus = new Set(FETES.flatMap(([f]) => joursAvant(f, 9)).filter((d) => d >= debut && d <= fin));
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual([...attendus].sort());
		for (const [fete, nom] of FETES)
			for (const date of joursAvant(fete, 9).filter((d) => attendus.has(d))) {
				const s = saints(date)!;
				expect(s[0], date).toMatch(/^## Prière préparatoire/);
				expect(s.at(-1), date).toMatch(/^## Prière pour la fin/);
				expect(
					s.some((x) => x.endsWith(nom)),
					`${date} ${nom}`
				).toBe(true);
			}
		// Acace (Martyrologe du 8 mai) : du 29 avril au 7 mai (décision du 2 déc.)
		expect(joursAvant('2027-05-08', 9)[0]).toBe('2027-04-29');
		// recouvrement gardé : Marguerite, Christophe et Pantaléon le 18 juillet
		expect(saints('2027-07-18')!.length).toBe(5);
	});
});

describe('neuvaine aux quatorze saints Auxiliaires, avant l’anniversaire du baptême (profil)', () => {
	const ID = 'prog:neuvaine-quatorze-auxiliaires';
	it('sans date de baptême au profil, elle n’entre dans aucune journée', () => {
		expect(CALENDRIER.filter((j) => ligne(calculer(j.date), ID))).toEqual([]);
	});
	it('avec le baptême au 12 janvier : du 3 au 11 janvier, un jour par méditation, la litanie chaque jour', () => {
		const profil = { bapteme: '01-12' };
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date, PROGRAMME, { profil }), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-01-12', 9));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date, PROGRAMME, { profil }), ID)!.sections.filter((x) => x.genre === 'texte');
			const titres = s.map((x) => x.extrait!.section!.split('.')[0]);
			expect(titres, date).toEqual([
				'## Prière préparatoire (de saint Alphonse de Liguori)',
				`## ${ORDINAUX[k]} jour`,
				'## Litanie des quatorze saints Auxiliaires (pour la dévotion privée)',
				...(k === 8 ? ['## Prière pour la fin de la neuvaine'] : [])
			]);
			for (const x of s) expect(extraire(corps(x.texte!)!, x.extrait)!, date).not.toMatch(/page 240/);
		});
	});
	it('quand : ancre du profil, et rien sans elle', () => {
		const q = { autour: { ancre: { profil: 'bapteme' }, de: -9, a: -1 } };
		expect(vaut(q, { date: '2027-01-11', profil: { bapteme: '01-12' } })).toBe(true);
		expect(vaut(q, { date: '2027-01-12', profil: { bapteme: '01-12' } })).toBe(false);
		expect(vaut(q, { date: '2026-12-31', profil: { bapteme: '01-05' } })).toBe(true);
		expect(vaut(q, { date: '2027-01-11' })).toBe(false);
		expect(vaut(q, { date: '2027-01-11', profil: { confirmation: '01-12' } })).toBe(false);
	});
	it('datesDuProfil : rubrique → « MM-JJ », sans les fêtes supprimées', () => {
		const f = (profil: string, mois: number, jour: number, supprimeLe?: string) =>
			({
				id: profil + mois,
				titre: '',
				genre: 'anniversaire',
				mois,
				jour,
				rappelVeille: false,
				notes: '',
				profil,
				supprimeLe
			}) as unknown as FetePerso;
		expect(datesDuProfil([f('bapteme', 1, 5, '2026-01-01'), f('bapteme', 1, 12), f('patron', 3, 19)])).toEqual({
			bapteme: '01-12',
			patron: '03-19'
		});
	});
});

describe('cérémonies du baptême suppléées (profil, décision du 26 déc.)', () => {
	const MOIS = 'prog:ceremonies-bapteme-mois';
	const AN = 'prog:ceremonies-bapteme-anniversaire';
	const jours = (id: string, profil?: Record<string, string>) =>
		CALENDRIER.filter((j) => ligne(calculer(j.date, PROGRAMME, { profil }), id)).map((j) => j.date);
	it('sans cette date au profil, rien ne paraît, même avec celle du baptême', () => {
		expect([...jours(MOIS), ...jours(AN)]).toEqual([]);
		expect([...jours(MOIS, { bapteme: '03-14' }), ...jours(AN, { bapteme: '03-14' })]).toEqual([]);
	});
	it('au 14 mars : le 14 de chaque mois, et la page solennelle seule à l’anniversaire', () => {
		const profil = { 'ceremonies-bapteme': '03-14' };
		expect(jours(AN, profil)).toEqual(['2027-03-14']);
		expect(jours(MOIS, profil).map((d) => d.slice(0, 7))).toEqual([
			'2026-12',
			'2027-01',
			'2027-02',
			'2027-04',
			'2027-05',
			'2027-06',
			'2027-07',
			'2027-08',
			'2027-09',
			'2027-10',
			'2027-11'
		]);
		expect(jours(MOIS, profil).every((d) => d.endsWith('-14'))).toBe(true);
	});
	it('un 31 passe au dernier jour des mois plus courts ; un 29 février, au 28', () => {
		const profil = { 'ceremonies-bapteme': '01-31' };
		expect(jours(AN, profil)).toEqual(['2027-01-31']);
		expect(jours(MOIS, profil)).toEqual([
			'2026-11-30',
			'2026-12-31',
			'2027-02-28',
			'2027-03-31',
			'2027-04-30',
			'2027-05-31',
			'2027-06-30',
			'2027-07-31',
			'2027-08-31',
			'2027-09-30',
			'2027-10-31'
		]);
		const bissextile = { 'ceremonies-bapteme': '02-29' };
		expect(jours(AN, bissextile)).toEqual(['2027-02-28']);
		expect(jours(MOIS, bissextile)).not.toContain('2027-02-28');
		expect(jours(MOIS, bissextile)).toContain('2027-03-29');
	});
	it('page du mois : le verset « Voici la Croix » une fois, sans Alleluia de la Septuagésime à Pâques', () => {
		const page = (date: string) =>
			ligne(calculer(date, PROGRAMME, { profil: { 'ceremonies-bapteme': '06-14' } }), MOIS)!
				.sections.filter((s) => s.genre === 'texte')
				.map((s) => extraire(corps(s.texte!)!, s.extrait))
				.join('\n');
		expect(page('2026-12-14')).toContain('de David a vaincu. Alleluia.');
		expect(page('2027-02-14')).toContain('de David a vaincu.');
		expect(page('2027-02-14')).not.toContain('Alleluia');
		expect(page('2027-04-14')).toContain('Alleluia');
		expect(page('2026-12-14').match(/Voici la croix/gi)).toHaveLength(1);
		expect(page('2026-12-14')).toContain("Je renonce à toi, Satan : et j'adhère à vous");
	});
	it('pendant la neuvaine de la Toussaint, les litanies des saints se disent à l’anniversaire comme un autre jour', () => {
		const jr = calculer('2027-10-25', PROGRAMME, { profil: { 'ceremonies-bapteme': '10-25' } });
		expect(textesDe(jr, AN)).toContain('paroissien:litanies-des-saints');
	});
});

describe('neuvaine de la Toussaint (Fulconis, 1891)', () => {
	const ID = 'fulconis1891:neuvaine-toussaint';
	it('du 23 au 31 octobre : la page du jour, puis les prières de chaque jour', () => {
		for (const [date, titre] of [
			['2027-10-23', 'Vingt-troisième jour'],
			['2027-10-24', 'Vingt-quatrième jour'],
			['2027-10-31', 'Trente et unième jour']
		]) {
			const jr = calculer(date);
			expect(textesDe(jr, 'plan:neuvaine-de-la-toussaint'), date).toEqual([ID, `${ID}-prieres`]);
			const sec = ligne(jr, 'plan:neuvaine-de-la-toussaint')!.sections[0];
			const page = extraire(corps(ID)!, sec.extrait, sec.rang)!;
			expect(page, date).toContain(titre);
			expect(page.match(/^## /gm), date).toHaveLength(1);
		}
	});
});

describe('neuvaines de l’Annonciation et de la Purification (Lévis 1886)', () => {
	it.each([
		['2025-2026', '2026-03-16', '2026-03-24', '2026-03-25'],
		['2026-2027', '2027-03-27', '2027-04-04', '2027-04-05'],
		['2027-2028', '2028-03-16', '2028-03-24', '2028-03-25'],
		['2028-2029', '2029-03-31', '2029-04-08', '2029-04-09'],
		['2029-2030', '2030-03-16', '2030-03-24', '2030-03-25'],
		['2030-2031', '2031-03-16', '2031-03-24', '2031-03-25']
	])('Annonciation %s : du %s au %s, la veille de la fête (%s), transférée ou non', (annee, debut, fin, fete) => {
		const cal = calendrierDe(annee);
		const jours = cal.filter((jour) => ligne(journee(PROGRAMME, { jour, corps }), 'prog:neuvaine-annonciation')).map((j) => j.date);
		expect(jours).toEqual(joursAvant(fete, 9));
		expect([jours[0], jours.at(-1)]).toEqual([debut, fin]);
		expect(cal.find((j) => j.date === fete)!.office).toMatch(/^Annonciation/);
	});
	it('Annonciation : le même texte entier chaque jour, et la préparation de Montfort garde sa ligne', () => {
		for (const date of joursAvant('2027-04-05', 9)) {
			const jr = calculer(date);
			expect(textesDe(jr, 'prog:neuvaine-annonciation'), date).toEqual(['neuvaines-1886:annonciation']);
			expect(ligne(jr, 'prog:neuvaine-annonciation')!.sections[0].extrait, date).toBeUndefined();
			expect(
				jr.lignes.filter((l) => l.id.includes('preparation-a-la-consecration')),
				date
			).toHaveLength(1);
		}
		expect(corps('neuvaines-1886:annonciation')).toMatch(/^\*Elle commence le 16 mars\.\*/);
	});
	it('Annonciation : un réglage de l’utilisateur l’emporte sur la règle livrée', () => {
		const reglage = { id: 'prog:neuvaine-annonciation', modifieLe: '', quand: { dates: ['03-16'] } };
		expect(ligne(calculer('2027-03-16', PROGRAMME, { reglages: [reglage] }), reglage.id)).toBeDefined();
		expect(ligne(calculer('2027-03-27', PROGRAMME, { reglages: [reglage] }), reglage.id)).toBeUndefined();
		const retiree = { id: reglage.id, modifieLe: '', actif: false };
		expect(ligne(calculer('2027-03-27', PROGRAMME, { reglages: [retiree] }), reglage.id)).toBeUndefined();
	});
	it('quand : ancre d’une fête du calendrier, et rien sans elle', () => {
		const q = { autour: { ancre: { fete: 'Sancti/03-25' }, de: -9, a: -1 } };
		const fetes = { 'Sancti/03-25': ['2026-03-25', '2027-04-05'] };
		expect(vaut(q, { date: '2027-03-27', fetes })).toBe(true);
		expect(vaut(q, { date: '2027-03-16', fetes })).toBe(false);
		expect(vaut(q, { date: '2026-03-16', fetes })).toBe(true);
		expect(vaut(q, { date: '2027-04-05', fetes })).toBe(false);
		expect(vaut(q, { date: '2027-03-27', fetes: {} })).toBe(false);
		expect(vaut(q, { date: '2027-03-27' })).toBe(false);
	});
	it('chaque ancre de fête du programme existe chaque année, et sa fenêtre tient dans l’année liturgique', () => {
		const ancres = [...JSON.stringify(PROGRAMME).matchAll(/\{"ancre":\{"fete":"([^"]+)"\},"de":(-?\d+),"a":(-?\d+)\}/g)];
		expect(ancres.map((m) => m[1])).toEqual(['Sancti/03-25']);
		for (const annee of ['2025-2026', '2026-2027', '2027-2028', '2028-2029', '2029-2030', '2030-2031']) {
			const cal = calendrierDe(annee);
			for (const [, fete, de, a] of ancres) {
				const n = cal.filter((j) => vaut({ autour: { ancre: { fete }, de: +de, a: +a } }, j)).length;
				expect(n, `${annee} ${fete}`).toBe(+a - +de + 1);
			}
		}
	});
	it('Purification : du 24 janvier au 1er février', () => {
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), 'prog:neuvaine-purification')).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2027-02-02', 9));
		expect(jours[0]).toBe('2027-01-24');
		expect(textesDe(calculer('2027-01-24'), 'prog:neuvaine-purification')).toEqual(['neuvaines-1886:purification']);
	});
});

describe('octave d’actions de grâces de l’Immaculée Conception (Québec 1855), du 8 au 15 décembre', () => {
	const ID = 'prog:octave-immaculee-conception';
	it('les huit jours : prières communes, prière du jour, l’hymne le dernier jour', () => {
		const ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième'];
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toEqual(joursAvant('2026-12-16', 8));
		jours.forEach((date, k) => {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait!.section),
				date
			).toEqual([
				"## Prières communes à chaque jour de l'octave d'actions de grâces",
				`### ${ORD[k]} Jour.`,
				...(k === 7 ? ["## Hymne d'actions de grâces, en l'honneur de l'Immaculée Conception"] : [])
			]);
			for (const x of s) expect(extraire(corps(x.texte!)!, x.extrait), date).toBeTruthy();
		});
	});
});

describe('neuvaine des sept Douleurs (Hammer 1909, traduction de travail), deux placements', () => {
	const jours = (id: string) => CALENDRIER.filter((j) => ligne(calculer(j.date), id)).map((j) => j.date);
	const sections = (date: string, id: string) =>
		ligne(calculer(date), id)!
			.sections.filter((s) => s.genre === 'texte')
			.map((s) => (s.texte === 'beringer:coeur-afflige-de-marie' ? 'beringer' : s.extrait!.section!.split('.')[0]));
	it('septembre : du 6 au 14, le jour de la neuvaine, et l’exercice des sept Douleurs du mois une seule fois', () => {
		const j = jours('prog:neuvaine-sept-douleurs-septembre');
		expect(j).toEqual(joursAvant('2027-09-15', 9));
		j.forEach((date, k) => {
			expect(sections(date, 'prog:neuvaine-sept-douleurs-septembre'), date).toEqual([
				'## Prière préparatoire',
				`## ${ORDINAUX[k]} jour`,
				'## Oraison jaculatoire'
			]);
			expect(textesDe(calculer(date), 'prog:sept-douleurs-septembre'), date).toEqual(['jardin:les-sept-douleurs-de-marie']);
		});
	});
	it('Carême : les neuf jours qui finissent le jeudi de la Passion, Beringer n° 450 sauf le samedi', () => {
		const j = jours('prog:neuvaine-sept-douleurs-careme');
		expect(j).toEqual(joursAvant('2027-03-19', 9));
		expect(jourDe('2027-03-19').tempora).toBe('Quad5-5');
		j.forEach((date, k) => {
			const samedi = new Date(date + 'T12:00:00').getDay() === 6;
			expect(sections(date, 'prog:neuvaine-sept-douleurs-careme'), date).toEqual([
				'## Prière préparatoire',
				`## ${ORDINAUX[k]} jour`,
				...(samedi ? [] : ['beringer']),
				'## Oraison jaculatoire'
			]);
			if (samedi) expect(textesDe(calculer(date), 'prog:devotion-samedi'), date).toContain('beringer:coeur-afflige-de-marie');
			// le don du jour (une partie du même exercice) n'est pas dit en plus
			expect(
				[...calculer(date).textes.keys()].filter((t) => t.startsWith('beringer:don-')),
				date
			).toEqual([]);
		});
	});
});

describe('mois de saint Joseph (Confrérie de Montréal), chaque jour de mars', () => {
	it('la prière préparatoire et la prière du jour, du 1er au 31 mars', () => {
		const ID = 'prog:mois-saint-joseph';
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toHaveLength(31);
		expect(jours[0]).toBe('2027-03-01');
		expect(jours.at(-1)).toBe('2027-03-31');
		for (const [date, titre] of [
			['2027-03-01', '## Prière pour le premier jour'],
			['2027-03-17', '## Prière pour le dix-septième jour'],
			['2027-03-31', '## Prière pour le trente-unième jour']
		]) {
			const s = ligne(calculer(date), ID)!.sections.filter((x) => x.genre === 'texte');
			expect(
				s.map((x) => x.extrait!.section),
				date
			).toEqual(['## Prière préparatoire', titre]);
			for (const x of s) expect(extraire(corps(x.texte!)!, x.extrait), date).toBeTruthy();
		}
	});
});

describe('prière de trente jours à la sainte Vierge (Précieux-Sang 1890), au mois de Marie', () => {
	it('chaque jour de mai, la prière entière', () => {
		const ID = 'prog:trentaine-sainte-vierge';
		const jours = CALENDRIER.filter((j) => ligne(calculer(j.date), ID)).map((j) => j.date);
		expect(jours).toHaveLength(31);
		expect(jours.every((d) => d.slice(5, 7) === '05')).toBe(true);
		expect(textesDe(calculer('2027-05-12'), ID)).toEqual(['precieuxsang1890:priere-trente-jours']);
	});
});

describe('examen particulier (décisions du 11 déc. 2026)', () => {
	const DATE = '2027-01-12';
	const sansCombat = calculer(DATE);
	const avecCombat = calculer(DATE, PROGRAMME, { examenActif: true });
	const examens = (jr: Journee, id: string) => (ligne(jr, id)?.sections ?? []).filter((s) => s.genre === 'examen');

	it('rien dans la journée tant qu’aucun examen n’est choisi', () => {
		for (const l of sansCombat.lignes) {
			expect(
				l.sections.some((s) => s.genre === 'examen'),
				l.id
			).toBe(false);
			expect(l.invites, l.id).not.toContain('prog:examen-particulier');
		}
		expect(vaut({ examen_actif: true }, { date: DATE })).toBe(false);
		expect(vaut({ examen_actif: false }, { date: DATE })).toBe(true);
		expect(vaut({ examen_actif: true }, { date: DATE, examen_actif: true })).toBe(true);
	});

	it('le matin, la résolution au point des intentions, avant le champ des intentions particulières', () => {
		const s = ligne(avecCombat, 'prog:priere-du-matin')!.sections;
		const i = s.findIndex((x) => x.genre === 'examen');
		expect(s[i]).toMatchObject({ genre: 'examen', examen: 'matin', origine: 'prog:examen-particulier' });
		expect(s.findIndex((x) => x.genre === 'champ')).toBe(i + 1);
		expect(ligne(avecCombat, 'prog:priere-du-matin')!.invites).toContain('prog:examen-particulier');
	});

	it('à midi seulement, le premier compte après l’oraison de l’Angélus', () => {
		const e = examens(avecCombat, 'prog:angelus');
		expect(e).toEqual([{ genre: 'examen', examen: 'midi', origine: 'prog:examen-particulier', heure: '12:00' }]);
	});

	it('le soir, le second compte juste avant « Me voici, Seigneur, tout couvert de confusion », une seule fois', () => {
		const s = ligne(avecCombat, 'prog:priere-du-soir')!.sections;
		expect(s.filter((x) => x.genre === 'examen')).toHaveLength(1);
		const i = s.findIndex((x) => x.genre === 'examen');
		expect(s[i].examen).toBe('soir');
		const avant = s[i - 1];
		const apres = s[i + 1];
		expect(avant.texte).toBe('paroissien:priere-du-soir');
		expect(apres.texte).toBe('paroissien:priere-du-soir');
		expect(apres.suite).toBe(true);
		expect(extraire(corps('paroissien:priere-du-soir')!, apres.extrait)!.startsWith('Me voici, Seigneur, tout couvert de confusion')).toBe(
			true
		);
		expect(extraire(corps('paroissien:priere-du-soir')!, avant.extrait)).not.toContain('Me voici, Seigneur');
	});

	it('sans combat, la prière du soir se lit d’un seul tenant jusqu’au Symbole', () => {
		const s = ligne(sansCombat, 'prog:priere-du-soir')!.sections.filter((x) => x.texte === 'paroissien:priere-du-soir');
		const texte = s.map((x) => extraire(corps('paroissien:priere-du-soir')!, x.extrait)).join('\n\n');
		expect(texte).toContain('Me voici, Seigneur, tout couvert de confusion');
		expect(texte.indexOf('## Le Symbole des Apôtres')).toBeGreaterThan(texte.indexOf('Me voici'));
	});
});

describe('prière propre du saint du jour et rotation du mardi', () => {
	// un mardi où tomberait S. Benoît ou Ste Gertrude (16 nov. 2027, 21 mars 2028) : quatre mardis de suite, pour
	// passer par chaque cran de la roue « roue:gertrude-2 »
	const mardis = ['2026-12-01', '2026-12-08', '2026-12-15', '2026-12-22'];
	for (const [office, id] of [
		['Ste Gertrude, Vierge', 'gertrude:demande-par-sainte-gertrude'],
		['S. Benoît, Abbé', 'gertrude:a-saint-benoit']
	])
		it(`${office} un mardi : sa prière au saint du jour, une seule fois, sans conflit`, () => {
			for (const date of mardis) {
				const jour = { ...jourDe(date), office, est_fete_sanctorale: true };
				const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps });
				expect(jr.conflits, date).toEqual([]);
				const saint = jr.lectures.find((l) => l.id === 'lec:saint');
				expect(
					saint?.sections.map((s) => s.texte),
					date
				).toContain(id);
				expect(textesDe(jr, 'prog:devotion-mardi'), date).not.toContain(id);
			}
		});
});

describe('premiers vendredis et samedis : chaque mois du plan, après la série comptée aussi (28 déc. 2026)', () => {
	for (const an of ['2026-2027', '2027-2028']) {
		const cal = an === '2026-2027' ? CALENDRIER : calendrierDe(an);
		const plan = an === '2026-2027' ? PLAN : planDe(cal);
		const jours = (cle: string) => cal.filter((j) => j.devotions.some((d) => d.cle === cle));
		const jr = (j: (typeof cal)[number]) => journee(PROGRAMME, { jour: j, pratiques: plan, corps });
		it(`${an} : chaque premier vendredi dit la prière du livret, une seule fois`, () => {
			const id = `plan:${an.slice(0, 4)}:premier-vendredi-du-mois`;
			const vus = jours('vendredi1');
			expect(vus.length).toBeGreaterThanOrEqual(12);
			vus.forEach((j, i) => {
				const r = jr(j);
				const lignes = r.lignes.filter((l) => l.id === id);
				const mentions = r.lignes.flatMap((l) => l.annotations).filter((a) => a.source === id);
				expect(lignes.length + mentions.length, j.date).toBe(1);
				const dits = r.lignes.flatMap((l) => l.sections.map((s) => s.texte));
				expect(
					dits.filter((t) => t === 'jardin:premiers-vendredis-du-mois'),
					j.date
				).toHaveLength(1);
				const titre = lignes[0]?.titre ?? mentions[0].texte;
				expect(titre, j.date).toBe(`Neuf premiers vendredis du mois${i < 9 ? ` — ${i + 1}/9` : ''}`);
				expect(
					r.lignes.filter((l) => l.id.startsWith('plan:') && l.id.includes('premier-vendredi')),
					j.date
				).toHaveLength(lignes.length);
			});
		});
		it(`${an} : chaque premier samedi a sa ligne, une seule fois, avec la demande de Notre-Dame et ses prières`, () => {
			const id = `plan:${an.slice(0, 4)}:premier-samedi-du-mois`;
			const vus = jours('samedi1');
			expect(vus.length).toBeGreaterThanOrEqual(12);
			vus.forEach((j, i) => {
				const r = jr(j);
				const lignes = r.lignes.filter((l) => l.id === id);
				expect(lignes, j.date).toHaveLength(1);
				expect(lignes[0].titre, j.date).toBe(`Cinq premiers samedis du mois${i < 5 ? ` — ${i + 1}/5` : ''}`);
				expect(
					lignes[0].sections.flatMap((s) => s.texte ?? []),
					j.date
				).toEqual(PREMIER_SAMEDI);
				expect(
					r.lignes.flatMap((l) => l.annotations).filter((a) => a.source === id),
					j.date
				).toEqual([]);
			});
		});
	}
});

describe('heure sainte : page facultative du jeudi (décisions du 31 déc. 2026)', () => {
	const ANNEE = CALENDRIER.map((j) => calculer(j.date));
	const HEURE = 'prog:heure-sainte';
	it('proposée chaque jeudi dans la dévotion du jour, et jamais une ligne d’aucun jour', () => {
		for (const jr of ANNEE) {
			const jeudi = new Date(jr.date + 'T12:00:00').getDay() === 4;
			expect(
				jr.proposees.map((l) => [l.id, l.dans]),
				jr.date
			).toEqual(jeudi ? [[HEURE, 'prog:devotion-jeudi']] : []);
			if (jeudi) expect(ligne(jr, 'prog:devotion-jeudi'), jr.date).toBeDefined();
			for (const id of [HEURE, 'prog:triple-couronne']) expect(ligne(jr, id), jr.date).toBeUndefined();
			for (const id of ['prog:petite-couronne', 'prog:chapelet', 'prog:couronne-angelique']) expect(ligne(jr, id), jr.date).toBeDefined();
		}
	});
	it('ses textes n’entrent pas dans ceux du jour ; dite, elle compte pour ses indulgences, sans rien ajouter à ce qui est demandé', () => {
		const jr = calculer('2027-01-07');
		expect(jr.textes.has('precieuxsang1890:heure-sainte-colloques')).toBe(false);
		const bilan = (n: number) => indulgencesDuJour(jr, (l) => (l.id === HEURE ? n : 0), new Map(), INDULGENCES);
		expect(bilan(0).gagnees.jours).toBe(0);
		expect(bilan(1).gagnees.jours).toBeGreaterThan(0);
		expect(bilan(1).possibles).toEqual(bilan(0).possibles);
	});
	it('désactivée par l’utilisateur, elle n’est plus proposée ; sa durée réglée est gardée', () => {
		const regle = (r: object) => calculer('2027-01-07', PROGRAMME, { reglages: [{ id: HEURE, modifieLe: '', ...r }] }).proposees;
		expect(regle({ actif: false })).toEqual([]);
		expect(regle({ duree: 60 })[0].duree).toBe(60);
	});
	it('un réglage resté sur l’ancienne ligne de la Triple Couronne ne la fait pas revenir', () => {
		const jr = calculer('2027-01-08', PROGRAMME, { reglages: [{ id: 'prog:triple-couronne', rang: 'praecipua', modifieLe: '' }] });
		expect(ligne(jr, 'prog:triple-couronne')).toBeUndefined();
	});
});
