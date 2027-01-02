import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lireRef, type Livre, type Verset } from '../ecriture.ts';
import { LIVRES } from '../livres-bible.ts';
import { debutDuPassage, penseeDu, place, SERIES, type Pensee, type Serie } from '../pensee.ts';
import type { ElementRoue, Pratique } from '../types.ts';
import { calendrierDe, corps, planDe, PROGRAMME, TEXTES } from './donnees-de-test.ts';
import { journee } from './journee.ts';
import { extraire } from './texte.ts';
import type { SectionResolue } from './types.ts';

const lire = <T>(chemin: string): T => JSON.parse(readFileSync(new URL(`../../../../data/${chemin}`, import.meta.url), 'utf-8')) as T;
const ROUES = new Map(lire<{ roues: { id: string; elements: ElementRoue[] }[] }>('roues.json').roues.map((r) => [r.id, r.elements]));
const ANNEES = [2025, 2026, 2027, 2028, 2029, 2030].map((a) => `${a}-${a + 1}`);
const element = (p: Pensee) => ROUES.get(p.serie)![p.rang];
const en2027 = calendrierDe('2026-2027');
const du = (date: string) => penseeDu(en2027, date)!;

describe('pensée du jour : le calendrier', () => {
	it('chaque série a le nombre livré, et chaque élément un passage de l’Écriture', () => {
		for (const [id, s] of Object.entries(SERIES)) {
			expect(ROUES.get(id), id).toHaveLength(s.nombre);
			for (const e of ROUES.get(id)!) expect(lireRef(e.lecture ?? ''), `${id} : ${e.fr}`).toBeTruthy();
		}
	});
	it('une pensée chaque jour des années livrées, jamais la même deux jours de suite', () => {
		let hier = '';
		for (const jour of ANNEES.flatMap((a) => calendrierDe(a).map((j, _, l) => ({ date: j.date, l })))) {
			const p = penseeDu(jour.l, jour.date);
			expect(p, jour.date).toBeTruthy();
			expect(`${p!.serie}/${p!.rang}`, jour.date).not.toBe(hier);
			hier = `${p!.serie}/${p!.rang}`;
		}
	});
	it('les séries suivent le temps', () => {
		const attendu: [string, Serie, number][] = [
			['2026-11-29', 'fins-dernieres', 0],
			['2026-12-25', 'beatitudes', 0],
			['2027-01-01', 'beatitudes', 7],
			['2027-01-05', 'vertus-cardinales', 3],
			['2027-01-06', 'commandements', 0],
			['2027-02-10', 'oeuvres-satisfaction', 0],
			['2027-03-14', 'psaumes-penitence', 0],
			['2027-03-28', 'sacrements', 0],
			['2027-05-11', 'fruits-saint-esprit', 0],
			['2027-05-22', 'fruits-saint-esprit', 11],
			['2027-05-23', 'commandements', 0]
		];
		for (const [date, serie, rang] of attendu) expect(du(date), date).toEqual({ serie, rang });
		expect(element(du('2027-01-01')).lecture).toBe('Mt 5, 10');
		expect(penseeDu(en2027, '2030-01-01')).toBeUndefined();
	});
	it('place dans la série', () => {
		expect(place(du('2027-01-01'))).toBe('8e des huit béatitudes');
		expect(place(du('2026-11-29'))).toBe('1re des quatre fins dernières');
		expect(place(du('2027-03-28'))).toBe('1er des sept sacrements');
	});
	it('un long passage est coupé entre deux versets, jamais dedans', () => {
		const v: Verset[] = [
			[1, 'a'.repeat(200)],
			[2, 'b'.repeat(100)]
		];
		expect(debutDuPassage(v)).toEqual({ texte: v[0][1], entier: false });
		expect(debutDuPassage(v, 400)).toEqual({ texte: `${v[0][1]} ${v[1][1]}`, entier: true });
		expect(debutDuPassage([[1, 'c'.repeat(900)]]).entier).toBe(true);
	});
});

