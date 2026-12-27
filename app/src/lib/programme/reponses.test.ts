/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : la clé `reponses` de `Quand`, sur toute l'année 2026-2027.
 * Sans réponse, la journée est celle de tous ; une réponse n'agit que par ajout ou retrait, sans dépendre des autres ;
 * elle ne vaut qu'à partir de son jour. Les lignes nouvelles sont essayées avec des entrées fictives, ici seulement.
 */
import { describe, expect, it } from 'vitest';
import { fusionnerReponses, reponsesDu, type ProfilReponses } from '../reponses.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME } from './donnees-de-test.ts';
import { appliquerReglages, journee, repetee, type Contexte } from './journee.ts';
import { vaut } from './quand.ts';
import type { EntreeProgramme, Journee, Programme } from './types.ts';

const PROFIL = { bapteme: '12-08', 'ceremonies-bapteme': '03-14' };
const annee = (reponses?: Record<string, string>, programme: Programme = PROGRAMME, extra: Partial<Contexte> = {}) =>
	CALENDRIER.map((jour) => journee(programme, { jour, pratiques: PLAN, corps, profil: PROFIL, ...(reponses && { reponses }), ...extra }));
const lignes = (jr: Journee) => jr.lignes.map((l) => l.id);
const textes = (jr: Journee, id: string) => (jr.lignes.find((l) => l.id === id)?.sections ?? []).map((s) => s.texte);
const dits = (jr: Journee) => [...jr.lignes, ...jr.lectures].flatMap((l) => l.sections.map((s) => s.texte));
const jourSemaine = (jr: Journee) => new Date(jr.date + 'T12:00:00').getDay();

const SANS = annee();
const CORDON = 'cordon-saint-joseph';
const MEDAILLE = 'medaille-miraculeuse';
const NON = { [CORDON]: 'non', [MEDAILLE]: 'non' };

/** Les clés de réponse que le programme livré consulte. */
function clesDuProgramme(): string[] {
	const cles = new Set<string>();
	const voir = (x: unknown): void => {
		if (Array.isArray(x)) return x.forEach(voir);
		if (!x || typeof x !== 'object') return;
		for (const [k, v] of Object.entries(x)) {
			if (k === 'reponses') for (const c of Object.keys(v as object)) cles.add(c);
			else voir(v);
		}
	};
	voir(PROGRAMME.entrees);
	voir(PROGRAMME.plan);
	return [...cles].sort();
}

/**
 * Le programme tel qu'il serait sans aucune condition `reponses` : une condition qui en demande une ne vaut jamais
 * (l'entrée, la section, l'insertion ou le cas qui la porte s'en va), une exception qui en demande une tombe.
 */
function sansConditions<T>(x: T): T {
	const JAMAIS = Symbol('jamais');
	const quand = (q: Record<string, unknown>): Record<string, unknown> | typeof JAMAIS => {
		if ('reponses' in q) return JAMAIS;
		const out: Record<string, unknown> = { ...q };
		if (q.sauf) {
			const s = quand(q.sauf as Record<string, unknown>);
			if (s === JAMAIS) delete out.sauf;
			else out.sauf = s;
		}
		if (q.ou) {
			const ou = (q.ou as Record<string, unknown>[]).map(quand).filter((y) => y !== JAMAIS);
			if (!ou.length) return JAMAIS;
			out.ou = ou;
		}
		return out;
	};
	const voir = (v: unknown): unknown => {
		if (Array.isArray(v)) return v.map(voir).filter((y) => y !== JAMAIS);
		if (!v || typeof v !== 'object') return v;
		const o = v as Record<string, unknown>;
		const out: Record<string, unknown> = {};
		for (const [k, y] of Object.entries(o)) {
			if (k === 'quand') {
				const q = quand(y as Record<string, unknown>);
				if (q === JAMAIS) return JAMAIS;
				out.quand = q;
			} else out[k] = voir(y);
		}
		return out;
	};
	return voir(x) as T;
}

