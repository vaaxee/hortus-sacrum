/** Siège vacant : toute l'année 2026-2027, le verset pour le pape et son répons, et rien d'autre, sont omis ou rendus. */
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { parHeure } from '../../scripts/hugueny.mjs';
import { jourDuBreviaire, type CommunsBreviaire, type FichierJour } from './office/breviaire.ts';
import { rendreEnFrancais, type HeureFr } from './office/hugueny-fr.ts';
import type { PsautierFr } from './office/psautier-fr.ts';
import { reglerSiegeVacant } from './siege-vacant.ts';

const office = new URL('../../../data/office/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, office), 'utf-8')) as T;
const communs = lire<CommunsBreviaire>('breviaire/2026-2027/communs.json');
const jours = readdirSync(new URL('breviaire/2026-2027/', office))
	.filter((f) => /^\d/.test(f))
	.map((f) => lire<FichierJour>(`breviaire/2026-2027/${f}`));

const VERSET = '℣. Orémus pro beatíssimo Papa nostro N.';
const REPONS = '℟. Dóminus consérvet eum, et vivíficet eum, et beátum fáciat eum in terra, et non tradat eum in ánimam inimicórum ejus.';
const heures = (corps: string) => corps.split(/^(?=## )/m);

describe('Siège apostolique vacant', () => {
	afterEach(() => reglerSiegeVacant(true));

	it('d’office : ni verset ni répons ; rallumés, ils reviennent ; le reste mot pour mot', () => {
		const touchees = new Set<string>();
		let nombre = 0;
		for (const j of jours) {
			const vacant = jourDuBreviaire(communs, j).corps;
			reglerSiegeVacant(false);
			const plein = jourDuBreviaire(communs, j).corps;
			reglerSiegeVacant(true);
			expect(vacant).not.toContain('Papa nostro');
			expect(vacant).toBe(plein.split(`${VERSET}\n${REPONS}\n`).join(''));
			if (!plein.includes(VERSET)) continue;
			nombre++;
			const v = heures(vacant);
			heures(plein).forEach((h, i) => h !== v[i] && touchees.add(h.slice(3, h.indexOf(' ·'))));
			// le verset de l'évêque reste, à sa place
			expect(vacant).toContain('℟. Et sancti tui exsúltent.\n℣. Orémus et pro Antístite nostro N.');
		}
		expect(nombre).toBeGreaterThan(20);
		expect([...touchees].sort()).toEqual(['Laudes', 'Vêpres']);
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
			expect(plein.length - sans.length).toBe(4);
			expect(otees.join(' ')).toMatch(/Papa nostro N\. .*inimicórum.*Pape N.*ennemis/);
			expect(plein.filter((l) => !otees.includes(l))).toEqual(sans);
		}
	});
});
