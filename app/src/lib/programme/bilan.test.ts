import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enJours, type Indulgences } from '../indulgences.ts';
import { JACULATOIRES } from '../liste.ts';
import {
	contenuDe,
	ficheValable,
	indulgencesDuJour,
	jaculatoireAOuvrir,
	jaculatoiresPermises,
	minutesDeLaLigne,
	minutesDUneRecitation,
	texteDeLaJournee
} from './bilan.ts';
import { journee } from './journee.ts';
import { CALENDRIER, corps, PLAN, PROGRAMME, TEXTES } from './donnees-de-test.ts';

const IND = JSON.parse(readFileSync(new URL('../../../../data/prieres/indulgences.json', import.meta.url), 'utf-8')) as Indulgences;
const jr = journee(PROGRAMME, { jour: CALENDRIER.find((j) => j.date === '2026-12-01')!, pratiques: PLAN, corps });
const ligne = (id: string) => jr.lignes.find((l) => l.id === id)!;

describe('durées d’après les pages composées', () => {
	it('la durée réglée prime ; elle compte chaque récitation', () => {
		expect(minutesDeLaLigne(ligne('prog:chapelet'), corps)).toBe(24);
	});
	it('Angélus : trois récitations', () => {
		const l = ligne('prog:angelus');
		const total = minutesDeLaLigne(l, corps);
		expect(total).toBeGreaterThan(3 * minutesDUneRecitation({ ...l, sections: l.sections.filter((s) => !s.heure) }, corps) - 0.01);
		expect(total).toBeLessThan(3 * minutesDUneRecitation(l, corps) + 0.01);
	});
	it('la journée de semaine dure entre une heure et deux heures et demie (petite couronne chaque jour, décision du 26 déc. ; chapelet de saint Michel chaque jour, décision du 28 déc.)', () => {
		const total = jr.lignes.reduce((a, l) => a + minutesDeLaLigne(l, corps), 0);
		expect(total).toBeGreaterThan(60);
		expect(total).toBeLessThan(150);
	});
});

