/** Textes des rappels, calculés sur les vraies données : programme, prières livrées, calendrier, plan de l'année. */
import { describe, expect, it, vi } from 'vitest';
import { CALENDRIER, calendrierDe, corps, PLAN, PROGRAMME, TEXTES } from './programme/donnees-de-test.ts';
import { DEBORD, LONGUEUR, longue, plusJours, premiersMots, texteDuSoir } from './rappels-textes.ts';

vi.mock('./sync.ts', () => ({ supabase: () => ({}) }));
vi.mock('./db.ts', () => ({ db: {}, estModifie: () => false }));
const { JOURS, prochains, rappelsDu, REGLAGES_DEFAUT } = await import('./rappels.ts');

const jours = new Map([...CALENDRIER, ...calendrierDe('2027-2028')].map((j) => [j.date, j]));
const ctx = {
	programme: PROGRAMME,
	reglages: [],
	pratiques: PLAN,
	fetes: [],
	titres: Object.fromEntries([...TEXTES.values()].map((t) => [t.id, t.titre])),
	livre: corps,
	jour: async (d: string) => jours.get(d)
};
const r = { ...REGLAGES_DEFAUT, actif: true };
const montrer = async (d: string) =>
	(await rappelsDu(d, r, ctx)).map((x) => `${x.quand.toTimeString().slice(0, 5)} ${x.titre} | ${x.corps.replace(/\n/g, ' ⏎ ')}`);
const mots = (s: string) =>
	s
		.replace(/[*_]/g, '')
		.replace(/[℣℟]\.?/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

describe('dates', () => {
	it('« 1er janvier », et le 21 reste le 21', () => {
		expect(longue('2027-01-01')).toBe('vendredi 1er janvier');
		expect(longue('2027-01-21')).toBe('jeudi 21 janvier');
	});
	it('un jour de plus reste un jour, même quand l’heure change', () => {
		expect(plusJours('2027-03-27', 1)).toBe('2027-03-28');
		expect(plusJours('2027-03-28', 1)).toBe('2027-03-29');
		expect(plusJours('2027-10-30', 2)).toBe('2027-11-01');
		expect(plusJours('2026-12-31', 1)).toBe('2027-01-01');
	});
});

describe('premiers mots d’une prière', () => {
	it('mot pour mot, coupés à une limite naturelle', () => {
		expect(premiersMots(corps('paroissien:angelus'))).toBe(
			'L’ange du Seigneur annonça à Marie,\nEt elle conçut par l’opération du Saint-Esprit.'
		);
		expect(premiersMots(corps('paroissien:priere-du-soir'), PROGRAMME.formules)).toMatch(/^Je vous adore, ô mon Dieu/);
		expect(premiersMots(corps('utilisateur:supplique-medaille-miraculeuse'))).toMatch(/en cette vallée de larmes…$/);
	});
	it('toutes les prières livrées : rien d’ajouté, rien de changé, jamais trop long', () => {
		for (const t of TEXTES.values()) {
			const m = premiersMots(t.corps, PROGRAMME.formules);
			expect(m.length, t.id).toBeLessThanOrEqual(LONGUEUR + DEBORD + 1);
			expect(mots(t.corps.replace(/\[r\][\s\S]*?\[\/r\]/g, ' ')), t.id).toContain(mots(m.replace(/…$/, '')));
		}
	});
});

describe('le soir', () => {
	it('le nombre seul, au singulier, au pluriel, et quand tout est fait', () => {
		expect(texteDuSoir('', 3).corps).toBe('Il reste 3 dévotions.');
		expect(texteDuSoir('', 1).corps).toBe('Il reste une dévotion.');
		expect(texteDuSoir('', 0).corps).toBe('Toutes les dévotions du jour sont faites.');
	});
	it('aujourd’hui seulement ; les autres jours gardent la formule générale', async () => {
		const c = { ...ctx, reste: { date: '2027-01-04', n: 4 } };
		const soir = async (d: string) => (await rappelsDu(d, r, c)).find((x) => x.genre === 'soir')!.corps;
		expect(await soir('2027-01-04')).toBe('Il reste 4 dévotions.');
		expect(await soir('2027-01-05')).toMatch(/^Je vous adore/);
	});
});

describe('l’année entière', () => {
	it('jamais le titre répété dans le corps, titres sur une ligne, corps à la mesure de l’écran', async () => {
		const longs: string[] = [];
		for (const j of CALENDRIER)
			for (const x of await rappelsDu(j.date, r, ctx)) {
				expect(x.corps.toLowerCase()).not.toBe(x.titre.toLowerCase());
				expect(x.titre).not.toMatch(/ 1 [a-zéû]+$/);
				expect(x.titre.length, x.titre).toBeLessThanOrEqual(45);
				if (x.corps.length > 200) longs.push(`${j.date} ${x.corps.length} ${x.corps}`);
			}
		expect(longs).toEqual([]);
	}, 60_000);
	it('Regina cæli au temps pascal', async () => {
		expect((await montrer('2027-04-05')).filter((x) => x.startsWith('12:00'))[0]).toMatch(
			/^12:00 Regina Cæli \| Reine du ciel, réjouissez-vous/
		);
	});
});

describe('trente jours préparés', () => {
	it('chaque jour y est une fois, l’heure du matin reste l’heure du matin au changement d’heure, et le dernier jour invite', async () => {
		const t = performance.now();
		const l = await prochains(r, JOURS, ctx, new Date('2027-03-10T00:01:00'));
		console.log(`30 jours : ${l.length} rappels, ${Math.round(performance.now() - t)} ms`);
		const matins = l.filter((x) => x.titre.startsWith('Aujourd’hui'));
		expect(matins).toHaveLength(30);
		expect(new Set(matins.map((x) => x.quand.getHours()))).toEqual(new Set([7]));
		expect(l.length).toBeLessThan(1000);
		const fin = l.filter((x) => x.titre === 'Les rappels s’arrêtent ce soir');
		expect(fin.map((x) => x.quand.toDateString())).toEqual([new Date('2027-04-08T12:00:00').toDateString()]);
	});
});

it.runIf(process.env.MONTRER)('liste à relire', async () => {
	for (const d of [
		'2027-01-10',
		'2027-01-11',
		'2027-01-12',
		'2027-01-13',
		'2027-01-14',
		'2027-01-15',
		'2027-01-16',
		'2026-12-24',
		'2026-12-25',
		'2026-12-31',
		'2027-02-10',
		'2027-02-27',
		'2027-02-04',
		'2027-02-05',
		'2027-04-05'
	])
		console.log(`\n${longue(d)}\n${(await montrer(d)).join('\n')}`);
});
