import { describe, expect, it } from 'vitest';
import { couronnes, dateFr, quetesEnCours } from './couronnes.ts';
import { dessin, motifDe } from './design/couronnes-dessin.ts';
import type { Coche, ElementListe, Fait, Pratique } from './types.ts';

const samedis = {
	id: 's',
	titre: 'Premiers samedis du mois',
	type: 'jours_comptes',
	promesses: '',
	active: true,
	regle: { genre: 'mensuel', rang: 1, jourSemaine: 6, nombre: 5, debut: '2027-01-01' }
} as unknown as Pratique;
const fait = (date: string, pratiqueId = 's') => ({ pratiqueId, date, horodatage: '' }) as Fait;
const PREMIERS = ['2027-01-02', '2027-02-06', '2027-03-06', '2027-04-03', '2027-05-01'];

describe('couronnes', () => {
	it('une série achevée sans manquer de jour donne une couronne, avec la grâce attachée', () => {
		const c = couronnes({ pratiques: [samedis], faits: PREMIERS.map((d) => fait(d)), liste: [], coches: [], aujourdhui: '2027-06-01' });
		expect(c).toHaveLength(1);
		expect(c[0].titre).toBe('Enfant du Cœur Immaculé');
		expect(c[0].date).toBe('2027-05-01');
		expect(c[0].quete).toBe('Premiers samedis du mois, 5 sur 5');
		expect(c[0].promesse).toMatch(/Pontevedra, 10 décembre 1925/); // cinq samedis : la promesse de Fatima
	});
	it('un jour manqué : pas de couronne', () => {
		const c = couronnes({
			pratiques: [samedis],
			faits: PREMIERS.filter((d) => d !== '2027-03-06').map((d) => fait(d)),
			liste: [],
			coches: [],
			aujourdhui: '2027-06-01'
		});
		expect(c).toHaveLength(0);
	});
	it('la promesse inscrite dans la pratique passe avant', () => {
		const c = couronnes({
			pratiques: [{ ...samedis, promesses: 'Ma promesse.' }],
			faits: PREMIERS.map((d) => fait(d)),
			liste: [],
			coches: [],
			aujourdhui: '2027-06-01'
		});
		expect(c[0].promesse).toBe('Ma promesse.');
	});
	it('mois entier et constance', () => {
		const mois = { id: 'm', titre: 'Dévotion du mois', jours: Array(7).fill(true) } as ElementListe;
		const jours: Coche[] = [];
		for (let k = 0; k < 45; k++) {
			const d = new Date(2027, 4, 1 + k, 12);
			jours.push({
				elementId: 'm',
				date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
				rang: 0,
				horodatage: ''
			});
		}
		const c = couronnes({ pratiques: [], faits: [], liste: [mois], coches: jours, aujourdhui: '2027-07-01' });
		expect(c.map((x) => x.titre).sort()).toEqual(['Fleur du mois de Marie', 'Quarantaine au désert']);
	});
	it('un Évangile lu en entier', () => {
		const coches = Array.from({ length: 16 }, (_, i) => ({
			elementId: `lecture:Mc ${i + 1}`,
			date: '2027-01-0' + ((i % 9) + 1),
			rang: 0,
			horodatage: ''
		}));
		const c = couronnes({ pratiques: [], faits: [], liste: [], coches, aujourdhui: '2027-02-01' });
		expect(c.map((x) => x.titre)).toEqual(['Disciple de saint Marc']);
	});
});

describe('quêtes en cours', () => {
	const neuvaine = {
		id: 'n',
		titre: 'Neuvaine de Noël',
		type: 'neuvaine',
		promesses: '',
		active: true,
		regle: { genre: 'consecutifs', debut: '2026-12-16', nombre: 9, jourSemaine: null }
	} as unknown as Pratique;
	const jours = (de: number, a: number) => Array.from({ length: a - de + 1 }, (_, i) => fait(`2026-12-${de + i}`, 'n'));
	const coche = (elementId: string, date: string) => ({ elementId, date, rang: 0, horodatage: '' }) as Coche;
	/** Les quêtes elles-mêmes ; les médailles de chaque dévotion ont leur essai (medailles.test.ts). */
	const quetes = (h: Parameters<typeof quetesEnCours>[0]) => quetesEnCours(h).filter((q) => !q.id.startsWith('medaille:'));
	const vide = { pratiques: [], faits: [], liste: [], coches: [], aujourdhui: '2026-12-20' };

	it('une série sans faute, que le jour même soit déjà fait ou non', () => {
		for (const [fin, n] of [
			[19, 4],
			[20, 5]
		])
			expect(quetesEnCours({ ...vide, pratiques: [neuvaine], faits: jours(16, fin) })).toEqual([
				{ id: 'n', genre: 'serie', titre: 'Veilleur de Bethléem', quete: 'Neuvaine de Noël', fait: n, total: 9 }
			]);
	});
	it('rien pour une série jamais commencée, manquée d’un jour, commencée en retard ou achevée', () => {
		for (const [faits, aujourdhui] of [
			[[], '2026-12-20'],
			[jours(16, 18), '2026-12-20'],
			[jours(17, 20), '2026-12-20'],
			[jours(16, 24), '2026-12-24']
		] as [Fait[], string][])
			expect(quetes({ ...vide, pratiques: [neuvaine], faits, aujourdhui })).toEqual([]);
	});
	it('le mois commencé, une seule fois même s’il est suivi par deux lignes ; un jour manqué l’efface', () => {
		const ligne = (id: string) => ({ id, titre: 'Dévotion du mois', jours: Array(7).fill(true) }) as ElementListe;
		const c = Array.from({ length: 19 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`).flatMap((d) => [
			coche('a', d),
			coche('b', d)
		]);
		const p = { ...vide, liste: [ligne('a'), ligne('b')] };
		expect(quetes({ ...p, coches: c })).toMatchObject([{ genre: 'mois', titre: 'Servant de l’Immaculée', fait: 19, total: 31 }]);
		expect(quetes({ ...p, coches: c.filter((x) => x.date !== '2026-12-07') })).toEqual([]);
	});
	it('un Évangile entamé, compté en chapitres distincts ; la plus avancée d’abord', () => {
		const coches = [1, 2, 2, 3].map((n, i) => coche(`lecture:Mc ${n}`, `2026-12-0${i + 1}`));
		const q = quetesEnCours({ ...vide, pratiques: [neuvaine], faits: jours(16, 20), coches });
		expect(q.map((x) => [x.genre, x.fait, x.total])).toEqual([
			['serie', 5, 9],
			['lecture', 3, 16]
		]);
	});
});

describe('dessin et dates', () => {
	it('quarante jours et l’année entière n’ont pas le même dessin', () => {
		const [d, t] = ['Compagnon du désert', 'Colonne du temple'].map((titre) => ({ titre, genre: 'constance' as const }));
		expect([motifDe(d), motifDe(t)]).toEqual(['laurier', 'colonne']);
		expect(dessin(d)).not.toBe(dessin(t));
		expect(dessin(d) + dessin(t)).not.toContain('undefined');
	});
	it('le premier du mois s’écrit 1er', () => {
		expect(dateFr('2026-12-01')).toBe('1er décembre 2026');
		expect(dateFr('2026-12-11')).toBe('11 décembre 2026');
	});
});
