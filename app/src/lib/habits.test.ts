import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classe, type Jour } from './calendrier.ts';
import { TONS_VIFS } from './design/habits/cadre.ts';
import { DESSINES } from './design/habits/dessins.ts';
import { cadre, fleuron, jetons, parement, variables } from './design/habits/pieces.ts';
import { DESSINS, feteDuJour, habitDuJour, type DonneesHabits } from './habits.ts';

/** Habit propre des grandes fêtes : la table livrée, évaluée sur les six années du calendrier. */
const table = JSON.parse(readFileSync(new URL('../../../data/programme/habits.json', import.meta.url), 'utf-8')) as DonneesHabits;
const dossier = new URL('../../../data/calendar/', import.meta.url);
const annees = readdirSync(dossier)
	.filter((f) => f.endsWith('.json'))
	.map((f) => [f, JSON.parse(readFileSync(new URL(f, dossier), 'utf-8')) as Jour[]] as const);
const deLAnnee = (f: string) => annees.find(([x]) => x === f)![1];
const [, jours] = annees.find(([f]) => f === '2026-2027.json')!;
const du = (date: string) => jours.find((j) => j.date === date)!;
const sansOctave: DonneesHabits = { habits: table.habits.map((h) => ({ ...h, octave: undefined })) };

describe('table des habits', () => {
	it('dix-huit fêtes, chacune une fois, chacune dessinée', () => {
		expect(table.habits.map((h) => h.dessin)).toEqual([...DESSINS]);
		expect(new Set(table.habits.map((h) => h.id)).size).toBe(18);
		expect(Object.keys(DESSINES).sort()).toEqual([...DESSINS].sort());
	});
	it('chaque fête est trouvée une fois par année liturgique', () => {
		expect(annees).toHaveLength(6);
		for (const [f, js] of annees)
			for (const h of table.habits)
				expect([f, h.id, js.filter((j) => feteDuJour(sansOctave, j)?.id === h.id).length]).toEqual([f, h.id, 1]);
	});
	it('douze fêtes de 1re classe et six de 2e classe, d’après le calendrier', () => {
		const rangs = jours.filter((j) => feteDuJour(sansOctave, j)).map((j) => classe(j.rang));
		expect(rangs.filter((c) => c === 1)).toHaveLength(12);
		expect(rangs.filter((c) => c === 2)).toHaveLength(6);
	});
	it('suit le calendrier, non la date : saint Joseph transféré au lundi 20 mars 2028', () => {
		const js = deLAnnee('2027-2028.json');
		const habitDe = (d: string) =>
			habitDuJour(
				table,
				js.find((j) => j.date === d)!
			);
		expect(habitDe('2028-03-19')).toBeNull();
		expect(habitDe('2028-03-20')).toBe('joseph');
	});
	it('se désactive : sans habit, rien n’est posé', () => {
		expect(habitDuJour(table, du('2026-12-25'))).toBe('noel');
		expect(habitDuJour(table, du('2026-12-25'), false)).toBeNull();
	});
});

describe('octaves', () => {
	/** Jours d'octave qui gardent l'habit, par fête et par année (sans le jour de la fête). */
	const gardes = (js: Jour[], id: string) =>
		js.filter((j) => feteDuJour(table, j)?.id === id && !feteDuJour(sansOctave, j)).map((j) => j.date);

	it('les douze fêtes qui ont une octave au calendrier de 1954 la gardent ; les six autres, non', () => {
		expect(table.habits.filter((h) => !h.octave).map((h) => h.id)).toEqual([
			'circoncision',
			'saint-nom-de-jesus',
			'purification',
			'saint-joseph',
			'transfiguration',
			'rosaire'
		]);
	});
	it('2026-2027, jour par jour', () => {
		expect(Object.fromEntries(table.habits.filter((h) => h.octave).map((h) => [h.id, gardes(jours, h.id).map((d) => d.slice(5))]))).toEqual(
			{
				// 11 : S. Damase ; 13 : 3e dimanche de l'Avent
				'immaculee-conception': ['12-09', '12-10', '12-12', '12-14', '12-15'],
				// Étienne, Jean (et son dimanche), les Innocents, Thomas, Sylvestre ont leur office
				noel: ['12-30'],
				// 10 : la Sainte Famille
				epiphanie: ['01-07', '01-08', '01-09', '01-11', '01-12', '01-13'],
				paques: ['03-29', '03-30', '03-31', '04-01', '04-02', '04-03', '04-04'],
				ascension: ['05-09', '05-11', '05-13'],
				pentecote: ['05-17', '05-18', '05-19', '05-20', '05-21', '05-22'],
				'fete-dieu': ['05-28', '05-29', '05-30', '05-31', '06-01', '06-02', '06-03'],
				'sacre-coeur': ['06-06', '06-07', '06-08', '06-09', '06-11'],
				'pierre-et-paul': ['07-06'],
				assomption: ['08-18'],
				'nativite-de-marie': ['09-11'],
				toussaint: ['11-03', '11-05', '11-06', '11-08']
			}
		);
	});
	it('sur les six années : l’habit d’octave ne sort pas des huit jours, et reste à la couleur de l’octave', () => {
		const JOUR = 86_400_000;
		for (const [f, js] of annees)
			for (const h of table.habits.filter((x) => x.octave)) {
				const fete = js.find((j) => feteDuJour(sansOctave, j)?.id === h.id)!;
				for (const d of gardes(js, h.id)) {
					const j = js.find((x) => x.date === d)!;
					const ecart = (Date.parse(d) - Date.parse(fete.date)) / JOUR;
					expect([f, h.id, d, ecart > 0 && ecart <= 7]).toEqual([f, h.id, d, true]);
					expect([d, j.couleur]).toEqual([d, fete.couleur]);
				}
			}
	});
	it('sur les six années : aucun jour nommé « octave » d’une de ces fêtes n’est oublié', () => {
		// octaves d'autres fêtes : saint Étienne, saint Jean, les Innocents, le Patronage de saint Joseph (temps pascal), saint Jean-Baptiste ;
		// « Vendredi après l'octave de l'Ascension » : l'octave est finie
		const autres = /saint Étienne|saint Jean|Innocents|S\. Joseph|S\. Jean-Baptiste|^Vendredi après l’octave/;
		const oublies = annees.flatMap(([, js]) =>
			js.filter((j) => /octave/i.test(j.office) && !autres.test(j.office) && !habitDuJour(table, j))
		);
		expect(oublies.map((j) => `${j.date} ${j.office}`)).toEqual([]);
	});
	it('cède à une autre fête et à la férie d’un autre temps', () => {
		const sans = (d: string) => expect([d, habitDuJour(table, du(d))]).toEqual([d, null]);
		sans('2026-12-11'); // S. Damase
		sans('2026-12-26'); // S. Étienne
		sans('2027-06-30'); // Commémoraison de S. Paul
		sans('2027-08-22'); // Cœur Immaculé de Marie
		sans('2027-09-15'); // Sept Douleurs
		sans('2027-11-02'); // Défunts
		expect(habitDuJour(table, du('2027-01-01'))).toBe('circoncision');
	});
});