describe('indulgences', () => {
	it('seulement les fiches de l’Enchiridion de 1952, avec traduction approuvée hors du français', () => {
		expect(ficheValable({ ref: 'Beringer 1925, n° 1', frequence: 'chaque fois', partielles: [] })).toBe(false);
		expect(ficheValable({ ref: 'Ench. 1952, n° 1', frequence: 'chaque fois', partielles: [], langue: 'latin' })).toBe(false);
		expect(
			ficheValable({ ref: 'Ench. 1952, n° 1', frequence: 'chaque fois', partielles: [], langue: 'latin', traduction: 'Thésaurisons' })
		).toBe(true);
	});
	it('rien de gagné sans coche ; une jaculatoire dite compte', () => {
		const rien = indulgencesDuJour(jr, () => 0, new Map(), IND);
		expect(enJours(rien.gagnees)).toBe(0);
		expect(enJours(rien.possibles)).toBeGreaterThan(0);
		const jac = jaculatoiresPermises(JACULATOIRES, IND, (id) => TEXTES.has(id))[0];
		const une = indulgencesDuJour(jr, () => 0, new Map([[jac, 1]]), IND);
		expect(enJours(une.gagnees)).toBeGreaterThan(0);
	});
	it('n° 25 : le Laudate Dominum compte à chacun des trois Angélus, 500 jours chaque fois', () => {
		const sans = { ...IND, fiches: { ...IND.fiches } };
		delete sans.fiches['gueranger:laudate-dominum'];
		const gagne = (k: number, ind: Indulgences) =>
			enJours(indulgencesDuJour(jr, (l) => (l.id === 'prog:angelus' ? k : 0), new Map(), ind).gagnees);
		for (const k of [1, 2, 3]) expect(gagne(k, IND) - gagne(k, sans)).toBe(500 * k);
	});
	it('n° 358 : les trois Ave de saint Alphonse comptent matin et soir, 300 jours chaque fois (décision du 2 déc.)', () => {
		const sans = { ...IND, fiches: { ...IND.fiches } };
		delete sans.fiches['beringer:trois-ave-immaculee-conception'];
		const coche = (ids: string[]) => (l: { id: string }) => (ids.includes(l.id) ? 1 : 0);
		const gagne = (ids: string[], ind: Indulgences) => enJours(indulgencesDuJour(jr, coche(ids), new Map(), ind).gagnees);
		expect(gagne(['prog:priere-du-matin'], IND) - gagne(['prog:priere-du-matin'], sans)).toBe(300);
		expect(gagne(['prog:priere-du-soir'], IND) - gagne(['prog:priere-du-soir'], sans)).toBe(300);
		const deux = ['prog:priere-du-matin', 'prog:priere-du-soir'];
		expect(gagne(deux, IND) - gagne(deux, sans)).toBe(600);
	});
	it('n° 691 : le Confiteor latin compte 300 jours le soir, rien le matin (décision du 24 déc.)', () => {
		const sans = { ...IND, fiches: { ...IND.fiches } };
		delete sans.fiches['paroissien:confiteor'];
		const gagne = (id: string, ind: Indulgences) => enJours(indulgencesDuJour(jr, (l) => (l.id === id ? 1 : 0), new Map(), ind).gagnees);
		expect(gagne('prog:priere-du-soir', IND) - gagne('prog:priere-du-soir', sans)).toBe(300);
		expect(gagne('prog:priere-du-matin', IND) - gagne('prog:priere-du-matin', sans)).toBe(0);
	});
	it('n° 43 et 36 : le Credo latin (5 ans) et les trois actes (3 ans chacun) comptent le matin, une fois', () => {
		const sans = { ...IND, fiches: { ...IND.fiches } };
		delete sans.fiches['paroissien:priere-du-matin'];
		const tout = (l: { heures?: string[] }) => l.heures?.length ?? 1;
		const total = (ind: Indulgences) => indulgencesDuJour(jr, tout, new Map(), ind).gagnees;
		expect(total(IND).ans - total(sans).ans).toBe(14);
		expect(total(IND).jours).toBe(total(sans).jours);
		// le soir, le Credo est en français, sans traduction approuvée : rien
		expect(ficheValable(IND.fiches['paroissien:priere-du-soir'])).toBe(false);
	});
	it('toute l’année : une fiche latine ou italienne n’est écartée que si sa formule n’est pas dans le texte livré', () => {
		// sans accents ni ponctuation ; « cœlum » et « cælum », « Jesum » et « Iesum » : même mot, autre graphie
		const lettres = (t: string) => {
			const nu = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
			return nu
				.toLowerCase()
				.replace(/æ|œ|ae|oe/g, 'e')
				.replace(/j/g, 'i')
				.replace(/[^a-z]+/g, ' ');
		};
		const dit = new Map<string, string>();
		for (const j of CALENDRIER) {
			for (const l of journee(PROGRAMME, { jour: j, pratiques: PLAN, corps }).lignes)
				for (const s of l.sections)
					if (s.genre === 'texte' && s.texte && IND.fiches[s.texte]) {
						const t = lettres(contenuDe(s, corps));
						if (!dit.get(s.texte)?.includes(t)) dit.set(s.texte, `${dit.get(s.texte) ?? ''} ${t}`);
					}
		}
		// premiers mots des concessions (Ench. 1952) dont la fiche est écartée : le texte livré est en français seulement
		const ECARTEES: Record<string, string> = {
			'paroissien:priere-du-soir': 'Credo in Deum',
			'beringer:litanies-saint-joseph': 'Kyrie, eleison',
			'beringer:litanies-sacre-coeur': 'Kyrie, eleison',
			'paroissien:litanies-des-saints': 'Kyrie, eleison',
			'jardin:veni-creator-spiritus': 'Veni, Creator Spiritus',
			'jardin:te-joseph-celebrent': 'Te, Ioseph, celebrent',
			'paroissien:te-deum': 'Te Deum laudamus'
		};
		expect([...dit.keys()].filter((id) => !ficheValable(IND.fiches[id])).sort()).toEqual(Object.keys(ECARTEES).sort());
		for (const [id, debut] of Object.entries(ECARTEES)) expect(dit.get(id), id).not.toContain(lettres(debut).trim());
		// et les formules comptées sont celles de la concession, mot pour mot (vues sur l'image)
		expect(dit.get('paroissien:priere-du-matin')).toContain(
			lettres(
				'Credo in Deum, Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum: qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus et sepultus; descendit ad inferos; tertia die resurrexit a mortuis; ascendit ad caelos; sedet ad dexteram Dei Patris omnipotentis; inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, Sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen'
			)
		);
		// n° 36 : la formule d'un catéchisme approuvé (Catéchisme théologique complet, Lille, 1888, p. 11)
		for (const acte of [
			'Mon Dieu, je crois fermement tout ce que croit et enseigne votre sainte Église catholique, parce que c’est vous qui le lui avez révélé, et que vous ne pouvez ni vous tromper ni nous tromper',
			'J’espère, ô mon Dieu, que vous me donnerez la vie éternelle et les grâces pour y arriver, par Notre-Seigneur Jésus-Christ, parce que vous l’avez promis, et que vous êtes infiniment bon, et fidèle à tenir vos promesses',
			'Oui, mon Dieu, je vous aime de tout mon cœur, de toute mon âme, de tout mon esprit, de toutes mes forces ; je vous promets d’aimer mon prochain comme moi-même pour l’amour de vous'
		])
			expect(dit.get('paroissien:priere-du-matin')).toContain(lettres(acte));
		expect(dit.get('jardin:a-saint-gabriel-archange')).toContain(
			lettres(
				'Deus, qui inter ceteros Angelos, ad annuntiandum incarnationis tuae mysterium, Gabrielem Archangelum elegisti ; concede propitius, ut, qui festum eius celebramus in terris, ipsius patrocinium sentiamus in caelis: qui vivis et regnas'
			)
		);
	});
	it('n° 449 : saint Gabriel compte le 24 mars (« festum »), non hors de sa fête (« commemorationem »)', () => {
		expect(ficheValable(IND.fiches['jardin:a-saint-gabriel-archange'])).toBe(true);
		expect(IND.fiches['hortus:saint-gabriel-hors-de-sa-fete']).toBeUndefined();
		expect(IND.sans_compte['hortus:saint-gabriel-hors-de-sa-fete']).toMatch(/incertaine, non comptée/);
	});
	it('n° 250 : la neuvaine du premier vendredi compte, une seule fois le jour où tombe aussi celle de S. Alphonse', () => {
		const jour = (date: string) => journee(PROGRAMME, { jour: CALENDRIER.find((j) => j.date === date)!, pratiques: PLAN, corps });
		const sans = { ...IND, fiches: { ...IND.fiches } };
		delete sans.fiches['breviaire-sc:neuvaine'];
		const possibles = (date: string, ind: Indulgences) => enJours(indulgencesDuJour(jour(date), () => 0, new Map(), ind).possibles);
		// lecture stricte (décision du 26 nov.) : seule la neuvaine du premier vendredi de décembre compte
		const comptes = CALENDRIER.map((j) => j.date).filter((d) => possibles(d, IND) !== possibles(d, sans));
		expect(comptes).toEqual([
			'2026-11-29',
			'2026-11-30',
			'2026-12-01',
			'2026-12-02',
			'2026-12-03',
			'2027-11-24',
			'2027-11-25',
			'2027-11-26',
			'2027-11-27'
		]);
		// les autres neuvaines du mois restent au programme, sans indulgence
		expect(jour('2027-02-01').textes.has('breviaire-sc:neuvaine')).toBe(true);
		// 28 mai 2027 : la neuvaine avant la fête est comptée sur celle de S. Alphonse, une seule fois
		const j = jour('2027-05-28');
		expect(j.textes.has('breviaire-sc:neuvaine') && j.textes.has('liguori:neuvaine-sacre-coeur')).toBe(true);
		const sansLiguori = { ...IND, fiches: { ...IND.fiches } };
		delete sansLiguori.fiches['liguori:neuvaine-sacre-coeur'];
		expect(possibles('2027-05-28', IND) - possibles('2027-05-28', sansLiguori)).toBe(7 * 365);
		// le même jour en décembre, deux textes à n° 250 ne comptent qu'une fois
		const deux = { ...IND, fiches: { ...IND.fiches, 'liguori:neuvaine-sacre-coeur': IND.fiches['breviaire-sc:neuvaine'] } };
		expect(possibles('2026-12-01', deux)).toBe(possibles('2026-12-01', IND));
	});
	it('l’invocation du soir (Ench. 1952, n° 227) : 500 jours, une fois', () => {
		const soir = ligne('prog:priere-du-soir');
		const sans = { ...soir, sections: soir.sections.filter((s) => s.texte !== 'thesaurisons:jac-85') };
		const gagnees = (l: typeof soir) => enJours(indulgencesDuJour({ ...jr, lignes: [l], proposees: [] }, () => 1, new Map(), IND).gagnees);
		expect(gagnees(soir) - gagnees(sans)).toBe(500);
	});
	it('tout coché : gagné = possible', () => {
		const tout = indulgencesDuJour(jr, (l) => l.heures?.length ?? 1, new Map(), IND);
		expect(tout.gagnees).toEqual(tout.possibles);
	});
});

describe('jaculatoire d’ouverture', () => {
	const permises = jaculatoiresPermises(JACULATOIRES, IND, (id) => TEXTES.has(id));
	const texte = texteDeLaJournee([...jr.lignes, ...jr.lectures], corps);
	it('écarte celles qui sont déjà dans les pages du jour', () => {
		// une page qui dit « Mon Jésus, miséricorde » : l'invocation n'ouvre pas ce jour-là
		const dite = `${texte}mon jesus misericorde `;
		for (let k = 0; k < 50; k++) expect(jaculatoireAOuvrir(permises, corps, dite, undefined, () => k / 50)).not.toBe('thesaurisons:jac-33');
	});
	it('jamais deux fois de suite la même', () => {
		const a = jaculatoireAOuvrir(permises, corps, texte, undefined, () => 0)!;
		expect(jaculatoireAOuvrir(permises, corps, texte, a, () => 0)).not.toBe(a);
	});
});
