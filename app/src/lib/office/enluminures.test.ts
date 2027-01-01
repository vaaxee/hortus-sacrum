// Les bréviaires enluminés : dans chaque heure de chaque jour, une œuvre par partie réellement présente, aucun doublon,
// et le texte intact. Ne vérifie aucun texte religieux.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Jour } from '../calendrier.ts';
import { oeuvreDeLHeure, oeuvresDuJour, selonDirection, type Breviaire, type DonneesIllustrations, type Oeuvre } from '../illustrations.ts';
import { heuresDe } from '../programme/heures.ts';
import { extraire } from '../programme/texte.ts';
import { jourDuBreviaire, type CommunsBreviaire, type FichierJour } from './breviaire.ts';
import { decouper, enluminuresDuJour, referenceLatine, type Partie } from './enluminures.ts';
import { parvumDuJour, type DonneesParvum } from './parvum.ts';

const racine = join(import.meta.dirname, '..', '..', '..', '..');
const lire = <T>(...c: string[]) => JSON.parse(readFileSync(join(racine, 'data', ...c), 'utf-8')) as T;
const d = selonDirection(lire<DonneesIllustrations>('programme', 'illustrations.json'), 'latine');
const jours = readdirSync(join(racine, 'data', 'calendar')).flatMap((f) => lire<Jour[]>('calendar', f));
const annee = jours.filter((j) => j.date >= '2026-11-29' && j.date < '2027-11-28');
const communs = lire<CommunsBreviaire>('office', 'breviaire', '2026-2027', 'communs.json');
const parvum = lire<DonneesParvum>('office', 'parvum.json');
const petits = lire<{ prieres?: { id: string; titre: string; corps: string }[] }>('prieres', 'sources.json');
const semaine = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const heuresDuTexte = (corps: string) => heuresDe(corps).map((h) => ({ cle: h.cle, texte: extraire(corps, h.extrait)! }));
function corpsDe(b: Breviaire, date: string): string | undefined {
	if (b === 'parvum') return parvumDuJour(parvum, date)?.corps;
	if (b === 'romain') {
		const f = ['office', 'breviaire', '2026-2027', `${date.slice(5)}.json`];
		return existsSync(join(racine, 'data', ...f)) ? jourDuBreviaire(communs, lire<FichierJour>(...f)).corps : undefined;
	}
	const jour = semaine[new Date(date + 'T12:00:00').getDay()];
	return Object.values(petits)
		.flat()
		.find((p) => typeof p === 'object' && p?.titre === `Petit bréviaire du Sacré-Cœur — office du ${jour}`)?.corps;
}
/** Ce que le texte annonce lui-même, lu autrement que par `decouper` : tous ses titres. */
const ATTENDUES: [Partie, RegExp][] = [
	['hymne', /^(### Hymnus|### Hymne|\[r\]Hymnus\[\/r\])$/m],
	['psaumes', /^### Psalmi/m],
	['lecons', /^(### Capitulum|### Lectio|\[r\]Lectio 1\[)/m],
	['cantique', /^### Canticum: /m],
	['oraison', /^### (Oratio|Prions)$/m]
];

describe('bréviaires enluminés', () => {
	const BREVIAIRES: Breviaire[] = ['sacre-coeur', 'romain', 'parvum'];
	it.each(BREVIAIRES)(
		'%s : une œuvre par partie présente, à toute heure de l’année, sans doublon, le texte intact',
		(b) => {
			let offices = 0;
			for (const direction of ['latine', 'grecque', 'francaise'] as const) {
				const donnees = selonDirection(d, direction);
				for (const j of annee) {
					const corps = corpsDe(b, j.date);
					if (!corps) continue;
					offices++;
					const heures = heuresDuTexte(corps);
					const e = enluminuresDuJour(donnees, b, heures, j);
					const fautes: string[] = [];
					for (const h of heures) {
						const { ouverture, parties } = e[h.cle];
						const presentes = ATTENDUES.filter(([, r]) => r.test(h.texte)).map(([p]) => p);
						const toutes = [ouverture, ...Object.values(parties)] as Oeuvre[];
						if (!ouverture || ouverture !== oeuvreDeLHeure(donnees, b, h.cle, j)) fautes.push(`${h.cle} ouverture`);
						if (Object.keys(parties).sort().join() !== [...presentes].sort().join())
							fautes.push(`${h.cle} ${Object.keys(parties)} / ${presentes}`);
						if (new Set(toutes).size !== toutes.length) fautes.push(`${h.cle} doublon`);
						if (toutes.includes(oeuvresDuJour(donnees, j)[0])) fautes.push(`${h.cle} celle d’Aujourd’hui`);
						const morceaux = decouper(h.texte);
						if (
							morceaux
								.map((m) => m.texte)
								.filter(Boolean)
								.join('\n\n') !==
							h.texte
								.split(/\n{2,}/)
								.map((p) => p.trim())
								.filter(Boolean)
								.join('\n\n')
						)
							fautes.push(`${h.cle} texte`);
					}
					expect(fautes, `${j.date} ${b} ${direction}`).toEqual([]);
				}
			}
			expect(offices).toBeGreaterThan(700);
		},
		60_000
	);

	it('les images propres : psautier, cantiques, passages lus', () => {
		const j = annee.find((x) => x.date === '2027-05-20')!;
		const de = (texte: string) => enluminuresDuJour(d, 'parvum', [{ cle: 'laudes', texte }], j).laudes.parties;
		expect(de('### Psalmi\n\n[r]Psalmus 109[/r]\nx').psaumes!.sujets.some((s) => ['psaume-109', 'trinite'].includes(s))).toBe(true);
		expect(de('### Psalmi\n\n[r]Psalmus 92[/r]\nx\n\n[r]Psalmus 97[/r]\nx').psaumes!.sujets).toContain('psaume-97');
		expect(de('### Psalmi\n\n[r]Psalmus 9[/r]\nx').psaumes!.sujets.some((s) => ['psautier', 'david'].includes(s))).toBe(true);
		expect(de('### Canticum: Benedictus\n\nx').cantique!.sujets).toContain('zacharie');
		expect(de('### Canticum: Magnificat\n\nx').cantique!.sujets).toContain('visitation');
		expect(de('### Canticum: Nunc dimittis\n\nx').cantique!.sujets).toContain('presentation');
		expect(de('### Capitulum Versus\n\n[r]Luc 1:26-28[/r]\nx').lecons!.sujets).toContain('annonciation');
	});

	it('les références latines', () => {
		expect(referenceLatine('[r]Isa 7:14-15[/r]')).toBe('Is 7, 14-15');
		expect(referenceLatine('[r]2. Tim 4:7-8[/r]')).toBe('2 Tm 4, 7-8');
		expect(referenceLatine('[r]3 Reg 1:1[/r]')).toBe('1 R 1, 1');
		expect(referenceLatine('[r]Psalmus 92[/r]')).toBeUndefined();
	});

	it('d’un jour à l’autre, l’heure change de miniatures', () => {
		const deux = ['2027-05-12', '2027-05-13'].map((date) => {
			const j = annee.find((x) => x.date === date)!;
			return enluminuresDuJour(d, 'parvum', heuresDuTexte(corpsDe('parvum', date)!), j).laudes.parties;
		});
		for (const p of ['psaumes', 'hymne', 'oraison'] as const) expect(deux[0][p], p).not.toBe(deux[1][p]);
	});
});
