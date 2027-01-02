import { describe, expect, it, vi } from 'vitest';

vi.mock('./sync.ts', () => ({ supabase: () => ({}) }));
vi.mock('./db.ts', () => ({ db: {}, estModifie: () => false }));

const { rappelsDu, REGLAGES_DEFAUT } = await import('./rappels.ts');

const jours: Record<string, { office: string; rang: string; jeune_abstinence: { code: string; libelle: string } | null }> = {
	'2026-12-07': { office: 'S. Ambroise', rang: '3e cl.', jeune_abstinence: null },
	'2026-12-08': { office: 'Immaculée Conception', rang: '1re cl.', jeune_abstinence: null }
};
const ctx = {
	programme: {
		version: 1,
		entrees: [
			{
				id: 'prog:angelus',
				titre: 'Angélus',
				revision: 1,
				rang: 'praecipua',
				source: 'test',
				page: { moment: 'journee', ordre: 30, heures: ['06:00', '12:00', '18:00'], sections: [{ texte: 'paroissien:angelus' }] }
			}
		],
		plan: {},
		formules: [],
		a_fournir: []
	},
	reglages: [],
	pratiques: [],
	fetes: [
		{
			id: 'f1',
			titre: 'Mon baptême',
			genre: 'anniversaire',
			mois: 12,
			jour: 8,
			rappelVeille: true,
			notes: '',
			origine: 'personnel',
			creeLe: '',
			modifieLe: ''
		}
	],
	titres: { 'paroissien:angelus': 'Angélus' },
	livre: () => undefined,
	jour: async (d: string) => jours[d] as never
};

describe('rappels du jour', () => {
	it('matin, heures fixes, soir et veille de fête', async () => {
		const r = await rappelsDu('2026-12-07', { ...REGLAGES_DEFAUT, actif: true }, ctx as never);
		const titres = r.map((x) => `${x.quand.getHours()}h ${x.titre}`);
		expect(titres).toEqual([
			'6h Angélus',
			'7h Aujourd’hui, lundi 7 décembre',
			'12h Angélus',
			'18h Angélus',
			'20h Demain, mardi 8 décembre',
			'21h Prière du soir'
		]);
		expect(r.find((x) => x.titre.startsWith('Demain'))!.corps).toContain('Immaculée Conception');
		expect(r.find((x) => x.titre.startsWith('Demain'))!.corps).toContain('Mon baptême');
	});
	it('le nom d’un défunt n’est dit dans aucun rappel, ni la veille ni le jour même', async () => {
		const mort = { ...ctx.fetes[0], titre: '† Jeanne', profil: 'defunt' };
		for (const date of ['2026-12-07', '2026-12-08']) {
			const r = await rappelsDu(date, { ...REGLAGES_DEFAUT, actif: true }, { ...ctx, fetes: [mort] } as never);
			expect(JSON.stringify(r)).not.toContain('Jeanne');
			expect(JSON.stringify(r)).toMatch(/nniversaire d’un de vos défunts/);
		}
	});
	it('respecte les rappels désactivés', async () => {
		const r = await rappelsDu('2026-12-07', { ...REGLAGES_DEFAUT, actif: true, heuresFixes: false, soir: '', veille: '' }, ctx as never);
		expect(r.map((x) => x.titre)).toEqual(['Aujourd’hui, lundi 7 décembre']);
	});

	// docs/conception/PREMIERE_OUVERTURE.md : les heures fixes suivent la même journée qu'Aujourd'hui
	describe('heures fixes : réponses du profil, dates du profil et rang affiché', () => {
		const REGLAGES = { ...REGLAGES_DEFAUT, actif: true, matin: '', soir: '', veille: '' };
		const entree = (id: string, heure: string, quand: object) => ({
			id,
			titre: id,
			revision: 1,
			source: 'test',
			quand,
			page: { moment: 'soir', ordre: 5, heures: [heure], sections: [{ editorial: 'Essai.' }] }
		});
		const avec = (extra: object) => ({
			...ctx,
			programme: {
				...ctx.programme,
				entrees: [
					...ctx.programme.entrees,
					entree('essai:supplique', '17:30', { sauf: { reponses: { 'essai-medaille': 'non' } } }),
					entree('essai:bapteme', '09:00', { autour: { ancre: { profil: 'bapteme' }, de: -1, a: -1 } })
				]
			},
			fetes: [{ ...ctx.fetes[0], profil: 'bapteme' }],
			jour: async (d: string) => ({ ...jours[d], date: d }) as never,
			...extra
		});
		const heures = async (c: object) =>
			(await rappelsDu('2026-12-07', REGLAGES, c as never)).map((x) => `${x.quand.getHours()}h ${x.titre}`);
		const non = (le: string) => ({ date: le, reponses: { 'essai-medaille': { v: 'non', le } } });

		it('sans réponse, tout sonne ; la veille du baptême du profil sonne aussi', async () => {
			expect(await heures(avec({}))).toEqual(['6h Angélus', '9h essai:bapteme', '12h Angélus', '17h essai:supplique', '18h Angélus']);
		});
		it('« non » : la ligne retirée ne sonne plus, à partir du jour de la réponse', async () => {
			expect(await heures(avec({ reponses: non(new Date('2026-12-01T10:00:00').toISOString()) }))).not.toContain('17h essai:supplique');
			expect(await heures(avec({ reponses: non(new Date('2026-12-08T10:00:00').toISOString()) }))).toContain('17h essai:supplique');
		});
		it('une ligne cachée par le rang affiché ne sonne pas', async () => {
			expect(await heures(avec({ seuil: () => 'praecipua' }))).toEqual(['6h Angélus', '12h Angélus', '18h Angélus']);
			expect(await heures(avec({ seuil: () => 'supererogatoria' }))).toHaveLength(5);
		});
	});
});

describe('une neuvaine que l’utilisateur n’a pas prise', () => {
	const neuvaine = {
		id: 'plan:2026:essai',
		titre: 'Neuvaine d’essai',
		type: 'neuvaine',
		active: true,
		regle: { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: '2026-12-08' }
	};
	const avec = async (id: string, v?: string) => {
		const le = '2026-12-01T10:00:00.000Z';
		const reponses = v ? { date: le, reponses: { 'choix:neuvaines': { v, le } } } : undefined;
		const r = await rappelsDu('2026-12-07', { ...REGLAGES_DEFAUT, actif: true }, {
			...ctx,
			pratiques: [{ ...neuvaine, id }],
			reponses
		} as never);
		return r
			.map((x) => x.corps)
			.join('\n')
			.includes('Neuvaine d’essai');
	};
	it('ne s’annonce pas la veille ; prise, ou ajoutée à la main, elle s’annonce', async () => {
		expect(await avec('plan:2026:essai')).toBe(true);
		expect(await avec('plan:2026:essai', 'non')).toBe(false);
		expect(await avec('personnelle', 'non')).toBe(true);
		// à la date choisie dans « Mon jardin », la consécration s'annonce toujours
		expect(await avec('plan:consecration-a-jesus-par-marie-renouvellement', 'non')).toBe(true);
	});
});