// ------------------------------------------------------------ jamais ce que la journée dit déjà (unicité)

const net = (s: string) =>
	s
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/æ/g, 'ae')
		.replace(/œ/g, 'oe')
		.replace(/j/g, 'i')
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
const livres = new Map<string, Livre>();
/** Les suites de six mots du passage, en français et en latin. */
function suites(ref: string): string[][] {
	const r = lireRef(ref)!;
	const id = LIVRES[r.livre].id;
	if (!livres.has(id)) livres.set(id, lire<Livre>(`ecriture/${id}.json`));
	return (['fr', 'la'] as const).map((k) => {
		const l = k === 'la' && r.la ? r.la : r;
		const versets = livres.get(id)!.chapitres.find((c) => c.n === l.chapitre)?.[k] ?? [];
		const mots = net(
			versets
				.filter(([n]) => !l.de || (n >= l.de && n <= (l.a ?? l.de)))
				.map(([, t]) => t)
				.join(' ')
		).split(' ');
		return mots.slice(0, Math.max(0, mots.length - 5)).map((_, i) => ` ${mots.slice(i, i + 6).join(' ')} `);
	});
}
/** Psaumes de la pénitence : ce qui les trahit dans une autre traduction que Crampon (début ou verset propre). */
const PSAUMES = [
	['quoniam infirmus sum', 'laboravi in gemitu'],
	['beati quorum', 'quoniam tacui'],
	['sagittae tuae infixae', 'putruerunt'],
	['amplius lava me', 'tibi soli peccavi'],
	['similis factus sum pellicano', 'percussus sum ut foenum'],
	['de profundis clamavi', 'si iniquitates observaveris'],
	['expandi manus meas', 'collocavit me in obscuris']
];
const REPONSES = {
	'scapulaire-carmel': 'impose',
	'carmel-office': 'chapelet',
	'scapulaire-saint-michel': 'oui',
	'medaille-miraculeuse': 'oui',
	'cordon-saint-joseph': 'oui',
	'chapelet-selon-le-temps': 'oui'
};
const gardes = new Map<string, string>();
function dit(s: SectionResolue): string {
	const cle = `${s.texte}|${JSON.stringify(s.extrait ?? null)}|${s.rang ?? ''}`;
	if (!gardes.has(cle)) {
		const t = corps(s.texte!);
		gardes.set(cle, ` ${net(t ? (extraire(t, s.extrait, s.rang) ?? '') : '')} `);
	}
	return gardes.get(cle)!;
}

describe('pensée du jour : rien que la journée dise déjà', () => {
	const cas = [...ANNEES.map((a) => [a, 'réglages livrés'] as const), ['2026-2027', 'pratiques facultatives allumées'] as const];
	it.each(cas)(
		'%s, %s',
		(annee, profil) => {
			const cal = calendrierDe(annee);
			const pratiques: Pratique[] = planDe(cal);
			const contexte = profil === 'réglages livrés' ? {} : { examenActif: true, profil: { bapteme: '12-08' }, reponses: REPONSES };
			const redites: string[] = [];
			for (const jour of cal) {
				const p = penseeDu(cal, jour.date)!;
				const v = suites(element(p).lecture!);
				const j = journee(PROGRAMME, { jour, pratiques, corps, ...contexte } as Parameters<typeof journee>[1]);
				for (const l of [...j.lignes, ...j.lectures, ...j.proposees])
					for (const s of l.sections) {
						if (!s.texte || !TEXTES.has(s.texte)) continue;
						const t = dit(s);
						const redit =
							v.some((g) => g.length > 0 && g.filter((x) => t.includes(x)).length * 2 >= g.length) ||
							(p.serie === 'psaumes-penitence' && PSAUMES[p.rang].some((x) => t.includes(x)));
						if (redit) redites.push(`${jour.date} ${element(p).fr} : ${s.texte} (${l.id})`);
					}
			}
			expect(redites).toEqual([]);
		},
		60_000
	);
});
