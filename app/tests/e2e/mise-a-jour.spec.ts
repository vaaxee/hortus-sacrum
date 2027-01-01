// Le passage d'une version de l'app à la suivante (lib/mise-a-jour.ts, service-worker.ts), sur un appareil où elle est
// déjà installée. Un petit serveur donne le build tel quel, puis le même sous un autre numéro de version.
import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';

const BUILD = join(import.meta.dirname, '../../build');
const MATIN = '/pratique/' + encodeURIComponent('prog:priere-du-matin');
const TYPES: Record<string, string> = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2'
};

/** Sert le build comme Vercel (ETag, revalidation, page unique) ; `version` : le numéro mis à la place du sien. */
async function servir() {
	const sienne = (JSON.parse(readFileSync(join(BUILD, '_app/version.json'), 'utf-8')) as { version: string }).version;
	const etat = { version: sienne, entiers: 0, inchanges: 0, coupeApres: Infinity };
	const s = createServer((q, r) => {
		const chemin = decodeURIComponent(new URL(q.url!, 'http://x').pathname);
		let f = join(BUILD, chemin);
		const connu = existsSync(f) && statSync(f).isFile();
		if (!connu) f = join(BUILD, 'index.html');
		// un fichier de l'app qui n'existe plus : introuvable, comme le veut vercel.json
		if (!connu && /^\/(_app|data|illustrations|oeuvres|polices)\//.test(chemin)) return void r.writeHead(404).end();
		let corps = readFileSync(f);
		if (/(index\.html|service-worker\.js|version\.json)$/.test(f)) corps = Buffer.from(corps.toString().replaceAll(sienne, etat.version));
		const etag = `"${createHash('md5').update(corps).digest('hex')}"`;
		const tetes = { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', etag, 'cache-control': 'max-age=0, must-revalidate' };
		if (etat.version !== sienne && chemin.startsWith('/data/') && !/recueils|breviaire|somme\/I|ecriture/.test(chemin)) {
			if (etat.coupeApres-- <= 0) return void r.destroy();
		}
		if (q.headers['if-none-match'] === etag) {
			etat.inchanges++;
			return void r.writeHead(304, tetes).end();
		}
		etat.entiers++;
		r.writeHead(200, tetes).end(corps);
	});
	await new Promise<void>((pret) => s.listen(0, pret));
	return { etat, sienne, url: `http://localhost:${(s.address() as AddressInfo).port}`, fermer: () => (s.closeAllConnections(), s.close()) };
}

const versionDe = (page: Page) =>
	page.evaluate(() => /version: ?"(\w+)"/.exec(document.documentElement.innerHTML)?.[1] ?? null).catch(() => null);
const cachesDe = (page: Page) => page.evaluate(async () => (await caches.keys()).filter((c) => /^hortus-\w*\d/.test(c))).catch(() => []);
const chargements = (page: Page) => page.evaluate(() => Number(sessionStorage.getItem('chargements')));

/** Quitter l'app puis y revenir, comme depuis l'écran d'accueil : la page n'est pas rechargée par le téléphone. */
async function quitter(page: Page) {
	await page.evaluate(() => {
		Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
		document.dispatchEvent(new Event('visibilitychange'));
	});
}
async function revenir(page: Page) {
	await page.evaluate(() => {
		Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
		document.dispatchEvent(new Event('visibilitychange'));
	});
}

async function installer(page: Page, url: string, version: string) {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		sessionStorage.setItem('chargements', String(Number(sessionStorage.getItem('chargements')) + 1));
	});
	await page.goto(url);
	await expect.poll(() => cachesDe(page), { timeout: 60_000 }).toEqual([`hortus-${version}`]);
	await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60_000 });
	expect(await versionDe(page)).toBe(version);
}