describe('la condition `reponses`', () => {
	const j = { date: '2027-01-27' };
	it('sans réponse, n’est jamais vraie ; une liste vaut pour l’une de ses valeurs ; toutes les clés doivent convenir', () => {
		expect(vaut({ reponses: { a: 'oui' } }, j)).toBe(false);
		expect(vaut({ reponses: { a: 'oui' } }, { ...j, reponses: {} })).toBe(false);
		expect(vaut({ reponses: { a: 'oui' } }, { ...j, reponses: { a: 'oui' } })).toBe(true);
		expect(vaut({ reponses: { a: 'oui' } }, { ...j, reponses: { a: 'non' } })).toBe(false);
		expect(vaut({ reponses: { a: ['impose', 'porte'] } }, { ...j, reponses: { a: 'porte' } })).toBe(true);
		expect(vaut({ reponses: { a: ['impose', 'porte'] } }, { ...j, reponses: { a: 'inconnu' } })).toBe(false);
		expect(vaut({ reponses: { a: 'oui', b: 'oui' } }, { ...j, reponses: { a: 'oui' } })).toBe(false);
		expect(vaut({ reponses: { a: 'oui', b: 'oui' } }, { ...j, reponses: { a: 'oui', b: 'oui' } })).toBe(true);
	});
	it('une ligne existante se garde par `sauf` : elle reste sans réponse, et ne part que sur « non »', () => {
		const q = { sauf: { reponses: { a: 'non' } } };
		expect(vaut(q, j)).toBe(true);
		expect(vaut(q, { ...j, reponses: { a: 'oui' } })).toBe(true);
		expect(vaut(q, { ...j, reponses: { a: 'inconnu' } })).toBe(true);
		expect(vaut(q, { ...j, reponses: { a: 'non' } })).toBe(false);
		// à côté d'une autre exception : `sauf` est un ET, il faut `ou`
		const cordon = { sauf: { ou: [{ jours_semaine: [3] }, { reponses: { a: 'non' } }] } };
		expect(vaut(cordon, j)).toBe(false); // un mercredi
		expect(vaut(cordon, { date: '2027-01-28' })).toBe(true);
		expect(vaut(cordon, { date: '2027-01-28', reponses: { a: 'non' } })).toBe(false);
	});
});

describe('une réponse ne vaut qu’à partir de son jour', () => {
	const le = (jour: string) => new Date(`${jour}T15:00:00`).toISOString();
	const p: ProfilReponses = {
		date: le('2027-01-10'),
		reponses: { a: { v: 'non', le: le('2027-01-10') }, b: { v: 'oui', le: le('2027-01-05') } }
	};
	it('les jours d’avant gardent leur journée', () => {
		expect(reponsesDu(p, '2027-01-04')).toBeUndefined();
		expect(reponsesDu(p, '2027-01-05')).toEqual({ b: 'oui' });
		expect(reponsesDu(p, '2027-01-09')).toEqual({ b: 'oui' });
		expect(reponsesDu(p, '2027-01-10')).toEqual({ a: 'non', b: 'oui' });
		expect(reponsesDu(p, '2027-06-01')).toEqual({ a: 'non', b: 'oui' });
		expect(reponsesDu(undefined, '2027-06-01')).toBeUndefined();
	});
	it('une réponse effacée ne vaut plus', () => {
		expect(reponsesDu({ date: le('2027-01-12'), reponses: { a: { v: '', le: le('2027-01-12') } } }, '2027-01-12')).toBeUndefined();
	});
	it('l’Historique ne trouve pas de ligne « manquée » aux jours d’avant', () => {
		// une ligne nouvelle, fictive, pour qui répond « oui » le 10 janvier
		const fictif: Programme = {
			...PROGRAMME,
			entrees: [
				...PROGRAMME.entrees,
				{
					id: 'essai:ligne',
					titre: 'Essai',
					revision: 1,
					source: 'essai',
					quand: { reponses: { essai: 'oui' } },
					page: { moment: 'journee', ordre: 99, sections: [{ editorial: 'Essai.' }] }
				}
			]
		};
		const rep: ProfilReponses = { date: le('2027-01-10'), reponses: { essai: { v: 'oui', le: le('2027-01-10') } } };
		const avec = (date: string) =>
			lignes(
				journee(fictif, { jour: CALENDRIER.find((x) => x.date === date)!, pratiques: PLAN, corps, reponses: reponsesDu(rep, date) })
			).includes('essai:ligne');
		expect(avec('2027-01-09')).toBe(false);
		expect(avec('2027-01-10')).toBe(true);
		expect(avec('2027-01-11')).toBe(true);
	});
});

