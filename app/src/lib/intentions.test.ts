/** Une seule liste d'intentions (intentions.ts), sans rien perdre de ce qui fut écrit ailleurs. Vraie base, en mémoire. */
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let base: typeof import('./db.ts');
let m: typeof import('./intentions.ts');

beforeEach(async () => {
	Dexie.dependencies.indexedDB = new IDBFactory();
	Dexie.dependencies.IDBKeyRange = IDBKeyRange;
	vi.resetModules();
	base = await import('./db.ts');
	m = await import('./intentions.ts');
});
const note = (id: string, corps: string) => base.creer('notes', { id, origine: 'personnel', date: id.slice(-10), corps } as never);
const MATIN = 'intentions:2027-01-02';
const JOUR = 'note:2027-01-03';

describe('mes intentions', () => {
	it('les trois sources se lisent ensemble ; prendre et retirer laisse les notes intactes', async () => {
		await base.db.meta.put({ cle: m.INTENTIONS, valeur: ['De la carte'] });
		await note(MATIN, 'Du matin\n\n  Une autre \nDe la carte');
		await note(JOUR, 'De la note');
		await note('note:temperament', 'Ce n’est pas une note de jour');
		const avant = await base.db.notes.toArray();
		const reste = async () => m.anciennes(await base.db.notes.toArray(), await m.lireIntentions(), await m.lireEcartees());
		expect(await reste()).toEqual([
			{ id: JOUR, date: '2027-01-03', lieu: 'note', lignes: ['De la note'] },
			{ id: MATIN, date: '2027-01-02', lieu: 'matin', lignes: ['Du matin', 'Une autre'] }
		]);
		for (const a of await reste()) await m.ajouterIntentions(a.lignes.join('\n'));
		expect(await m.lireIntentions()).toEqual(['De la carte', 'De la note', 'Du matin', 'Une autre']);
		expect(await reste()).toEqual([]);
		await m.retirerIntention('Du matin');
		// retirée de la liste, elle n'est pas proposée à nouveau
		expect(await reste()).toEqual([]);
		expect(await base.db.notes.toArray()).toEqual(avant);
	});
	it('lire ne change rien : aucune reprise sans un toucher', async () => {
		await note(MATIN, 'Du matin');
		m.anciennes(await base.db.notes.toArray(), await m.lireIntentions(), await m.lireEcartees());
		expect(await base.db.meta.get(m.INTENTIONS)).toBeUndefined();
	});
	it('une intention déjà dans la liste n’y entre pas deux fois ; une note à la corbeille ne se propose pas', async () => {
		await m.ajouterIntentions('Pour les malades');
		await Promise.all([m.ajouterIntentions(' Pour les malades '), m.ajouterIntentions('Pour les défunts')]);
		expect(await m.lireIntentions()).toEqual(['Pour les malades', 'Pour les défunts']);
		await note(JOUR, 'Ôtée');
		await base.mettreALaCorbeille('notes', JOUR);
		expect(m.anciennes(await base.db.notes.toArray(), [], [])).toEqual([]);
	});
	it('une ligne écartée ne se propose plus, sa note ne change pas, et elle se remet', async () => {
		await note(MATIN, 'Du matin\nUne autre');
		const avant = await base.db.notes.toArray();
		const lignes = async () => m.anciennes(avant, await m.lireIntentions(), await m.lireEcartees()).flatMap((a) => a.lignes);
		await m.ecarterLigne('Du matin');
		expect(await lignes()).toEqual(['Une autre']);
		expect(await base.db.notes.toArray()).toEqual(avant);
		expect(JSON.stringify(await base.exporter())).toContain(m.ECARTEES);
		await m.remettreLigne('Du matin');
		expect(await lignes()).toEqual(['Du matin', 'Une autre']);
	});
	it('une intention qu’aucune note ne porte ne laisse pas de trace une fois retirée', async () => {
		await m.ajouterIntentions('Pour les malades');
		await m.retirerIntention('Pour les malades');
		expect(await m.lireEcartees()).toEqual([]);
	});
	it('sans compte : une liste tenue depuis plus d’une semaine compte comme un usage, une liste vide non', async () => {
		const { sansCompteDepuisUneSemaine } = await import('./sans-compte.ts');
		const dans = (jours: number) => new Date(Date.now() + jours * 86_400_000);
		await m.ajouterIntentions('Pour les malades');
		expect(await sansCompteDepuisUneSemaine(dans(6))).toBe(false);
		expect(await sansCompteDepuisUneSemaine(dans(8))).toBe(true);
		await m.retirerIntention('Pour les malades');
		expect(await sansCompteDepuisUneSemaine(dans(8))).toBe(false);
	});
	it('la liste et les notes passent par la sauvegarde', async () => {
		await m.ajouterIntentions('Pour les malades');
		await note(MATIN, 'Du matin');
		const fichier = JSON.stringify(await base.exporter());
		expect(fichier).toContain('Pour les malades');
		expect(fichier).toContain('Du matin');
	});
});