test.describe('une version de l’app à la suivante', () => {
	test.beforeEach(({ browserName: _ }, info) => {
		test.skip(info.project.name !== 'telephone', 'le même code partout ; l’app laissée ouverte est celle du téléphone');
		test.setTimeout(150_000);
	});

	test('laissée ouverte : la liste se renouvelle au retour, une seule fois, et le reste vient de l’appareil', async ({ page, context }) => {
		const s = await servir();
		try {
			await installer(page, s.url, s.sienne);
			await page.clock.install();
			s.etat.version = 'v2';
			s.etat.entiers = 0;
			// restée sous les yeux plus de vingt secondes : rien ne se recharge sans un geste
			await page.clock.fastForward(60_000);
			await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
			await expect.poll(() => cachesDe(page), { timeout: 60_000 }).toEqual(['hortus-v2']);
			await expect(page.locator('.nouvelle-version')).toBeVisible();
			expect(await versionDe(page)).toBe(s.sienne);
			// seuls la page et le service worker ont changé : le reste n'est pas téléchargé de nouveau
			expect(s.etat.inchanges).toBeGreaterThan(50);

			await quitter(page);
			await revenir(page);
			await expect.poll(() => versionDe(page)).toBe('v2');
			await expect(page.locator('main[data-prete]')).toBeVisible();
			const n = await chargements(page);
			await quitter(page);
			await revenir(page);
			await page.locator('.onglets a[href="/prieres"]').click();
			await expect(page).toHaveURL(/\/prieres$/);
			expect(await chargements(page)).toBe(n);
			await context.setOffline(true);
			await page.goto(s.url + '/calendrier');
			await expect(page.getByRole('link', { name: 'Prières' }).first()).toBeVisible();
			expect(await versionDe(page)).toBe('v2');
		} finally {
			s.fermer();
		}
	});

	test('au milieu d’une prière rien ne bouge ; le premier lien ouvre la nouvelle version, sans perdre la note écrite', async ({ page }) => {
		const s = await servir();
		try {
			await installer(page, s.url, s.sienne);
			await page.goto(s.url + MATIN);
			await expect(page.locator('section.priere').first()).toBeVisible({ timeout: 60_000 });
			await page.evaluate(() => window.scrollTo(0, 900));
			const [n, y] = [await chargements(page), await page.evaluate(() => scrollY)];
			s.etat.version = 'v2';
			await quitter(page);
			await revenir(page);
			await expect.poll(() => cachesDe(page), { timeout: 60_000 }).toEqual(['hortus-v2']);
			await quitter(page);
			await revenir(page);
			await page.waitForTimeout(1500);
			expect(await chargements(page)).toBe(n);
			expect(await page.evaluate(() => scrollY)).toBe(y);
			await expect(page.locator('.nouvelle-version')).toHaveCount(0);

			await page.locator('a.retour').click();
			await expect.poll(() => versionDe(page)).toBe('v2');
			await expect(page).toHaveURL(s.url + '/');
			expect(await chargements(page)).toBe(n + 1);

			// de la liste, une note encore dans son champ quand on touche un lien : la version suivante la retrouve
			const note = page.locator('.note-jour textarea');
			await expect(page.locator('main[data-prete]')).toBeVisible({ timeout: 60_000 });
			await page.getByText('Note du jour').click();
			s.etat.version = 'v3';
			await note.fill('Note écrite avant la mise à jour');
			await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
			await expect.poll(() => cachesDe(page), { timeout: 60_000 }).toEqual(['hortus-v3']);
			await quitter(page);
			await revenir(page);
			await page.waitForTimeout(800);
			expect(await versionDe(page)).toBe('v2');
			await expect(note).toHaveValue('Note écrite avant la mise à jour');
			await page.locator('.onglets a[href="/calendrier"]').click();
			await expect.poll(() => versionDe(page)).toBe('v3');
			await expect(page).toHaveURL(/\/calendrier$/);
			await page.goto(s.url);
			await expect(note).toHaveValue('Note écrite avant la mise à jour', { timeout: 60_000 });
		} finally {
			s.fermer();
		}
	});

	test('un fichier passé de l’installation à la prise d’avance reste sur l’appareil : la Somme et l’Écriture se lisent sans réseau', async ({
		page,
		context
	}) => {
		const s = await servir();
		try {
			// comme les appareils d'avant : les questions de la Somme et tous les livres de la Bible dans le cache de l'app, pas dans celui des données
			await installer(page, s.url, s.sienne);
			await context.route(/\/data\/(somme\/I|ecriture\/(gn|is|rm))/, (r) => r.abort());
			const avant = await page.evaluate(async (nom) => {
				const index = (await (await fetch('/data/somme/index.json')).json()) as { articles: { fichier: string }[] };
				const app = await caches.open(nom);
				const fichiers = [...new Set(index.articles.map((a) => '/data/somme/' + a.fichier))].concat(
					['gn', 'is', 'rm'].map((l) => `/data/ecriture/${l}.json`)
				);
				for (const f of fichiers) await app.put(f, Response.json({ ancien: f }));
				const donnees = await caches.open('hortus-donnees');
				for (const f of fichiers) await donnees.delete(f);
				return fichiers.length;
			}, `hortus-${s.sienne}`);
			expect(avant).toBeGreaterThan(40);
			s.etat.version = 'v2';
			await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
			await expect.poll(() => cachesDe(page), { timeout: 60_000 }).toEqual(['hortus-v2']);
			await context.setOffline(true);
			const lus = await page.evaluate(async () => {
				const donnees = await caches.open('hortus-donnees');
				const cles = (await donnees.keys())
					.map((r) => new URL(r.url).pathname)
					.filter((f) => /^\/data\/(somme\/|ecriture\/(gn|is|rm)\.)/.test(f));
				const corps = await Promise.all(cles.map(async (f) => ((await (await fetch(f)).json()) as { ancien?: string }).ancien === f));
				return corps.filter(Boolean).length;
			});
			expect(lus).toBe(avant);
		} finally {
			s.fermer();
		}
	});

	test('une installation coupée reprend où elle en était', async ({ page }) => {
		const s = await servir();
		try {
			await installer(page, s.url, s.sienne);
			s.etat.version = 'v2';
			s.etat.coupeApres = 12;
			const maj = () =>
				page.evaluate(() =>
					navigator.serviceWorker.getRegistration().then((r) =>
						r?.update().then(
							() => undefined,
							() => undefined
						)
					)
				);
			await maj();
			await expect.poll(() => s.etat.coupeApres, { timeout: 60_000 }).toBeLessThan(0);
			await page.waitForTimeout(1500);
			expect(await cachesDe(page)).toEqual([`hortus-${s.sienne}`, 'hortus-v2']); // l'ancienne sert toujours
			const pris = await page.evaluate(async () => (await (await caches.open('hortus-v2')).keys()).length);
			expect(pris).toBeGreaterThan(20);
			s.etat.coupeApres = Infinity;
			s.etat.entiers = s.etat.inchanges = 0;
			await maj();
			await expect.poll(() => versionDe(page), { timeout: 60_000 }).toBe('v2');
			expect(await cachesDe(page)).toEqual(['hortus-v2']);
			expect(existsSync(join(BUILD, 'service-worker.js'))).toBe(true);
		} finally {
			s.fermer();
		}
	});
});