describe('fusion des réponses de deux appareils', () => {
	it('réponse par réponse, la plus récente l’emporte ; une réponse effacée plus tard reste effacée', () => {
		const a: ProfilReponses = {
			date: '2027-01-10T10:00:00.000Z',
			vu: true,
			etape: 4,
			reponses: { x: { v: 'oui', le: '2027-01-10T10:00:00.000Z' }, y: { v: 'non', le: '2027-01-02T10:00:00.000Z' } }
		};
		const b: ProfilReponses = {
			date: '2027-01-08T10:00:00.000Z',
			etape: 2,
			reponses: {
				x: { v: 'non', le: '2027-01-08T10:00:00.000Z' },
				y: { v: '', le: '2027-01-03T10:00:00.000Z' },
				z: { v: 'porte', le: '2027-01-08T10:00:00.000Z' }
			}
		};
		const attendu = {
			date: '2027-01-10T10:00:00.000Z',
			vu: true,
			etape: 4,
			reponses: {
				x: { v: 'oui', le: '2027-01-10T10:00:00.000Z' },
				y: { v: '', le: '2027-01-03T10:00:00.000Z' },
				z: { v: 'porte', le: '2027-01-08T10:00:00.000Z' }
			}
		};
		expect(fusionnerReponses(a, b)).toEqual(attendu);
		expect(fusionnerReponses(b, a)).toEqual(attendu);
		expect(fusionnerReponses(a, undefined)).toBe(a);
		expect(fusionnerReponses(undefined, b)).toBe(b);
	});
});

describe(`sans réponse, l’année est identique (${CALENDRIER.length} jours)`, () => {
	it('le programme livré ne consulte que les réponses de ce lot', () => {
		expect(clesDuProgramme()).toEqual([CORDON, MEDAILLE]);
	});
	it('chaque jour est celui du programme privé de toute condition `reponses`', () => {
		const nu = sansConditions(PROGRAMME);
		expect(JSON.stringify(nu)).not.toContain('"reponses"');
		// ce que le lot a ajouté s'en va tout entier ; rien d'autre
		expect(PROGRAMME.entrees.map((e) => e.id).filter((id) => !nu.entrees.some((e) => e.id === id))).toEqual(['prog:purete-saint-joseph']);
		const reference = annee(undefined, nu);
		for (const [i, jr] of SANS.entries()) expect(jr, jr.date).toEqual(reference[i]);
	});
	it('« je ne sais pas », « oui » et une réponse inconnue du programme n’enlèvent ni n’ajoutent rien', () => {
		for (const v of ['inconnu', 'oui']) {
			const a = annee({ [CORDON]: v, [MEDAILLE]: v, 'scapulaire-carmel': v, 'scapulaire-saint-michel': v, 'carmel-office': v });
			for (const [i, jr] of a.entries()) expect(jr, `${v} ${jr.date}`).toEqual(SANS[i]);
		}
		const brun = annee({ 'scapulaire-carmel': 'impose', 'carmel-office': 'chapelet', 'scapulaire-saint-michel': 'non' });
		for (const [i, jr] of brun.entries()) expect(jr, jr.date).toEqual(SANS[i]);
	});
	it('le cordon et la supplique sont là comme avant', () => {
		for (const jr of SANS) {
			const mercredi = jourSemaine(jr) === 3;
			expect(lignes(jr).includes('prog:cordon-gloria'), jr.date).toBe(!mercredi);
			expect(lignes(jr), jr.date).not.toContain('prog:purete-saint-joseph');
			if (mercredi)
				expect(textes(jr, 'prog:devotion-mercredi').slice(0, 3), jr.date).toEqual([
					'hortus:renouvellement-cordon-saint-joseph',
					'beringer:saint-joseph-purete',
					'hortus:cordon-sept-gloria'
				]);
			expect(lignes(jr).includes('prog:supplique-medaille-miraculeuse'), jr.date).toBe(jr.date.endsWith('-27'));
		}
	});
});

