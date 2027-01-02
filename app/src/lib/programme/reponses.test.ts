/**
 * « Vos réponses » (docs/conception/PREMIERE_OUVERTURE.md) : la clé `reponses` de `Quand`, sur toute l'année 2026-2027.
 * Sans réponse, la journée est celle de tous ; une réponse n'agit que par ajout ou retrait, sans dépendre des autres ;
 * elle ne vaut qu'à partir de son jour. Les lignes nouvelles sont essayées avec des entrées fictives, ici seulement.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHOIX } from '../choix.ts';
import { enJours, type Indulgences } from '../indulgences.ts';
import { fusionnerReponses, reponsesDu, type ProfilReponses } from '../reponses.ts';
import { contenuDe, indulgencesDuJour } from './bilan.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME, TEXTES } from './donnees-de-test.ts';
import type { Rang } from '../types.ts';
import { lignesAuRang } from './compte.ts';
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
const BRUN = 'scapulaire-carmel';
const MICHEL = 'scapulaire-saint-michel';
const NEUVAINE = 'neuvaine-bapteme';
const REGINA = 'ench1952:regina-decor-carmeli';
const COURTE = 'laportelatine:courte-priere-saint-michel';
const FLOS = 'carmes1953:flos-carmeli';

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
		// « choix:… » : les prières qu'on ajoute soi-même (choix.test.ts)
		expect(clesDuProgramme().filter((c) => !c.startsWith('choix:'))).toEqual([
			'apostolat-de-la-priere',
			'chapelet-selon-le-temps',
			CORDON,
			'garde-d-honneur',
			MEDAILLE,
			NEUVAINE,
			'recollection',
			'recollection-exercice',
			BRUN,
			MICHEL,
			'tiers-ordre-saint-francois'
		]);
	});
	it('chaque jour est celui du programme privé de toute condition `reponses`', () => {
		const nu = sansConditions(PROGRAMME);
		const AJOUTEES = CHOIX.filter((c) => c.ajoutee && c.id !== 'chemin-de-croix').flatMap((c) => c.entrees);
		expect(JSON.stringify(nu)).not.toContain('"reponses"');
		// ce que le lot a ajouté s'en va tout entier ; rien d'autre
		expect(PROGRAMME.entrees.map((e) => e.id).filter((id) => !nu.entrees.some((e) => e.id === id))).toEqual([
			'prog:purete-saint-joseph',
			'prog:chemin-de-croix',
			'prog:douze-pater',
			'prog:heure-de-garde',
			'prog:recollection-veille',
			'prog:recollection'
		]);
		// les invocations du lot 3 et le Flos Carmeli n'entrent que par une insertion conditionnée : sans elle, l'entrée n'apporte rien
		for (const id of [
			'prog:reine-du-carmel',
			'prog:flos-carmeli',
			'prog:saint-michel-du-soir',
			'prog:meditations-du-chapelet',
			'prog:offrande-apostolat',
			...AJOUTEES
		]) {
			expect(PROGRAMME.entrees.find((e) => e.id === id)!.quand, id).toBeUndefined();
			expect(nu.entrees.find((e) => e.id === id)!.insertions, id).toEqual([]);
		}
		const reference = annee(undefined, nu);
		for (const [i, jr] of SANS.entries()) expect(jr, jr.date).toEqual(reference[i]);
	});
	it('« je ne sais pas », un « oui » à ce qui est déjà là et un « non » à ce qui s’ajouterait n’enlèvent ni n’ajoutent rien', () => {
		const inconnu = annee({
			[CORDON]: 'inconnu',
			[MEDAILLE]: 'inconnu',
			[BRUN]: 'inconnu',
			[MICHEL]: 'inconnu',
			'carmel-office': 'inconnu'
		});
		for (const [i, jr] of inconnu.entries()) expect(jr, jr.date).toEqual(SANS[i]);
		// le cordon et la médaille sont déjà dans la journée de tous ; l'office changé ou non n'y touche pas
		const deja = annee({
			[CORDON]: 'oui',
			[MEDAILLE]: 'oui',
			[NEUVAINE]: 'oui',
			[BRUN]: 'non',
			[MICHEL]: 'non',
			'carmel-office': 'chapelet'
		});
		for (const [i, jr] of deja.entries()) expect(jr, jr.date).toEqual(SANS[i]);
	});
	it('sans réponse, ni l’invocation du Carmel ni la courte prière à saint Michel ne sont dites', () => {
		for (const jr of SANS) {
			expect(dits(jr), jr.date).not.toContain(REGINA);
			expect(dits(jr), jr.date).not.toContain(COURTE);
			expect(dits(jr), jr.date).not.toContain(FLOS);
			expect(jr.pourquoi['prog:flos-carmeli'], jr.date).toBeUndefined();
			expect(jr.pourquoi['prog:reine-du-carmel'], jr.date).toBeUndefined();
			expect(jr.pourquoi['prog:saint-michel-du-soir'], jr.date).toBeUndefined();
		}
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
	it('chaque réponse agit seule : l’effet de toutes est la somme des effets de chacune', () => {
		const SEULES: Record<string, string>[] = [
			{ [CORDON]: 'non' },
			{ [MEDAILLE]: 'non' },
			{ [BRUN]: 'porte' },
			{ [MICHEL]: 'oui' },
			{ [NEUVAINE]: 'non' }
		];
		const seules = SEULES.map((r) => annee(r));
		const toutes = annee(Object.assign({}, ...SEULES));
		const ecart = (a: Journee, b: Journee) => {
			const la = new Map(a.lignes.map((l) => [l.id, JSON.stringify(l)]));
			const lb = new Map(b.lignes.map((l) => [l.id, JSON.stringify(l)]));
			return [...new Set([...la.keys(), ...lb.keys()])].filter((id) => la.get(id) !== lb.get(id)).sort();
		};
		for (const [i, jr] of SANS.entries()) {
			const ecarts = seules.map((a) => ecart(jr, a[i]));
			const somme = ecarts.flat();
			// aucune ligne n'est touchée par deux réponses
			expect(new Set(somme).size, jr.date).toBe(somme.length);
			expect(ecart(jr, toutes[i]), jr.date).toEqual(somme.sort());
		}
		// l'année est calculée six fois : au-delà des 5 s habituelles quand la machine est chargée
	}, 20_000);
});

describe('scapulaire brun : l’invocation à la Reine du Carmel (lot 3)', () => {
	const LIGNE = 'prog:reine-du-carmel';
	const chapelet = (jr: Journee) => jr.lignes.find((l) => l.id === 'prog:chapelet')!;
	it('le texte est celui de l’Enchiridion (n° 405), puis le français de Beringer, mot pour mot', () => {
		expect(corps(REGINA)).toBe('Regina decor Carmeli, ora pro nobis.\n\nReine, parure du Carmel, priez pour nous.');
		expect(TEXTES.get(REGINA)!.source.ouvrage).toMatch(/n° 405/);
	});
	it.each(['impose', 'porte'])('« %s » : une fois, à la fin du chapelet, juste avant les litanies du jour, chaque jour de l’année', (v) => {
		const a = annee({ [BRUN]: v });
		for (const [i, jr] of a.entries()) {
			const s = chapelet(jr).sections;
			const k = s.findIndex((x) => x.texte === REGINA);
			expect(k, jr.date).toBeGreaterThan(0);
			expect(s.filter((x) => x.texte === REGINA).length, jr.date).toBe(1);
			expect(s[k].origine, jr.date).toBe(LIGNE);
			expect(contenuDe(s[k], corps), jr.date).toBe(corps(REGINA));
			// son titre de partie la précède ; après elle, les litanies du jour ; avant, « Dieu seul »
			expect(s[k - 1], jr.date).toMatchObject({ genre: 'partie', contenu: 'À Notre-Dame du Mont-Carmel', origine: LIGNE });
			expect(s[k + 1], jr.date).toMatchObject({ genre: 'partie', contenu: 'Litanies du jour' });
			expect(s[k - 2], jr.date).toMatchObject({ genre: 'texte', texte: 'montfort:methode-rosaire' });
			expect(
				s.findLastIndex((x) => x.genre === 'partie' && x.contenu === 'Dieu seul'),
				jr.date
			).toBeLessThan(k);
			expect(chapelet(jr).invites, jr.date).toContain(LIGNE);
			expect(lignes(jr), jr.date).not.toContain(LIGNE);
			expect(jr.textes.get(REGINA), jr.date).toEqual([LIGNE]);
			expect(jr.pourquoi[LIGNE]?.texte, jr.date).toMatch(/scapulaire brun/);
			expect(jr.conflits, jr.date).toEqual([]);
			// rien d'autre ne bouge (le 16 juillet, la prière du matin reçoit le Flos Carmeli : essayé plus bas)
			const hotes = new Set(jr.date.endsWith('-07-16') ? ['prog:chapelet', 'prog:priere-du-matin'] : ['prog:chapelet']);
			const reste = (x: Journee) => ({ lignes: x.lignes.filter((l) => !hotes.has(l.id)), lectures: x.lectures });
			expect(reste(jr), jr.date).toEqual(reste(SANS[i]));
			expect(
				s.filter((x) => x.origine !== LIGNE),
				jr.date
			).toEqual(chapelet(SANS[i]).sections);
		}
	});
	it('chapelet éteint dans « Régler le programme » : l’invocation devient une ligne à part', () => {
		const jour = CALENDRIER.find((x) => x.date === '2027-01-12')!;
		const jr = journee(PROGRAMME, {
			jour,
			pratiques: PLAN,
			corps,
			reponses: { [BRUN]: 'impose' },
			reglages: [{ id: 'prog:chapelet', actif: false, modifieLe: '' }]
		});
		expect(lignes(jr)).not.toContain('prog:chapelet');
		expect(textes(jr, LIGNE)).toContain(REGINA);
	});
	it('300 jours comptés (Ench. 1952, n° 405), une fois, quand le chapelet est coché', () => {
		const IND = JSON.parse(readFileSync(new URL('../../../../data/prieres/indulgences.json', import.meta.url), 'utf-8')) as Indulgences;
		expect(IND.fiches[REGINA]).toMatchObject({ langue: 'latin', formule_originale: true, partielles: [{ jours: 300 }] });
		const jour = CALENDRIER.find((x) => x.date === '2027-01-12')!;
		const gagne = (reponses?: Record<string, string>) =>
			enJours(
				indulgencesDuJour(
					journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses }),
					(l) => (l.id === 'prog:chapelet' ? 1 : 0),
					new Map(),
					IND
				).gagnees
			);
		expect(gagne({ [BRUN]: 'porte' }) - gagne()).toBe(300);
	});
});

describe('scapulaire brun : le Flos Carmeli du 16 juillet', () => {
	const LIGNE = 'prog:flos-carmeli';
	const matin = (jr: Journee) => jr.lignes.find((l) => l.id === 'prog:priere-du-matin')!;
	it('le latin est celui du missel des Carmes de 1953, puis le français de La Porte Latine, mot pour mot ; aucune indulgence', () => {
		expect(corps(FLOS)).toBe(
			'Flos Carméli\nVitis florígera,\nSplendor cæli,\nVirgo puérpera\nSinguláris.\n\n' +
				'Mater mitis,\nSed viri néscia,\nCarmelítis\nDa privilégia,\nStella maris. Allelúja.\n\n' +
				'Fleur du Carmel, Vigne fleurie, Splendeur du Ciel, Vierge féconde, Unique, Douce Mère, mais qui ne connut pas d’homme, aux Carmes accorde tes faveurs, Etoile de la mer.'
		);
		const t = TEXTES.get(FLOS)!;
		expect(t.source.url).toBe('https://archive.org/details/carmelite-daily-missal-1953_202610');
		expect(t.source.page).toMatch(/^1157/);
		// les deux langues viennent de deux sources, et la source le dit
		expect(t.source.edition).toMatch(/d’une autre source : La Porte Latine/);
		expect(t.source.edition).toContain(
			'https://laportelatine.org/spiritualite/apparitions/apparition-de-notre-dame-du-mont-carmel-a-saint-simon-stock-en-angleterre-le-16-juillet-1251'
		);
		expect(t.indulgence).toBe('');
		const IND = JSON.parse(readFileSync(new URL('../../../../data/prieres/indulgences.json', import.meta.url), 'utf-8')) as Indulgences;
		expect(IND.fiches[FLOS]).toBeUndefined();
		expect(IND.sans_compte[FLOS]).toMatch(/Aucune indulgence/);
	});
	it.each(['impose', 'porte'])('« %s » : le 16 juillet seulement, à la fin de la prière du matin, une fois', (v) => {
		const a = annee({ [BRUN]: v });
		const jours = a.filter((jr) => dits(jr).includes(FLOS)).map((jr) => jr.date);
		expect(jours).toEqual(['2027-07-16']);
		for (const [i, jr] of a.entries()) {
			if (jr.date !== '2027-07-16') {
				expect(jr.pourquoi[LIGNE], jr.date).toBeUndefined();
				expect(matin(jr), jr.date).toEqual(matin(SANS[i]));
				continue;
			}
			const s = matin(jr).sections;
			const k = s.findIndex((x) => x.texte === FLOS);
			expect(k).toBeGreaterThan(0);
			expect(s.filter((x) => x.texte === FLOS).length).toBe(1);
			expect(s[k].origine).toBe(LIGNE);
			expect(contenuDe(s[k], corps)).toBe(corps(FLOS));
			expect(s[k - 1]).toMatchObject({ contenu: '## À Notre-Dame du Mont-Carmel', origine: LIGNE });
			expect(matin(jr).invites).toContain(LIGNE);
			expect(lignes(jr)).not.toContain(LIGNE);
			expect(jr.textes.get(FLOS)).toEqual([LIGNE]);
			expect(jr.pourquoi[LIGNE]?.texte).toMatch(/scapulaire brun/);
			expect(jr.pourquoi[LIGNE]?.texte).toMatch(/conseillée, non obligatoire/);
			expect(jr.conflits).toEqual([]);
			// l'invocation du chapelet reste dite ce jour-là, une fois ; rien d'autre ne bouge dans la prière du matin
			expect(dits(jr).filter((t) => t === REGINA)).toHaveLength(1);
			expect(s.filter((x) => x.origine !== LIGNE)).toEqual(matin(SANS[i]).sections);
			const reste = (x: Journee) => ({
				lignes: x.lignes.filter((l) => l.id !== 'prog:chapelet' && l.id !== 'prog:priere-du-matin'),
				lectures: x.lectures
			});
			expect(reste(jr)).toEqual(reste(SANS[i]));
		}
	});
	it.each(['non', 'inconnu'])('« %s » : rien, même le 16 juillet', (v) => {
		for (const [i, jr] of annee({ [BRUN]: v }).entries()) expect(jr, jr.date).toEqual(SANS[i]);
	});
	it('prière du matin éteinte dans « Régler le programme » : le Flos Carmeli devient une ligne à part ; éteint lui-même, il s’en va', () => {
		const jour = CALENDRIER.find((x) => x.date === '2027-07-16')!;
		const jr = (reglages: Contexte['reglages']) =>
			journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses: { [BRUN]: 'impose' }, reglages });
		const sansMatin = jr([{ id: 'prog:priere-du-matin', actif: false, modifieLe: '' }]);
		expect(lignes(sansMatin)).not.toContain('prog:priere-du-matin');
		expect(textes(sansMatin, LIGNE)).toContain(FLOS);
		expect(dits(jr([{ id: LIGNE, actif: false, modifieLe: '' }]))).not.toContain(FLOS);
	});
	it('aucune indulgence comptée', () => {
		const IND = JSON.parse(readFileSync(new URL('../../../../data/prieres/indulgences.json', import.meta.url), 'utf-8')) as Indulgences;
		const jour = CALENDRIER.find((x) => x.date === '2027-07-16')!;
		const gagne = (reponses?: Record<string, string>) =>
			enJours(
				indulgencesDuJour(
					journee(PROGRAMME, { jour, pratiques: PLAN, corps, reponses }),
					(l) => (l.id === 'prog:priere-du-matin' ? 1 : 0),
					new Map(),
					IND
				).gagnees
			);
		expect(gagne({ [BRUN]: 'porte' })).toBe(gagne());
	});
});

describe('scapulaire de saint Michel : la courte prière du soir (lot 3)', () => {
	const LIGNE = 'prog:saint-michel-du-soir';
	const soir = (jr: Journee) => jr.lignes.find((l) => l.id === 'prog:priere-du-soir')!;
	it('le texte est celui de la page de La Porte Latine, mot pour mot ; aucune indulgence', () => {
		expect(corps(COURTE)).toBe(
			'Saint Michel archange, de votre lumière, éclairez-nous, Saint Michel archange, de vos ailes, protégez-nous, Saint Michel archange, de votre épée, défendez-nous.'
		);
		const t = TEXTES.get(COURTE)!;
		expect(t.source.url).toBe('https://laportelatine.org/spiritualite/prieres-et-devotions/priere-a-saint-michel');
		expect(t.indulgence).toBe('');
		const IND = JSON.parse(readFileSync(new URL('../../../../data/prieres/indulgences.json', import.meta.url), 'utf-8')) as Indulgences;
		expect(IND.fiches[COURTE]).toBeUndefined();
		expect(IND.sans_compte[COURTE]).toMatch(/Aucune indulgence/);
	});
	it('« oui » : chaque soir, mardi compris, à la fin de la prière du soir ; le Sub tuum reste le dernier', () => {
		const a = annee({ [MICHEL]: 'oui' });
		let joursAvecChapelet = 0;
		for (const [i, jr] of a.entries()) {
			const s = soir(jr).sections;
			const k = s.findIndex((x) => x.texte === COURTE);
			expect(k, jr.date).toBeGreaterThan(0);
			expect(s.filter((x) => x.texte === COURTE).length, jr.date).toBe(1);
			expect(s[k].origine, jr.date).toBe(LIGNE);
			expect(contenuDe(s[k], corps), jr.date).toBe(corps(COURTE));
			expect(s[k + 1]?.texte, jr.date).toBe('beringer:sub-tuum');
			expect(s.at(-1)!.texte, jr.date).toBe('beringer:sub-tuum');
			expect(soir(jr).invites, jr.date).toContain(LIGNE);
			expect(jr.textes.get(COURTE), jr.date).toEqual([LIGNE]);
			expect(jr.pourquoi[LIGNE]?.texte, jr.date).toMatch(/scapulaire de saint Michel/);
			expect(jr.conflits, jr.date).toEqual([]);
			// le chapelet de saint Michel de chaque jour reste, comme pour tous : c'est un autre texte
			if (dits(jr).includes('jardin:chapelet-de-saint-michel-archange')) joursAvecChapelet++;
			expect(dits(jr).includes('jardin:chapelet-de-saint-michel-archange'), jr.date).toBe(
				dits(SANS[i]).includes('jardin:chapelet-de-saint-michel-archange')
			);
			const reste = (x: Journee) => ({ lignes: x.lignes.filter((l) => l.id !== 'prog:priere-du-soir'), lectures: x.lectures });
			expect(reste(jr), jr.date).toEqual(reste(SANS[i]));
			expect(
				s.filter((x) => x.origine !== LIGNE),
				jr.date
			).toEqual(soir(SANS[i]).sections);
		}
		expect(joursAvecChapelet).toBe(a.length);
	});
	it('« non » : rien', () => {
		for (const [i, jr] of annee({ [MICHEL]: 'non' }).entries()) expect(jr, jr.date).toEqual(SANS[i]);
	});
});

describe('neuvaine avant l’anniversaire du baptême (lot 4) : proposée, à cocher', () => {
	const ID = 'prog:neuvaine-quatorze-auxiliaires';
	// baptême au 8 décembre : la neuvaine va du 29 novembre au 7 décembre
	const jours = (a: Journee[]) => a.filter((jr) => lignes(jr).includes(ID)).map((jr) => jr.date);
	it('sans réponse ou sur « oui » : les neuf jours, comme avant', () => {
		expect(jours(SANS)).toEqual([
			'2026-11-29',
			'2026-11-30',
			'2026-12-01',
			'2026-12-02',
			'2026-12-03',
			'2026-12-04',
			'2026-12-05',
			'2026-12-06',
			'2026-12-07'
		]);
		expect(jours(annee({ [NEUVAINE]: 'oui' }))).toEqual(jours(SANS));
	});
	it('« non » : la neuvaine n’est plus proposée ; rien d’autre ne bouge, et l’anniversaire reste', () => {
		const non = annee({ [NEUVAINE]: 'non' });
		expect(jours(non)).toEqual([]);
		for (const [i, jr] of non.entries()) {
			expect(jr.conflits, jr.date).toEqual([]);
			expect(lignes(jr), jr.date).toEqual(lignes(SANS[i]).filter((id) => id !== ID));
			expect(jr.lectures, jr.date).toEqual(SANS[i].lectures);
		}
	});
	it('sans date de baptême, la réponse ne change rien', () => {
		const sansDate = (reponses?: Record<string, string>) =>
			CALENDRIER.map((jour) => journee(PROGRAMME, { jour, pratiques: PLAN, corps, ...(reponses && { reponses }) }));
		expect(sansDate({ [NEUVAINE]: 'non' })).toEqual(sansDate());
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
		expect(e.rang).toBe('supererogatoria');
		expect(appliquerReglages([e], [{ id: e.id, duree: 12, modifieLe: '' }])[0].rang).toBe('supererogatoria');
		expect(appliquerReglages([e], [{ id: e.id, rang: 'praecipua', modifieLe: '' }])[0].rang).toBe('praecipua');
		const jour = CALENDRIER.find((x) => x.date === '2027-01-12')!;
		const rang = (reglages: Contexte['reglages']) =>
			journee(PROGRAMME, { jour, pratiques: PLAN, corps, reglages }).lignes.find((l) => l.id === e.id)!.rang;
		expect(rang([])).toBe('supererogatoria');
		expect(rang([{ id: e.id, rang: 'praecipua', modifieLe: '' }])).toBe('praecipua');
	});
	it('la ligne quitte ou rejoint la liste selon le niveau choisi sur Aujourd’hui', () => {
		const jour = CALENDRIER.find((x) => x.date === '2027-01-12')!;
		const vue = (seuil: Rang, reglages: Contexte['reglages'] = []) =>
			lignesAuRang(journee(PROGRAMME, { jour, pratiques: PLAN, corps, reglages }), PLAN, seuil).map((l) => l.id);
		const COURONNE = 'prog:petite-couronne';
		const CHAPELET = 'prog:chapelet';
		// livrée : la couronne est optionnelle (elle ne paraît qu'avec « Omnia »), le chapelet principal
		expect(vue('supererogatoria')).toContain(COURONNE);
		expect(vue('pia')).not.toContain(COURONNE);
		expect(vue('praecipua')).toContain(CHAPELET);
		// rendue ordinaire : elle rejoint le niveau intermédiaire, non l'essentiel
		const ordinaire = [{ id: COURONNE, rang: 'pia' as const, modifieLe: '' }];
		expect(vue('pia', ordinaire)).toContain(COURONNE);
		expect(vue('praecipua', ordinaire)).not.toContain(COURONNE);
		// une prière principale se rétrograde aussi : c'est le choix de l'utilisateur
		const retrogradee = [{ id: CHAPELET, rang: 'pia' as const, modifieLe: '' }];
		expect(vue('praecipua', retrogradee)).not.toContain(CHAPELET);
		expect(vue('pia', retrogradee)).toContain(CHAPELET);
		// sans réglage de rang (retour au défaut), la journée est celle de tous
		expect(vue('praecipua', [{ id: COURONNE, duree: 12, modifieLe: '' }])).toEqual(vue('praecipua'));
	});
	it('niveau intermédiaire : chaque jour, tout sauf les trois longues prières optionnelles, que « Omnia » garde', () => {
		const LONGUES = ['prog:petite-couronne', 'prog:couronne-angelique', 'prog:brigitte'];
		for (const jour of CALENDRIER) {
			const jr = journee(PROGRAMME, { jour, pratiques: PLAN, corps });
			const vue = (seuil: Rang) => lignesAuRang(jr, PLAN, seuil).map((l) => l.id);
			expect(vue('supererogatoria'), jour.date).toEqual(jr.lignes.map((l) => l.id));
			expect(vue('supererogatoria'), jour.date).toEqual(expect.arrayContaining(LONGUES));
			expect(vue('pia'), jour.date).toEqual(vue('supererogatoria').filter((id) => !LONGUES.includes(id)));
			expect(vue('pia').length, jour.date).toBeGreaterThan(vue('praecipua').length);
		}
	});
	it('un ajout personnel prend aussi le rang choisi, sans que son entrée soit réécrite', () => {
		const entree: EntreeProgramme = {
			id: 'perso:essai',
			titre: 'Essai',
			revision: 1,
			source: 'ajout personnel',
			page: { moment: 'journee', ordre: 100, sections: [] }
		};
		expect(appliquerReglages([], [{ id: entree.id, entree, modifieLe: '' }])[0].rang).toBeUndefined();
		expect(appliquerReglages([], [{ id: entree.id, entree, rang: 'supererogatoria', modifieLe: '' }])[0].rang).toBe('supererogatoria');
		expect(entree.rang).toBeUndefined();
	});
	it('une correction livrée (revision) n’écrase pas le rang choisi', () => {
		const e = PROGRAMME.entrees.find((x) => x.id === 'prog:petite-couronne')!;
		const corrigee = { ...e, revision: e.revision + 1, rang: 'supererogatoria' as const };
		expect(appliquerReglages([corrigee], [{ id: e.id, rang: 'praecipua', modifieLe: '' }])[0]).toMatchObject({
			revision: e.revision + 1,
			rang: 'praecipua'
		});
	});
});