describe('dessins', () => {
	const lum = (h: string) => {
		const [r, v, b] = [1, 3, 5]
			.map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
			.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * v + 0.0722 * b;
	};
	const contraste = (a: string, b: string) => {
		const [x, y] = [lum(a), lum(b)];
		return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
	};
	it.each(DESSINS.map((d) => [d]))('%s : contrastes AA, le jour et la nuit', (id) => {
		const { jour, nuit } = jetons(id);
		const d = DESSINES[id];
		const faibles: string[] = [];
		const vise = (nom: string, a: string, b: string, seuil: number) => {
			const c = contraste(a, b);
			if (c < seuil) faibles.push(`${nom} ${c.toFixed(2)} < ${seuil}`);
		};
		for (const [mode, t, encre, douce, or, vert] of [
			['jour', jour, '#2a2620', '#5d5647', '#8a6a1f', '#456b49'],
			['nuit', nuit, nuit.encre, nuit['encre-douce'], nuit.or, '#93bb97']
		] as const) {
			for (const s of ['fond', 'surface', 'surface-douce'] as const) {
				vise(`${mode} encre/${s}`, encre, t[s], 7);
				vise(`${mode} encre douce/${s}`, douce, t[s], 4.5);
				vise(`${mode} lien/${s}`, t.lapis, t[s], 4.5);
				vise(`${mode} rubrique/${s}`, t.rubrique, t[s], 4.5);
			}
			vise(`${mode} or/fond`, or, t.fond, 4.5);
			vise(`${mode} vert/fond`, vert, t.fond, 4.5);
			vise(`${mode} bouton`, t['sur-lapis'], t.lapis, 4.5);
		}
		// nom de la fête sur l'arche blanche, le jour et la nuit ; initiale sur le parement ; motifs du cadre
		vise('arche jour', jour.lapis, '#fffdf8', 4.5);
		vise('arche nuit', jour.lapis, '#e3d8c3', 4.5);
		// bouton principal : l'encre de l'arche, de jour et de nuit, sur la teinte de la fête
		for (const encre of ['#f8efe6', '#f3e9dc']) vise('bouton principal', encre, jour.lapis, 4.5);
		for (const c of [d.jour, d.nuit]) {
			vise('initiale', c[d.lettre], c.parement, 4.5);
			vise('motif/parement', c.a, c.parement, 3);
			vise('motif/écoinçon', c.a, c.ecoincon, 3);
		}
		expect(faibles).toEqual([]);
	});
	it('chaque habit a ses couleurs, son parement, son cadre : aucun n’est la copie d’un autre', () => {
		const uniques = (f: (d: (typeof DESSINS)[number]) => string) => new Set(DESSINS.map(f)).size;
		expect(uniques((d) => DESSINES[d].jour.parement)).toBe(18);
		expect(uniques((d) => DESSINES[d].nuit.fond)).toBe(18);
		expect(uniques((d) => parement(d).svg)).toBe(18);
		expect(uniques((d) => fleuron(d))).toBe(18);
		expect(uniques((d) => cadre(d, 320, 470, 16))).toBe(18);
		expect(uniques((d) => DESSINES[d].modele)).toBe(18);
	});
	it('tout ton est rempli, aucun nombre ne se perd', () => {
		for (const d of DESSINS)
			for (const svg of [
				parement(d).svg,
				fleuron(d),
				cadre(d, 320, 470, 16),
				cadre(d, 200, 270, 10),
				cadre(d, 320, 520, 16, 'brise'),
				...Object.values(variables(d))
			]) {
				expect(svg).not.toMatch(/NaN|undefined|=>|%[abcfe]\b/);
			}
		expect(Object.values(TONS_VIFS).every((v) => v.startsWith('var(--hs-'))).toBe(true);
	});
});
