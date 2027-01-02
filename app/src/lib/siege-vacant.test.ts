/**
 * Siège vacant : toute l'année 2026-2027, les versets pour le pape et l'évêque, et ce que le Rituel dit des litanies des saints,
 * et rien d'autre, sont omis ou rendus ; de même dans les textes de la bibliothèque.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { parHeure } from '../../scripts/hugueny.mjs';
import { jourDuBreviaire, type CommunsBreviaire, type FichierJour } from './office/breviaire.ts';
import { rendreEnFrancais, type HeureFr } from './office/hugueny-fr.ts';
import type { PsautierFr } from './office/psautier-fr.ts';
import { rendrePriere } from './langues.ts';
import { reglerSiegeVacant, selonLeSiege, TEXTES_DES_INTENTIONS, TEXTES_DU_SIEGE } from './siege-vacant.ts';

const office = new URL('../../../data/office/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, office), 'utf-8')) as T;
const communs = lire<CommunsBreviaire>('breviaire/2026-2027/communs.json');
const jours = readdirSync(new URL('breviaire/2026-2027/', office))
	.filter((f) => /^\d/.test(f))
	.map((f) => lire<FichierJour>(`breviaire/2026-2027/${f}`));

const CONSERVET = '℟. Dóminus consérvet eum, et vivíficet eum, et beátum fáciat eum in terra, et non tradat eum in ánimam inimicórum ejus.';
const VERSET = '℣. Orémus pro beatíssimo Papa nostro N.';
const FERIALES = `${VERSET}\n${CONSERVET}\n`;
const EVEQUE = '℣. Orémus et pro Antístite nostro N.\n℟. Stet et pascat in fortitúdine tua, Dómine, in sublimitáte nóminis tui.\n';
/** Litanies des saints : le verset, l'oraison et l'invocation (Rituale Romanum, tit. V, ch. 3). */
const LITANIES = `℣. Orémus pro Pontífice nostro N.\n${CONSERVET}\n`;
const ORAISON =
	'Omnípotens sempitérne Deus, miserére fámulo tuo Pontífici nostro N., et dírige eum secúndum tuam cleméntiam in viam salútis ætérnæ: ut, te donánte, tibi plácita cúpiat, et tota virtúte perfíciat.\n';
const heures = (corps: string) => corps.split(/^(?=## )/m);

describe('Siège apostolique vacant', () => {
	afterEach(() => reglerSiegeVacant(true));

	it('d’office : ni verset ni répons ; rallumés, ils reviennent ; le reste mot pour mot', () => {
		const touchees = new Set<string>();
		const litanies: string[] = [];
		let nombre = 0;
		for (const j of jours) {
			const vacant = jourDuBreviaire(communs, j).corps;
			reglerSiegeVacant(false);
			const plein = jourDuBreviaire(communs, j).corps;
			reglerSiegeVacant(true);
			expect(vacant).not.toMatch(/Papa nostro|Antístite nostro|Pontífic[ei] nostro|Apostólicum et omnes/);
			let attendu = plein;
			for (const ote of [FERIALES, EVEQUE, LITANIES, ORAISON]) attendu = attendu.split(ote).join('');
			attendu = attendu.replace('Ut domnum Apostólicum et omnes ecclesiásticos órdines', 'Ut omnes ecclesiásticos órdines');
			expect(vacant).toBe(attendu);
			if (plein.includes('Ut domnum Apostólicum')) {
				litanies.push(j.date);
				for (const x of [LITANIES, ORAISON]) expect(plein.split(x), j.date).toHaveLength(2);
				expect(vacant).toContain('Ut omnes ecclesiásticos órdines in sancta religióne conserváre dignéris, te rogámus, audi nos.');
			}
			if (!plein.includes(VERSET)) continue;
			nombre++;
			const v = heures(vacant);
			heures(plein).forEach((h, i) => h !== v[i] && touchees.add(h.slice(3, h.indexOf(' ·'))));
			// les versets voisins se suivent
			expect(vacant).toContain('℟. Et sancti tui exsúltent.\n\n℣. Dómine, salvum fac regem.');
		}
		expect(nombre).toBeGreaterThan(20);
		expect([...touchees].sort()).toEqual(['Laudes', 'Vêpres']);
		expect(litanies).toEqual(['2027-04-25', '2027-05-03', '2027-05-04', '2027-05-05']);
	});

	it('en français aussi, le reste de l’heure inchangé', () => {
		const pieces = readdirSync(new URL('breviaire-fr/hugueny/', office)).flatMap(
			(f) => lire<{ pieces: { la: string; fr: string; heure: string }[] }>(`breviaire-fr/hugueny/${f}`).pieces
		);
		const fr = parHeure(pieces) as Record<string, HeureFr>;
		const fillion = lire<PsautierFr>('breviaire-fr/psautier-fillion.json');
		const lignes = (h: string) =>
			h
				.replace(/<br>|<\/?(div|p)[^>]*>/g, '\n')
				.split('\n')
				.filter(Boolean);
		const j = jours.find((x) => jourDuBreviaire(communs, x, false).corps.split(VERSET).length === 3)!;
		const rendre = (vacant: boolean, nom: string) => {
			const h = heures(jourDuBreviaire(communs, j, vacant).corps).find((x) => x.startsWith(`## ${nom}`))!;
			return lignes(rendreEnFrancais(h.slice(h.indexOf('\n')), fillion, fr[nom.toLowerCase()]));
		};
		for (const nom of ['Laudes', 'Vêpres']) {
			const plein = rendre(false, nom);
			const sans = rendre(true, nom);
			const otees = plein.filter((l) => !sans.includes(l));
			expect(plein.length - sans.length).toBe(8);
			expect(otees.join(' ')).toMatch(/Papa nostro N\. .*inimicórum.*Pape N.*ennemis.*Antístite nostro N\. .*évêque N/);
			expect(plein.filter((l) => !otees.includes(l))).toEqual(sans);
		}
	});

	it('bibliothèque : litanies et neuvaines de 1886, et rien que les mots dits', () => {
		const sources = lire<{ pieces: { id: string; corps: string; latin: string }[] }>('../prieres/sources.json').pieces;
		const de = (id: string) => sources.find((p) => p.id === id)!;
		for (const id of TEXTES_DU_SIEGE) {
			const { corps } = de(id);
			const dit = selonLeSiege(id, corps);
			expect(dit, id).not.toMatch(/Souverain Pontife|le Pape|le pasteur, etc/);
			expect(corps.length - dit.length, id).toBeGreaterThan(20);
			expect(corps.length - dit.length, id).toBeLessThan(110);
			expect(selonLeSiege(id, corps, false), id).toBe(corps);
			expect(rendrePriere(de(id), corps).html, id).not.toMatch(/Souverain Pontife|le Pape|le pasteur, etc/);
		}
		expect(selonLeSiege('paroissien:litanies-des-saints', de('paroissien:litanies-des-saints').corps)).toContain(
			'Daignez maintenir dans votre sainte religion tous les ordres de la hiérarchie ecclésiastique, nous vous en supplions.'
		);
		for (const id of TEXTES_DES_INTENTIONS) expect(selonLeSiege(id, de(id).corps), id).toBe(de(id).corps);
		// aucun autre texte n'est touché
		for (const p of sources) if (!TEXTES_DU_SIEGE.includes(p.id)) expect(selonLeSiege(p.id, p.corps)).toBe(p.corps);
	});
});
