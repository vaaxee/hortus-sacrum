/** Plus jamais de panne : vérification à l'ouverture, réabonnement, avis, compte du soir. Navigateur et serveur simulés. */
import type { EtatRappels } from './rappels.ts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const meta = vi.hoisted(() => new Map<string, { cle: string; valeur: unknown }>());
const journal = vi.hoisted(() => ({ coches: [] as { elementId: string }[] }));
vi.mock('./sync.ts', () => ({ supabase: () => ({}) }));
vi.mock('./db.ts', () => {
	const table = (lire: () => unknown[]) => ({
		toArray: async () => lire(),
		where: () => ({ equals: () => ({ toArray: async () => lire(), count: async () => lire().length }) })
	});
	return {
		estModifie: () => false,
		db: {
			meta: {
				get: async (c: string) => meta.get(c),
				put: async (x: { cle: string; valeur: unknown }) => void meta.set(x.cle, structuredClone(x)),
				delete: async (c: string) => void meta.delete(c)
			},
			transaction: async (_m: string, _t: unknown, f: () => Promise<unknown>) => f(),
			programme: table(() => []),
			pratiques: table(() => []),
			fetes: table(() => []),
			examens: table(() => []),
			faits: table(() => []),
			coches: table(() => journal.coches),
			textes: table(() => [{ id: 't', titre: 'T', corps: 'Mon Dieu.', origine: 'livret' }])
		}
	};
});
vi.mock('./calendrier.ts', async (importer) => ({ ...(await importer<object>()), jourDu: async () => undefined }));
const ligne = (id: string) => ({
	id,
	titre: id,
	revision: 1,
	rang: 'pia',
	source: 'test',
	page: { moment: 'journee', ordre: 1, sections: [{ texte: 't' }] }
});
vi.mock('./programme/charger.ts', () => ({
	chargerProgramme: async () => ({
		version: 1,
		entrees: [ligne('a'), ligne('b'), ligne('c')],
		plan: {},
		formules: [],
		a_fournir: []
	})
}));

const R = await import('./rappels.ts');
const { reabonner } = await import('./rappels-sw.ts');

const abonnement = (endpoint: string) => ({
	endpoint,
	toJSON: () => ({ endpoint, keys: { p256dh: 'p', auth: 'a' } }),
	unsubscribe: vi.fn(async () => ((actuel = null), true))
});
let actuel: ReturnType<typeof abonnement> | null = null;
let n = 0;
const souscrire = vi.fn(async () => (actuel = abonnement(`https://push.test/${++n}`)));
const reg = { pushManager: { getSubscription: async () => actuel, subscribe: souscrire } };
const demandes: { action: string; [k: string]: unknown }[] = [];
let repondre: (d: { action: string }) => object = () => ({ ok: true });
const notification = { permission: 'granted', requestPermission: vi.fn(async () => 'granted') };
const doc = new EventTarget() as EventTarget & { visibilityState: string };
const etat = () => meta.get('rappels-etat')?.valeur as EtatRappels;

beforeEach(() => {
	vi.useFakeTimers({ now: new Date('2027-01-11T08:00:00'), toFake: ['Date'] });
	meta.clear();
	journal.coches = [];
	demandes.length = 0;
	actuel = null;
	souscrire.mockClear();
	notification.permission = 'granted';
	notification.requestPermission.mockClear();
	repondre = (d) => (d.action === 'soir' ? { ok: true, modifies: 1 } : { ok: true, rappels: 3, abonne: true });
	doc.visibilityState = 'visible';
	vi.stubGlobal('window', { PushManager: 1, Notification: 1 });
	vi.stubGlobal('Notification', notification);
	vi.stubGlobal('document', doc);
	vi.stubGlobal('navigator', { onLine: true, userAgent: 'iPhone', serviceWorker: { ready: Promise.resolve(reg) } });
	vi.stubGlobal('fetch', async (_u: string, o: { body: string; keepalive?: boolean }) => {
		const d = JSON.parse(o.body);
		demandes.push({ ...d, keepalive: o.keepalive });
		return { ok: true, status: 200, json: async () => repondre(d) };
	});
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
	meta.set('rappels', { cle: 'rappels', valeur: { actif: true } });
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});
const actions = () => demandes.map((d) => d.action);

