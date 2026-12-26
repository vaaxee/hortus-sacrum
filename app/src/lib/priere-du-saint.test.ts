/**
 * L'oraison de la messe du saint, fondue dans la prière de sainte Gertrude (demande du 26 déc. 2026) : sur les données
 * livrées, chaque fête de saint de 2026-2027.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Jour } from './calendrier.ts';
import { avecLeNom, fondre, priereDuSaint } from './gertrude.ts';
import { oraisonDe, type CommunsBreviaire, type FichierJour } from './office/breviaire.ts';
import { cleLatine, oraisonEnFrancais, type OraisonsFr } from './office/oraisons-fr.ts';
import { composerPriere } from './priere-du-saint.ts';
import type { Texte } from './types.ts';

const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(`../../../data/${f}`, import.meta.url), 'utf-8')) as T;
const hugueny = lire<OraisonsFr>('office/breviaire-fr/oraisons-hugueny.json');
const pieces = new Map(lire<{ pieces: Texte[] }>('prieres/sources.json').pieces.map((p) => [p.id, p]));
const communs = lire<CommunsBreviaire>('office/breviaire/2026-2027/communs.json');
const fetes = lire<Jour[]>('calendar/2026-2027.json')
	.filter((j) => j.date >= communs.jours.debut && j.date <= communs.jours.fin)
	.flatMap((jour) => {
		const p = priereDuSaint(jour.office, jour.est_fete_sanctorale);
		if (!p) return [];
		const latin = oraisonDe(communs, lire<FichierJour>(`office/breviaire/2026-2027/${jour.date.slice(5)}.json`))!;
		return [{ jour, p, latin, gertrude: pieces.get(p.id)! }];
	});
/** Les mots seuls, dans l'ordre. */
const mots = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('oraisons en français', () => {
	it('une entrée par oraison latine, avec volume et page, sans reste d’OCR', () => {
		expect(new Set(hugueny.oraisons.map((o) => cleLatine(o.latin))).size).toBe(hugueny.oraisons.length);
		for (const o of hugueny.oraisons) {
			expect(hugueny.source.volumes[o.source]?.url, o.office).toMatch(
				/^https:\/\/archive\.org\/details\/(le-breviaire-romain|france-offices-fr-1936-2$)/
			);
			expect(o.page, o.office).toMatch(/^\[?\d+\]?(-\d+)?$/);
			expect(o.corps, o.office).not.toMatch(/[\d{}[\]*£|’]|\s{2}|\bN(?!\p{L})|Ainsi soit-il|Amen/u);
			expect(o.corps, o.office).toMatch(/^[A-ZÉ].*dans l'unité du Saint-Esprit, Dieu, dans tous les siècles des siècles\.$/);
		}
	});

	it('la conclusion française répond à la latine : au Fils, ou au Père', () => {
		for (const { jour, latin } of fetes) {
			const f = oraisonEnFrancais(hugueny, latin);
			if (f) expect(/Vous qui vivez et régnez avec Dieu le Père/.test(f.corps), jour.office).toBe(/^Qui vivis/m.test(latin));
		}
	});

	it('nomme le saint du jour', () => {
		const sansNom: Record<string, string> = {};
		for (const { jour, p, latin } of fetes) {
			const f = p.nom && oraisonEnFrancais(hugueny, latin);
			if (f && !f.corps.includes(p.nom.split(/[ -]/)[0])) sansNom[jour.office] = p.nom;
		}
		expect(sansNom).toEqual({
			'S. Joseph, Époux de la Bienheureuse Vierge Marie, Confesseur': 'Joseph', // « l'Époux de votre très sainte Mère »
			'S. Calixte Ier, Pape et Martyr': 'Calixte Ier', // Deus, qui nos cónspicis : ne nomme pas le saint
			// orthographe d'Hugueny : Patrice, Gaëtan, Silvestre
			'S. Patrick, Évêque et Confesseur': 'Patrick',
			'S. Gaétan de Thiène, Confesseur': 'Gaétan de Thiène',
			'S. Sylvestre, Abbé': 'Sylvestre'
		});
	});
});

describe('la prière fondue', () => {
	it('175 des 177 fêtes de saints de 2026-2027 ont l’oraison en français ; les deux autres sont déclarées manquantes', () => {
		const sans = fetes.filter((f) => !oraisonEnFrancais(hugueny, f.latin)).map((f) => f.jour.date.slice(5));
		expect(fetes).toHaveLength(177);
		expect(sans).toEqual(hugueny.manquent.map((m) => m.jour));
		expect(sans).toEqual(['09-03', '10-09']);
	});

	it('toute l’année : un seul « Ainsi soit-il », les mots des deux livres, l’oraison du jour', () => {
		for (const { jour, p, latin, gertrude } of fetes) {
			const c = composerPriere(gertrude, p.nom, latin, hugueny)!;
			const priere = avecLeNom(gertrude.corps, p.nom);
			const f = oraisonEnFrancais(hugueny, latin);
			expect(c.corps.match(/Ainsi soit-il|Amen/g), jour.office).toHaveLength(1);
			const oraison = f?.corps ?? latin.replace(/\n℟\. Amen\.$/u, '');
			const i = c.corps.indexOf(oraison);
			expect(i, jour.office).toBeGreaterThan(0);
			expect(c.corps.indexOf(oraison, i + 1), jour.office).toBe(-1);
			// l'oraison ôtée, la prière de sainte Gertrude est entière, dans l'ordre
			expect(mots(c.corps.slice(0, i) + c.corps.slice(i + oraison.length)), jour.office).toBe(mots(priere));
			expect(c.latin, jour.office).toBe(f ? latin : null);
			expect(c.oraison).toBe(f ? 'fr' : 'la');
			if (p.nom) expect(c.corps, jour.office).not.toMatch(/\bN\.(?!-D\.)/);
			// les textes livrés restent entiers
			expect(gertrude.corps).toContain('Ainsi soit-il.');
		}
	});

	it('22 et 26 avril : le feuillet de Bruges, mis au pluriel, avec sa propre source', () => {
		for (const [date, noms] of [
			['04-22', 'Soter et Caius'],
			['04-26', 'Clet et Marcellin']
		]) {
			const { p, latin, gertrude } = fetes.find((f) => f.jour.date.endsWith(date))!;
			expect(latin).toMatch(/^Gregem tuum.*Mártyres tuos atque Summos Pontífices.*esse pastóres\./);
			const c = composerPriere(gertrude, p.nom, latin, hugueny)!;
			expect(c.corps).toContain(
				`Pasteur éternel, jetez un regard apaisé sur votre troupeau, et par l'intercession des bienheureux ${noms}, vos Martyrs et Souverains Pontifes, gardez-le sous votre perpétuelle protection ; Vous qui en avez fait les pasteurs de toute votre Église. Par Notre-Seigneur Jésus-Christ,`
			);
			expect(c.francais).toMatchObject({ page: '1-2', url: 'https://archive.org/details/france-offices-fr-1936-2' });
			expect(c.francais!.traducteur).toBeUndefined();
			expect(c.francais!.accord).toContain('au pluriel comme la p. 2 le prescrit');
		}
		const autre = fetes.find((f) => f.jour.date.endsWith('12-03'))!;
		expect(composerPriere(autre.gertrude, autre.p.nom, autre.latin, hugueny)!.francais!.traducteur).toBe('P. Hugueny, O. P.');
	});

	it('saint Jean : le « Notre Père » du livre reste après', () => {
		const g = pieces.get('gertrude:a-saint-jean-evangeliste')!;
		expect(fondre(g.corps, 'Oraison.')).toMatch(
			/jusqu'à la fin de ma vie\.\n\nOraison\. Ainsi soit-il\. \*Notre Père qui êtes aux cieux\*, etc\.$/
		);
	});

	it('sans oraison, la prière est inchangée ; sans prière, l’oraison garde sa forme ; sans rien, rien', () => {
		const g = pieces.get('gertrude:a-un-martyr')!;
		expect(composerPriere(g, 'Georges', null, hugueny)!.corps).toBe(avecLeNom(g.corps, 'Georges'));
		const seule = composerPriere(null, '', fetes[0].latin, hugueny)!;
		expect(seule.titre).toBe('Oraison de la messe');
		expect(seule.corps).toMatch(/^Nous prions instamment.*siècles\. Ainsi soit-il\.$/);
		expect(composerPriere(null, '', null, hugueny)).toBeNull();
		// hors ligne sans la traduction : le latin, à la même place
		expect(composerPriere(g, 'Georges', fetes[0].latin, null)!.oraison).toBe('la');
	});
});