describe('tout « non »', () => {
	const TOUT_NON = annee(NON);
	it('plus de cordon, même le mercredi ; la prière pour la pureté reste chaque jour, une seule fois', () => {
		for (const jr of TOUT_NON) {
			const mercredi = jourSemaine(jr) === 3;
			expect(lignes(jr), jr.date).not.toContain('prog:cordon-gloria');
			expect(lignes(jr).includes('prog:purete-saint-joseph'), jr.date).toBe(!mercredi);
			const d = dits(jr);
			for (const t of ['hortus:cordon-sept-gloria', 'hortus:renouvellement-cordon-saint-joseph', 'beringer:cordon-saint-joseph'])
				expect(d, `${jr.date} ${t}`).not.toContain(t);
			expect(
				d.filter((t) => t === 'beringer:saint-joseph-purete'),
				jr.date
			).toHaveLength(1);
			if (mercredi) expect(textes(jr, 'prog:devotion-mercredi')[0], jr.date).toBe('beringer:saint-joseph-purete');
		}
	});
	it('plus de supplique le 27, ni son heure de rappel ; l’invocation des dizaines reste', () => {
		for (const jr of TOUT_NON) {
			expect(lignes(jr), jr.date).not.toContain('prog:supplique-medaille-miraculeuse');
			expect(
				jr.lignes.flatMap((l) => l.heures ?? []),
				jr.date
			).not.toContain('17:30');
			expect(jr.lignes.find((l) => l.id === 'prog:chapelet')!.invites, jr.date).toContain('prog:fin-dizaine-o-marie');
		}
	});
	it('la garde d’unicité ne se déclenche aucun jour, et chaque ligne a sa phrase « Pourquoi ? »', () => {
		for (const jr of TOUT_NON) {
			expect(jr.conflits, jr.date).toEqual([]);
			for (const [t, o] of jr.textes)
				expect(o.length === 1 || o.every((x) => o.every((y) => x === y || repetee(PROGRAMME, t, x, y))), `${jr.date} ${t}`).toBe(true);
			for (const l of jr.lignes) expect(jr.pourquoi[l.id]?.texte, `${jr.date} ${l.id}`).toBeTruthy();
			if (jourSemaine(jr) === 3) expect(jr.pourquoi['prog:devotion-mercredi'].texte, jr.date).not.toMatch(/cordon/);
		}
	});
	it('rien d’autre ne bouge : hors ces lignes, la journée est celle de tous', () => {
		const A_PART = new Set([
			'prog:cordon-gloria',
			'prog:purete-saint-joseph',
			'prog:supplique-medaille-miraculeuse',
			'prog:devotion-mercredi'
		]);
		const reste = (jr: Journee) => ({ lignes: jr.lignes.filter((l) => !A_PART.has(l.id)), lectures: jr.lectures });
		for (const [i, jr] of TOUT_NON.entries()) expect(reste(jr), jr.date).toEqual(reste(SANS[i]));
	});
});

describe('indépendance des réponses', () => {
	it('chaque réponse agit seule : l’effet des deux est la somme des effets de chacune', () => {
		const cordon = annee({ [CORDON]: 'non' });
		const medaille = annee({ [MEDAILLE]: 'non' });
		const deux = annee(NON);
		const ecart = (a: Journee, b: Journee) => {
			const la = new Map(a.lignes.map((l) => [l.id, JSON.stringify(l)]));
			const lb = new Map(b.lignes.map((l) => [l.id, JSON.stringify(l)]));
			return [...new Set([...la.keys(), ...lb.keys()])].filter((id) => la.get(id) !== lb.get(id)).sort();
		};
		for (const [i, jr] of SANS.entries()) {
			const c = ecart(jr, cordon[i]);
			const m = ecart(jr, medaille[i]);
			expect(
				c.filter((id) => m.includes(id)),
				jr.date
			).toEqual([]);
			expect(ecart(jr, deux[i]), jr.date).toEqual([...c, ...m].sort());
		}
	});
});