describe('à l’ouverture', () => {
	it('abonnement perdu, permission accordée : réabonné et préparé sans rien demander', async () => {
		await R.verifierRappels();
		expect(actions()).toEqual(['abonner', 'planifier']);
		expect(notification.requestPermission).not.toHaveBeenCalled();
		expect(etat().jusquau).toBe('2027-02-09');
		expect(etat().panne).toBeUndefined();
	});
	it('rien à faire au retour qui suit ; une heure plus tard, les rappels sont refaits', async () => {
		await R.verifierRappels();
		demandes.length = 0;
		await R.verifierRappels();
		expect(actions()).toEqual([]);
		vi.setSystemTime(new Date('2027-01-11T09:30:00'));
		await R.verifierRappels();
		expect(actions()).toEqual(['planifier']);
	});
	it('« Activer » pendant la vérification de l’ouverture : préparés une seule fois', async () => {
		await Promise.all([R.planifier(), R.verifierRappels()]);
		expect(actions().filter((x) => x === 'planifier')).toHaveLength(1);
	});
	it('abonnement changé : le nouveau est confié, l’ancien effacé', async () => {
		await R.verifierRappels();
		const ancien = actuel!.endpoint;
		actuel = abonnement('https://push.test/neuf');
		demandes.length = 0;
		await R.verifierRappels();
		expect(demandes[0]).toMatchObject({ action: 'abonner', ancien, abonnement: { endpoint: 'https://push.test/neuf' } });
	});
	it('abonnement mort côté serveur : un neuf est pris', async () => {
		repondre = (d) => (d.action === 'planifier' ? { ok: true, rappels: 3, abonne: false } : { ok: true });
		await R.verifierRappels();
		expect(actions()).toEqual(['abonner', 'planifier', 'abonner']);
		expect(souscrire).toHaveBeenCalledTimes(2);
	});
	it('ancienne fonction (réponse sans « abonne ») : rien de plus', async () => {
		repondre = () => ({ ok: true, rappels: 3 });
		await R.verifierRappels();
		expect(actions()).toEqual(['abonner', 'planifier']);
	});
	it('permission retirée : rien n’est envoyé, un avis donne le geste ; rendue, tout repart et l’avis s’efface', async () => {
		notification.permission = 'denied';
		await R.verifierRappels();
		expect(actions()).toEqual([]);
		const avis = R.avisDe(etat(), 'denied', new Date(), 'iPhone')!;
		expect(avis.texte).toContain('Réglages, puis Notifications, puis Hortus Sacrum');
		expect(avis.action).toBeUndefined();
		await R.ecarterAvis('permission');
		notification.permission = 'granted';
		await R.verifierRappels();
		expect(etat().panne).toBeUndefined();
		expect(etat().ecarte).toBeUndefined();
	});
	it('réseau en panne : un avis au bout de deux jours seulement, compté depuis le premier échec', async () => {
		repondre = () => ({ erreur: 'panne' });
		await R.verifierRappels();
		expect(R.avisDe(etat(), 'granted')).toBeNull();
		vi.setSystemTime(new Date('2027-01-13T09:00:00'));
		await R.verifierRappels();
		expect(R.avisDe(etat(), 'granted')).toMatchObject({ action: 'reessayer', texte: expect.stringContaining('lundi 11 janvier') });
	});
	it('rappels éteints : rien', async () => {
		meta.set('rappels', { cle: 'rappels', valeur: { actif: false } });
		await R.verifierRappels();
		expect(actions()).toEqual([]);
	});
});

describe('proposition', () => {
	it('une seule fois, jamais à qui a déjà réglé ses rappels', async () => {
		expect(await R.aProposer()).toBe(false);
		meta.delete('rappels');
		expect(await R.aProposer()).toBe(true);
		await R.noterProposition();
		expect(await R.aProposer()).toBe(false);
	});
});

describe('le soir', () => {
	const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
	const soirs = () => demandes.filter((d) => d.action === 'soir');
	it('le nombre seul part, une fois pour plusieurs coches', async () => {
		await R.verifierRappels();
		expect(etat().soir!.corps).toBe('Il reste 3 dévotions.');
		let change = () => {};
		const arreter = R.suivreLeSoir((f) => ((change = f), () => {}), 60);
		journal.coches = [{ elementId: 'a' }];
		change();
		journal.coches = [{ elementId: 'a' }, { elementId: 'b' }];
		change();
		await vi.waitFor(() => expect(soirs()).toHaveLength(1));
		expect(Object.keys(soirs()[0]).sort()).toEqual(['action', 'appareil', 'corps', 'keepalive', 'quand', 'titre']);
		expect(soirs()[0]).toMatchObject({ corps: 'Il reste une dévotion.', quand: new Date('2027-01-11T21:00:00').toISOString() });
		// l'app se cache : ce qui attend part tout de suite
		await vi.waitFor(() => expect(etat().soir!.corps).toBe('Il reste une dévotion.'));
		journal.coches = [{ elementId: 'a' }, { elementId: 'b' }, { elementId: 'c' }];
		doc.visibilityState = 'hidden';
		doc.dispatchEvent(new Event('visibilitychange'));
		await vi.waitFor(() => expect(soirs()).toHaveLength(2));
		expect(soirs()[1]).toMatchObject({ corps: 'Toutes les dévotions du jour sont faites.', keepalive: true });
		arreter();
		change();
		await pause(20);
	});
	it('ancienne fonction : tout est replanifié à la place', async () => {
		await R.verifierRappels();
		repondre = (d) => (d.action === 'soir' ? { erreur: 'action' } : { ok: true, rappels: 3 });
		demandes.length = 0;
		let change = () => {};
		const arreter = R.suivreLeSoir((f) => ((change = f), () => {}), 60);
		journal.coches = [{ elementId: 'a' }];
		change();
		await vi.waitFor(() => expect(actions()).toEqual(['soir', 'planifier']));
		const envoyes = demandes[1].rappels as { genre?: string; corps: string }[];
		expect(envoyes.filter((x) => x.genre === 'soir').map((x) => x.corps)[0]).toBe('Il reste 2 dévotions.');
		expect(new Set(envoyes.filter((x) => x.genre === 'soir').map((x) => x.corps)).size).toBe(2);
		arreter();
	});
});

describe('service worker : abonnement changé app fermée', () => {
	const lire = (actif: boolean) => async () => ({
		appareil: 'x'.repeat(32),
		rappels: { actif },
		'rappels-etat': { endpoint: 'https://push.test/vieux' }
	});
	it('réabonne et l’enregistre', async () => {
		expect(await reabonner(reg as never, {}, lire(true))).toBe(true);
		expect(demandes[0]).toMatchObject({ action: 'abonner', ancien: 'https://push.test/vieux' });
	});
	it('rappels éteints : ne fait rien', async () => {
		expect(await reabonner(reg as never, {}, lire(false))).toBe(false);
		expect(demandes).toEqual([]);
	});
});
