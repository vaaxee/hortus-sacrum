import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { refsDuJour } from './meditations.ts';

/** Guéranger : chaque jour a sa lecture, et nulle lecture ne cache celle d'un autre jour (2 janvier 2027). */
const DATA = new URL('../../../data/', import.meta.url);
const lire = <T>(p: string) => JSON.parse(readFileSync(new URL(p, DATA), 'utf-8')) as T;
type Entree = { cle: string; titre: string; tome: string; corps: string };
const { index } = lire<{ index: Record<string, [number, number][]> }>('recueils/gueranger/index.json');
const tomes = readdirSync(new URL('recueils/gueranger/', DATA))
	.filter((f) => f.startsWith('v'))
	.sort()
	.map((f) => lire<{ entrees: Entree[] }>(`recueils/gueranger/${f}`).entrees);
const entree = ([v, r]: [number, number]) => tomes[v - 1][r];

const MOIS = 'JANVIER|F[EÉ]VRIER|MARS|AVRIL|MAI|JUIN|JUILLET|AO[UÛ]T|SEPTEMBRE|OCTOBRE|NOVEMBRE|D[EÉ]CEMBRE';
const DATE = new RegExp(`^(LE )?(Ier|1er|PREMIER|[IVXL]+) (${MOIS})\\b`);
const TEMPS =
	/^(## )?(LE|La|Le|LA) ?(LUNDI|MARDI|MERCREDI|JEUDI|VENDREDI|SAMEDI|\S+ DIMANCHE|DIMANCHE|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/;

describe('Guéranger : chaque jour a sa lecture', () => {
	it('aucune lecture ne contient l’intitulé d’un autre jour', () => {
		const colles = tomes.flatMap((t, v) =>
			t.flatMap((e) =>
				e.corps
					.split('\n\n')
					.filter((x) => x.length < 130 && (DATE.test(x) || TEMPS.test(x)))
					.map((x) => `${v + 1} ${e.cle} ${x}`)
			)
		);
		expect(colles).toEqual(['3 D:01-06 VI JANVIER.']);
	});
	it('l’index mène à chaque lecture, sous sa clé', () => {
		const vues = new Set<string>();
		for (const [cle, refs] of Object.entries(index))
			for (const r of refs) {
				vues.add(String(r));
				// le Patronage de saint Joseph, au 3e dimanche dans le livre, est au mercredi d'avant depuis 1913
				if (!(cle === 'T:Pasc2-3' && entree(r).cle === 'T:Pasc3-0')) expect(entree(r).cle, String(r)).toBe(cle);
			}
		expect(vues.size).toBe(tomes.flat().length);
	});
	it('aucune note moderne du site recopié', () => {
		for (const e of tomes.flat()) expect(e.corps, e.cle).not.toMatch(/Note de l'éditeur|Pie XII|^Haut de page$|\[\d+\]/m);
	});
	it('mots abîmés des tomes XII à XIV : l’imprimé, et la vigile de la Toussaint à son jour', () => {
		const textes = (v: number) => tomes[v - 1].map((e) => e.corps).join('\n');
		for (const [v, bon, abime] of [
			[12, 'præibis ante Dominum parare vias', 'prasibis'],
			[13, 'LEVITA Laurentius bonum opus operatus est', 'Laurenbonum'],
			[14, 'protection merveilleuse du ciel sur notre patrie', 'p otecuon']
		] as [number, string, string][]) {
			expect(textes(v)).toContain(bon);
			expect(textes(v)).not.toContain(abime);
		}
		expect(entree(index['D:10-31'][0]).corps).toMatch(/^PRÉPARONS nos âmes aux grâces/);
		expect(entree(index['D:10-28'][0]).corps).not.toContain('Toussaint');
	});
	it('les grands jours ouvrent leur lecture (2027)', () => {
		const jours = [2026, 2027].flatMap((a) => lire<Jour[]>(`calendar/${a}-${a + 1}.json`));
		const titre = (date: string) => {
			const r = refsDuJour(
				index,
				date,
				jours.find((j) => j.date === date)
			);
			return r.length ? entree(r[0]).titre : '';
		};
		for (const [date, t] of [
			['2026-12-25', 'Le saint jour de Noël'],
			['2027-01-17', 'Le Deuxième Dimanche après l’Épiphanie'],
			['2027-01-24', 'Le Dimanche de la Septuagésime'],
			['2027-02-01', 'Saint Ignace'],
			['2027-02-02', 'La Purification'],
			['2027-02-06', 'Saint Tite'],
			['2027-02-21', 'Le Deuxième Dimanche de Carême'],
			['2027-03-07', 'Le Quatrième Dimanche de Carême'],
			['2027-03-23', 'Le Mardi Saint'],
			['2027-03-29', 'Le Lundi de Pâques'],
			['2027-04-03', 'Le Samedi de Pâques'],
			['2027-04-04', 'Le Dimanche de Quasimodo'],
			// le 31 est un dimanche : la vigile se dit le 30
			['2027-10-30', 'La Vigile de la Toussaint'],
			// fêtes reportées : l'Annonciation (Semaine sainte), saint Matthias (bissextile)
			['2027-04-05', 'L’Annonciation'],
			['2027-04-06', 'Le Mardi de la deuxième semaine après Pâques'],
			['2027-04-14', 'Le Troisième Dimanche après Pâques. Le Patronage de saint Joseph'],
			['2027-04-25', 'Saint Marc'],
			['2027-05-03', 'L’Invention de la Sainte Croix'],
			['2027-05-27', 'La Fête du Très Saint Sacrement'],
			['2027-06-04', 'La Fête du Sacré-Cœur de Jésus'],
			['2027-07-01', 'La Fête du Précieux Sang'],
			['2027-08-10', 'Saint Laurent'],
			['2027-08-16', 'Saint Joachim'],
			['2027-08-25', 'Saint Louis'],
			['2027-09-14', 'L’Exaltation de la Sainte Croix'],
			['2027-09-15', 'La Fête des Sept Douleurs'],
			['2027-09-21', 'Saint Matthieu'],
			['2027-10-01', 'Saint Rémi'],
			['2027-10-07', 'La Solennité du Très Saint Rosaire'],
			['2027-11-11', 'Saint Martin'],
			['2027-11-21', 'Le Vingt-Quatrième et dernier Dimanche'],
			['2027-11-25', 'Sainte Catherine']
		])
			expect(titre(date).startsWith(t.replaceAll('’', "'")), `${date} : ${titre(date)}`).toBe(true);
	});
	it('les textes repris des transcriptions suivent le livre (corrections vues sur l’image)', () => {
		const corps = (cle: string) => entree(index[cle][0]).corps;
		expect(corps('D:12-25')).toContain("à l'heure de minuit, la Vierge a senti que le moment suprême est arrivé");
		expect(corps('D:12-25')).toContain('des enfants de saint François, des héros de la pauvreté');
		expect(corps('T:Pasc1-3')).toContain('Que la tristesse fasse place à la joie');
		// la messe et les vêpres du Sacré-Cœur, absentes de la transcription, recopiées du livre
		expect(corps('T:Pent02-5')).toContain("C'est bien du Cœur de l'Homme-Dieu qu'elle est née.");
		// la Dédicace des églises a sa lecture
		expect(index['D:11-09'].map((r) => entree(r).titre)).toEqual([
			'La Dédicace de la Basilique du Très Saint Sauveur',
			'La Fête de la Dédicace des églises'
		]);
	});
	it('les coquilles imprimées corrigées (accord du 2 janvier 2027) ne reviennent pas', () => {
		const liste = readFileSync(new URL('../engine/recueils/relecture/gueranger/coquilles_du_livre.tsv', DATA), 'utf-8')
			.split('\n')
			.filter((l) => l && !l.startsWith('#'))
			.map((l) => l.split('\t'));
		expect(liste).toHaveLength(14);
		for (const [tome, cle, livre, app] of liste) {
			const corps = tomes[Number(tome) - 1].filter((e) => e.cle === cle).map((e) => e.corps);
			expect(
				corps.filter((c) => c.includes(app)),
				app
			).toHaveLength(1);
			expect(
				corps.filter((c) => c.includes(livre)),
				livre
			).toHaveLength(0);
		}
	});
});