describe('branchement d’une ligne nouvelle (entrées fictives)', () => {
	// le texte n'est qu'un témoin : un texte du corpus que la journée ne dit pas ces jours-là
	const TEMOIN = 'paroissien:te-deum';
	const invite: EntreeProgramme = {
		id: 'essai:invocation',
		titre: 'Invocation d’essai',
		revision: 1,
		source: 'essai',
		motif: { pourquoi: [{ texte: 'Vous portez ce scapulaire.', source: 'Votre réponse' }] },
		insertions: [
			{
				hote: 'prog:priere-du-soir',
				point: 'fin',
				quand: { reponses: { 'essai-scapulaire': ['impose', 'porte'] } },
				sections: [{ texte: TEMOIN }]
			}
		]
	};
	const fictif: Programme = { ...PROGRAMME, entrees: [...PROGRAMME.entrees, invite] };
	const soir = (reponses?: Record<string, string>, reglages: Contexte['reglages'] = []) =>
		journee(fictif, { jour: CALENDRIER.find((x) => x.date === '2027-01-12')!, pratiques: PLAN, corps, reponses, reglages }).lignes.find(
			(l) => l.id === 'prog:priere-du-soir'
		);
	it('absente sans réponse, sur « non » et sur « je ne sais pas » ; présente dans la page hôte sur « oui »', () => {
		for (const r of [undefined, { 'essai-scapulaire': 'non' }, { 'essai-scapulaire': 'inconnu' }]) {
			expect(soir(r)!.invites).not.toContain('essai:invocation');
			expect(soir(r)!.sections.map((s) => s.texte)).not.toContain(TEMOIN);
		}
		for (const v of ['impose', 'porte']) {
			const l = soir({ 'essai-scapulaire': v })!;
			expect(l.invites).toContain('essai:invocation');
			expect(l.sections.find((s) => s.texte === TEMOIN)?.origine).toBe('essai:invocation');
		}
	});
	it('la surcouche reste par-dessus : la ligne s’éteint dans « Régler le programme »', () => {
		const eteinte = soir({ 'essai-scapulaire': 'porte' }, [{ id: 'essai:invocation', actif: false, modifieLe: '' }])!;
		expect(eteinte.invites).not.toContain('essai:invocation');
	});
	it('même date, mêmes réponses : même journée', () => {
		expect(soir({ 'essai-scapulaire': 'porte' })).toEqual(soir({ 'essai-scapulaire': 'porte' }));
	});
});

describe('rang choisi par l’utilisateur (surcouche)', () => {
	it('sans réglage de rang, rien ne change ; avec, la ligne prend ce rang', () => {
		const e = PROGRAMME.entrees.find((x) => x.id === 'prog:petite-couronne')!;
		expect(e.rang).toBeUndefined();
		expect(appliquerReglages([e], [{ id: e.id, duree: 12, modifieLe: '' }])[0].rang).toBeUndefined();
		expect(appliquerReglages([e], [{ id: e.id, rang: 'praecipua', modifieLe: '' }])[0].rang).toBe('praecipua');
		const jour = CALENDRIER.find((x) => x.date === '2027-01-12')!;
		const rang = (reglages: Contexte['reglages']) =>
			journee(PROGRAMME, { jour, pratiques: PLAN, corps, reglages }).lignes.find((l) => l.id === e.id)!.rang;
		expect(rang([])).toBeUndefined();
		expect(rang([{ id: e.id, rang: 'praecipua', modifieLe: '' }])).toBe('praecipua');
	});
});
