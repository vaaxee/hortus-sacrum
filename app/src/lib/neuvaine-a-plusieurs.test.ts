import { describe, expect, it } from 'vitest';
import { identifiant, lienDe, lireLien, neuvaineAEnvoyer, pratiqueDe } from './neuvaine-a-plusieurs.ts';
import { etat } from './pratiques.ts';
import type { Pratique, Texte } from './types.ts';

const P = {
	id: 'x',
	titre: 'Neuvaine pour Jeanne',
	notes: 'sa guérison',
	type: 'neuvaine',
	regle: { genre: 'consecutifs', nombre: 9, jourSemaine: null, debut: '2027-03-10' },
	textes: ['a:b', 'perso'],
	active: true
} as unknown as Pratique;
const T = [
	{ id: 'a:b', origine: 'sourcee', titre: 'Prière' },
	{ id: 'perso', origine: 'personnel', titre: 'Mes mots' }
] as unknown as Texte[];
const envoi = (p: Pratique, jour = '2027-03-01') => neuvaineAEnvoyer(p, etat(p, jour, new Set()), T);

describe('neuvaine à plusieurs', () => {
	it('le lien porte la prière livrée et le premier jour, rien de la personne, et tout après le « # »', () => {
		const n = envoi(P)!;
		const lien = lienDe(n, 'https://exemple.fr');
		expect(lien).toBe('https://exemple.fr/neuvaine#j=2027-03-10&p=a%3Ab');
		expect(lireLien(lien)).toEqual(n);
		expect(lireLien('  ' + lien + '\n')).toEqual(n);
		expect(lireLien(new URL(lien).hash)).toEqual(n);
	});
	it('rien à envoyer : ni prière livrée, ni neuf jours, ni neuvaine finie', () => {
		expect(neuvaineAEnvoyer(P, etat(P, '2027-03-01', new Set()), [T[1]])).toBeNull();
		expect(envoi({ ...P, regle: { ...P.regle, nombre: 8 } } as Pratique)).toBeNull();
		expect(envoi({ ...P, regle: { ...P.regle, jourSemaine: 2 } } as Pratique)).toBeNull();
		expect(envoi({ ...P, type: 'trentain' })).toBeNull();
		expect(envoi(P, '2027-03-19')).toBeNull();
	});
	it('un lien abîmé ne donne rien', () => {
		for (const l of ['', 'https://exemple.fr/neuvaine', '#j=2027-02-30&p=a', '#j=2027-13-01&p=a', '#j=2027-03-10', '#p=a', 'bonjour'])
			expect(lireLien(l), l).toBeNull();
	});
	it('suivie avant, neuf jours ; rejointe en chemin, les jours qui restent, sans manque ; finie, rien', () => {
		const n = envoi(P)!;
		expect(pratiqueDe(n, T, '2027-03-01')!.regle).toMatchObject({ debut: '2027-03-10', nombre: 9 });
		const tard = pratiqueDe(n, T, '2027-03-13')!;
		expect(tard.regle).toMatchObject({ debut: '2027-03-13', nombre: 6 });
		expect(etat(tard as Pratique, '2027-03-13', new Set()).manquees).toEqual([]);
		expect(tard.id).toBe(identifiant(n));
		expect(pratiqueDe(n, T, '2027-03-18')!.regle).toMatchObject({ nombre: 1 });
		expect(pratiqueDe(n, T, '2027-03-19')).toBeNull();
	});
	it('un lien mêlant une vraie prière, une inconnue et une personnelle : seule la vraie est gardée, sans trace des autres', () => {
		const n = lireLien('#j=2027-03-10&p=mots%20secrets&p=perso&p=a%3Ab')!;
		const p = pratiqueDe(n, T, '2027-03-01')!;
		expect(p.textes).toEqual(['a:b']);
		expect(p.titre).toBe('Neuvaine : Prière');
		expect(JSON.stringify(p)).not.toMatch(/secrets|perso"|Mes mots/);
		expect(pratiqueDe(lireLien('#j=2027-03-10&p=mots%20secrets&p=perso&p=a%3Ab')!, T, '2027-03-12')!.id).toBe(p.id);
		expect(identifiant(envoi(P)!)).not.toBe(p.id);
		expect(pratiqueDe(n, [T[1]], '2027-03-01')).toBeNull();
	});
});
