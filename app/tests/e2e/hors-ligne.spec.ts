// Sans réseau (téléphone sans carte SIM, hors wifi) : une fois l'app ouverte une première fois, elle s'ouvre et
// se lit entièrement depuis l'appareil. Ne vérifie aucun texte religieux : seulement que l'app tient debout.
import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { iso } from '../../src/lib/calendrier.ts';
import { livresAVenir } from '../../src/lib/messe.ts';

const nombreDeQuestions = readdirSync(new URL('../../build/data/somme/', import.meta.url)).filter((f) => f !== 'index.json').length;
/** Les questions de la Somme gardées avec les données, et celles installées avec l'app. */
const questionsDeLaSomme = (page: Page) =>
	page.evaluate(async () => {
		const compte = { gardees: 0, dansLApp: 0 };
		for (const nom of await caches.keys())
			for (const r of await (await caches.open(nom)).keys())
				if (/\/data\/somme\/I/.test(r.url)) compte[nom === 'hortus-donnees' ? 'gardees' : 'dansLApp']++;
		return compte;
	});

const nombreDeLivres = readdirSync(new URL('../../build/data/ecriture/', import.meta.url)).length;
/** Les livres de la Bible installés avec l'app, et ceux gardés avec les données. */
const livresDeLaBible = (page: Page) =>
	page.evaluate(async () => {
		const ou: { app: string[]; donnees: string[] } = { app: [], donnees: [] };
		for (const nom of await caches.keys())
			for (const r of await (await caches.open(nom)).keys()) {
				const livre = /\/data\/ecriture\/(\w+)\.json$/.exec(r.url)?.[1];
				if (livre) ou[nom === 'hortus-donnees' ? 'donnees' : 'app'].push(livre);
			}
		ou.app.sort();
		return ou;
	});

/** Attend que le service worker contrôle la page et ait gardé la page unique de l'app. */
async function attendreLeCache(page: Page) {
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
		if (!navigator.serviceWorker.controller)
			await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
	});
	await expect
		.poll(
			() =>
				page.evaluate(async () => {
					for (const nom of await caches.keys()) if (await (await caches.open(nom)).match('/')) return true;
					return false;
				}),
			{ timeout: 60_000 }
		)
		.toBe(true);
}

test('sans réseau, l’app s’ouvre et chaque onglet se lit', async ({ page, context }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	await expect(page.getByRole('link', { name: 'Prières' }).first()).toBeVisible();
	await attendreLeCache(page);
	// recueils, jours du Bréviaire et illustrations téléchargés d'avance (34 + 365 + 231 fichiers en 2026-2027)
	await expect
		.poll(() => page.evaluate(async () => (await (await caches.open('hortus-donnees')).keys()).length), { timeout: 90_000 })
		.toBeGreaterThan(619);
	await expect.poll(() => livresDeLaBible(page).then((b) => b.donnees.length), { timeout: 30_000 }).toBe(nombreDeLivres - 6);
	await expect.poll(() => questionsDeLaSomme(page).then((q) => q.gardees), { timeout: 30_000 }).toBe(nombreDeQuestions);

	await context.setOffline(true);
	// une illustration en grand, jamais vue : la petite, gardée d'avance, prend sa place
	const secours = await page.evaluate(async () => {
		const gardees = (await (await caches.open('hortus-donnees')).keys()).map((r) => new URL(r.url).pathname);
		const nom = gardees
			.filter((f) => f.startsWith('/illustrations/'))
			.map((f) => f.split('/').pop()!)
			.find((f) => !gardees.includes(`/oeuvres/${f}`));
		const lire = async (d: string) => (await (await fetch(`/${d}/${nom}`)).blob()).size;
		return [await lire('oeuvres'), await lire('illustrations')];
	});
	expect(secours[0]).toBe(secours[1]);
	for (const chemin of ['/', '/prieres', '/devotions', '/calendrier', '/lecture']) {
		await page.goto(chemin);
		await expect(page.getByRole('link', { name: 'Prières' }).first()).toBeVisible();
		await expect(page.locator('body')).not.toContainText('n’ont pas pu être chargées');
		expect(new URL(page.url()).pathname).toBe(chemin);
	}
	// l'Écriture : un livre pris d'avance après l'installation, jamais ouvert
	const bible = await livresDeLaBible(page);
	expect(bible.app).toEqual(['jn', 'lc', 'mc', 'mt', 'ps', 'source']);
	expect(bible.donnees.length).toBe(nombreDeLivres - 6);
	await page.goto('/ecriture?ref=' + encodeURIComponent('Gn 1'));
	await expect(page.locator('.verset').first()).toBeVisible();
	// la Somme, prise d'avance après l'installation : toutes ses questions, et un article jamais ouvert
	expect(await questionsDeLaSomme(page)).toEqual({ gardees: nombreDeQuestions, dansLApp: 0 });
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 2 a. 3'));
	await expect(page.locator('.texte .titre-article')).toBeVisible();
	await context.setOffline(false);
});

