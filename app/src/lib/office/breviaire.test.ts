/**
 * Bréviaire romain (lot 9) : le chargeur recompose chaque jour en huit heures que le composant Office sait découper.
 * Données réelles (data/office/breviaire/2026-2027) ; le contrôle complet de l'année est engine/office/test_breviaire.py.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { heuresDe } from '../programme/heures.ts';
import {
	horsDuBreviaire,
	leconsDeMatines,
	breviaireDuJour,
	chargerCommuns,
	jourDuBreviaire,
	oraisonDe,
	oraisonDuJour,
	type CommunsBreviaire,
	type FichierJour
} from './breviaire.ts';

const racine = new URL('../../../../data/office/breviaire/2026-2027/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, racine), 'utf-8')) as T;
const communs = lire<CommunsBreviaire>('communs.json');
const fetchLocal = (async (url: string) => {
	const f = String(url).split('/').pop()!;
	try {
		return { ok: true, json: async () => lire(f) };
	} catch {
		return { ok: false, json: async () => null };
	}
}) as unknown as typeof fetch;

describe('Bréviaire romain 2026-2027', () => {
	it('déclare la version de 1954 et huit heures', () => {
		expect(communs.source.version).toBe('Divino Afflatu - 1954');
		expect(communs.heures.map((h) => h.cle)).toEqual(['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vepres', 'complies']);
		expect(communs.jours).toEqual({ debut: '2026-11-29', fin: '2027-11-27' });
	});

	it('aucune lettre seule n’est un titre (lettrine « O Crux, ave », « N. » pour un nom), de toute l’année', () => {
		const jours = readdirSync(racine).filter((f) => /^\d\d-\d\d\.json$/.test(f));
		const textes = [...communs.paragraphes, ...jours.flatMap((f) => lire<FichierJour>(f).propres)].join('\n');
		expect(textes.match(/^#+ \S{1,2}$/gm) ?? []).toEqual([]);
		expect(textes).toContain('\nO Crux, ave, spes única,\n');
		expect(textes).toContain('Orémus pro beatíssimo Papa nostro N.\n');
	});

	it('1er dimanche de l’Avent : huit heures, l’oraison « Excita » à Laudes', () => {
		const j = jourDuBreviaire(communs, lire<FichierJour>('11-29.json'));
		expect(j.office).toBe('Dominica I Adventus');
		const h = heuresDe(j.corps);
		expect(h.map((x) => x.titre.split(' · ')[0])).toEqual(['Matines', 'Laudes', 'Prime', 'Tierce', 'Sexte', 'None', 'Vêpres', 'Complies']);
		const laudes = j.corps.split('## Laudes')[1].split('## Prime')[0];
		expect(laudes).toContain('Excita, quǽsumus, Dómine, poténtiam tuam, et veni');
		expect(laudes).toContain('[r]Psalmus 92[/r]');
	});

	it('5 juin : la IXe leçon est de S. Boniface, non du jour dans l’octave du Sacré-Cœur (Rubriques, tit. IX, n. 10)', () => {
		const matines = jourDuBreviaire(communs, lire<FichierJour>('06-05.json')).corps.split('## Laudes')[0];
		const neuvieme = matines.split('### Lectio 9')[1];
		expect(neuvieme).toContain('[r]Commemoratio: S. Bonifatii Episcopi et Martyris[/r]\nBonifátius, ántea Winfrídus appellátus');
		expect(neuvieme).not.toContain('Joannes 19:31-37');
	});

	it('un échec passager du chargement n’est pas gardé : la demande suivante réessaie', async () => {
		const enPanne = (async () => ({ ok: false, json: async () => null })) as unknown as typeof fetch;
		expect(await chargerCommuns(2099, enPanne)).toBeNull();
		await new Promise((r) => setTimeout(r, 0));
		expect((await chargerCommuns(2099, fetchLocal))?.heures).toHaveLength(8);
	});

	it('charge un jour à la demande, et rien hors de l’année calculée', async () => {
		expect((await breviaireDuJour('2026-12-25', fetchLocal))?.office).toMatch(/Nativitate/);
		expect(await breviaireDuJour('2026-11-28', fetchLocal)).toBeNull();
		expect(await breviaireDuJour('2030-01-01', fetchLocal)).toBeNull();
	});

	it('l’oraison du saint : celle de sa messe, nom du commun rempli, sans versets ni commémoraison', async () => {
		const xavier = oraisonDe(communs, lire<FichierJour>('12-03.json'))!;
		expect(xavier.startsWith('Deus, qui Indiárum gentes beáti Francísci prædicatióne')).toBe(true);
		expect(xavier).toContain('℟. Amen.');
		expect(xavier).not.toContain('Dómine, exáudi');
		expect(xavier).not.toContain('Excita'); // commémoraison de la férie de l’Avent, à part
		expect(oraisonDe(communs, lire<FichierJour>('12-07.json'))).toContain('beátum Ambrósium minístrum');
		expect(await oraisonDuJour('2027-01-15', fetchLocal)).toMatch(/^Deus, qui nos beáti Pauli Confessóris tui/);
		expect(await oraisonDuJour('2030-01-01', fetchLocal)).toBeNull();
	});

	it('chaque fête de saint de l’année a son oraison', () => {
		const cal = JSON.parse(readFileSync(new URL('../../../../data/calendar/2026-2027.json', import.meta.url), 'utf-8')) as {
			date: string;
			est_fete_sanctorale: boolean;
		}[];
		const jours = cal.filter((j) => j.est_fete_sanctorale && j.date >= communs.jours.debut && j.date <= communs.jours.fin);
		expect(jours.length).toBeGreaterThan(200);
		for (const j of jours) expect(oraisonDe(communs, lire<FichierJour>(`${j.date.slice(5)}.json`)), j.date).toMatch(/℟\. Amen\.$/u);
	});
});

describe('leçons de Matines, pour la page du saint', () => {
	const lecons = (f: string) => leconsDeMatines(jourDuBreviaire(communs, lire<FichierJour>(f))!);
	it('le vendredi des Quatre-Temps de l’Avent a ses trois leçons, et leur passage', () => {
		expect(lecons('12-18.json')).toEqual({ nombre: 3, premiere: 'Léctio sancti Evangélii secúndum Lucam, Luc 1:39-47' });
	});
	it('chaque jour livré en a ; le compte est celui d’un office romain', () => {
		for (const f of readdirSync(racine).filter((x) => /^\d\d-\d\d\.json$/.test(x))) {
			const l = lecons(f);
			expect([3, 9], f).toContain(l?.nombre);
			expect(l!.premiere, f).not.toBe('');
		}
	});
});

describe('un jour sans office : hors du calcul, ou fichier pas encore là', () => {
	const communs = { jours: { debut: '2026-11-29', fin: '2027-11-27' } };
	const coupe = (async () => {
		throw new TypeError('Failed to fetch');
	}) as unknown as typeof fetch;
	const servi = (async () => ({ ok: true, json: async () => communs })) as unknown as typeof fetch;
	it('sans réseau, un jour calculé n’est pas dit hors du calcul ; un jour lointain l’est', async () => {
		expect(await horsDuBreviaire('2027-01-20', coupe)).toBe(false);
		expect(await horsDuBreviaire('2028-06-01', coupe)).toBe(true);
	});
	it('aux bornes de l’année, la liste des jours calculés décide', async () => {
		expect(await horsDuBreviaire('2026-11-28', servi)).toBe(true);
		expect(await horsDuBreviaire('2026-11-29', servi)).toBe(false);
		expect(await horsDuBreviaire('2027-11-28', servi)).toBe(true);
	});
});