test('la Somme ouverte sans réseau avant d’être prise : l’app le dit, et l’article vient avec le réseau', async ({ page, context }) => {
	test.setTimeout(120_000);
	await context.route('**/data/somme/I*', (r) => r.abort());
	await page.goto('/');
	await attendreLeCache(page);
	await page.waitForLoadState('networkidle');
	await context.setOffline(true);
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 2 a. 3'));
	await expect(page.locator('.pas-encore')).toContainText('Cet article de la Somme n’est pas encore sur cet appareil');
	await context.unroute('**/data/somme/I*');
	await context.setOffline(false);
	await expect(page.locator('.texte .titre-article')).toBeVisible({ timeout: 20_000 });
	await expect(page.locator('.pas-encore')).toHaveCount(0);
});

test('les livres des messes qui viennent sont pris avant tout le reste', async ({ page, context }) => {
	test.setTimeout(120_000);
	const demandes: string[] = [];
	context.on('request', (r) => {
		const f = new URL(r.url()).pathname;
		if (r.serviceWorker() && /^\/(data\/(ecriture|recueils|somme|office\/breviaire)|illustrations)\//.test(f)) demandes.push(f);
	});
	await page.goto('/');
	await attendreLeCache(page);
	const attendus = (
		await livresAVenir(iso(new Date()), (async (u: string) => new Response(readFileSync(`build${u}`))) as typeof fetch)
	).filter((f) => !/\/(mt|mc|lc|jn|ps)\.json$/.test(f));
	expect(attendus.length).toBeGreaterThan(2);
	const prisDAvance = () => demandes.filter((f) => f !== '/data/somme/index.json' && !/ecriture\/(mt|mc|lc|jn|ps|source)\.json$/.test(f));
	await expect.poll(() => prisDAvance().length, { timeout: 60_000 }).toBeGreaterThan(attendus.length + 5);
	expect(prisDAvance().slice(0, attendus.length)).toEqual(attendus);
});

test('les autres livres de la Bible, avant d’être pris : l’app le dit ; les Évangiles et les psaumes se lisent déjà', async ({
	page,
	context
}) => {
	test.setTimeout(120_000);
	const AUTRES = /\/data\/ecriture\/(?!(mt|mc|lc|jn|ps|source)\.)/;
	await context.route(AUTRES, (r) => r.abort());
	await page.goto('/');
	await attendreLeCache(page);
	await page.waitForLoadState('networkidle');
	await context.setOffline(true);
	for (const ref of ['Mt 5', 'Mc 1', 'Lc 1', 'Jn 1', 'Ps 51 | 50']) {
		await page.goto('/ecriture?ref=' + encodeURIComponent(ref));
		await expect(page.locator('.verset').first(), ref).toBeVisible();
	}
	// la messe : l'évangile se lit, l'épître qui manque se dit
	await page.goto('/messe?date=2026-11-28');
	await expect(page.locator('#t-messe-evangile')).toBeVisible();
	await expect(page.locator('#t-messe-epitre')).toHaveCount(0);
	await expect(page.locator('.pas-encore')).toContainText('Une des lectures de cette messe n’est pas encore sur cet appareil');
	await page.goto('/ecriture?ref=' + encodeURIComponent('Gn 1'));
	await expect(page.locator('.pas-encore')).toContainText('Ce livre de la Bible n’est pas encore sur cet appareil');
	await context.unroute(AUTRES);
	await context.setOffline(false);
	await expect(page.locator('.verset').first()).toBeVisible({ timeout: 20_000 });
	await expect(page.locator('.pas-encore')).toHaveCount(0);
});
