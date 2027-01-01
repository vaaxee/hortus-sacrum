// « Garder aussi les grandes images » (Profil › L'application › Sans réseau) : éteint d'office ; coché, les /oeuvres/ sont prises après le
// reste, l'avancement se dit, une coupure se reprend, et elles se lisent sans réseau.
import { readdirSync, statSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

const fichiers = readdirSync('static/oeuvres');
const octets = (f: string) => statSync(`static/oeuvres/${f}`).size;
const poids = Math.round(fichiers.reduce((t, f) => t + octets(f), 0) / 1e6);

/** Les /oeuvres/ demandées au réseau, service worker compris. */
function demandes(context: BrowserContext) {
	const vues: string[] = [];
	context.on('request', (r) => r.url().includes('/oeuvres/') && vues.push(r.url()));
	return vues;
}
const gardees = (page: Page) =>
	page.evaluate(
		async () => (await (await caches.open('hortus-donnees')).keys()).filter((r) => new URL(r.url).pathname.startsWith('/oeuvres/')).length
	);

async function ouvrirReglages(page: Page) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/profil/application/sans-reseau');
	await expect(page.locator('[data-test="hors-ligne"]')).toHaveText(/Tout est sur cet appareil/, { timeout: 120_000 });
}

test('éteint d’office : aucune grande image prise d’avance', async ({ page, context }) => {
	test.setTimeout(150_000);
	const vues = demandes(context);
	await ouvrirReglages(page);
	await expect(page.getByRole('checkbox', { name: `Garder aussi les grandes images (${poids} Mo)` })).not.toBeChecked();
	await expect(page.locator('[data-test="grandes-images"]')).toHaveText('Faites-le en wifi.');
	// à la réouverture, l'app redemande ce qui manque : toujours aucune grande image
	await page.reload();
	await page.waitForTimeout(3000);
	expect(vues).toEqual([]);
	expect(await gardees(page)).toBe(0);
});

test('coché : avancement, arrêt, reprise, lecture sans réseau', async ({ page, context }) => {
	test.setTimeout(240_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	const vues = demandes(context);
	// seules les douze premières passent : de quoi voir l'avancement, puis une coupure
	let passees = 0;
	await context.route('**/oeuvres/**', (r) => (passees++ < 12 ? r.continue() : r.abort()));
	await ouvrirReglages(page);
	const caseACocher = page.getByRole('checkbox', { name: /Garder aussi les grandes images/ });
	const etat = page.locator('[data-test="grandes-images"]');
	await caseACocher.check();
	await expect(etat).toContainText(`Images gardées : 12 sur ${fichiers.length}.`, { timeout: 30_000 });
	// le compte d'avant ne change pas
	await expect(page.locator('[data-test="hors-ligne"]')).toHaveText(/Tout est sur cet appareil/);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

	await caseACocher.uncheck();
	await expect(etat).toHaveText('Les images déjà prises restent sur l’appareil.');
	await page.waitForTimeout(1000);
	const apres = vues.length;
	await page.waitForTimeout(3000);
	expect(vues.length).toBe(apres);
	expect(await gardees(page)).toBe(12);

	await context.unroute('**/oeuvres/**');
	vues.length = 0;
	await caseACocher.check();
	await expect(etat).toHaveText('Toutes les grandes images sont sur cet appareil.', { timeout: 180_000 });
	// la reprise ne redemande pas les douze déjà là
	expect(vues.length).toBe(fichiers.length - 12);

	await context.setOffline(true);
	await page.reload();
	await expect(caseACocher).toBeChecked();
	const nom = fichiers.at(-1)!;
	expect(await page.evaluate(async (f) => (await (await fetch(`/oeuvres/${f}`)).blob()).size, nom)).toBe(octets(nom));
	await context.setOffline(false);
	expect(erreurs).toEqual([]);
});

test('place insuffisante : il s’arrête, le dit, laisse une réserve et n’efface rien', async ({ page, context, browserName }) => {
	test.skip(browserName !== 'chromium', 'le quota se règle par le protocole de Chromium');
	test.setTimeout(150_000);
	await ouvrirReglages(page);
	const avant = await page.evaluate(async () => (await (await caches.open('hortus-donnees')).keys()).length);
	const cdp = await context.newCDPSession(page);
	const origin = new URL(page.url()).origin;
	const { usage } = await cdp.send('Storage.getUsageAndQuota', { origin });
	await cdp.send('Storage.overrideQuotaForOrigin', { origin, quotaSize: Math.round(usage) + 100_000_000 });
	await page.getByRole('checkbox', { name: /Garder aussi les grandes images/ }).check();
	await expect(page.locator('[data-test="grandes-images"]')).toContainText('La place manque', { timeout: 60_000 });
	const apres = await page.evaluate(async () => (await (await caches.open('hortus-donnees')).keys()).length);
	expect(apres).toBeGreaterThanOrEqual(avant);
	// de quoi enregistrer encore les notes et les coches
	const libre = await page.evaluate(async () => {
		const { quota, usage } = await navigator.storage.estimate();
		return quota! - usage!;
	});
	expect(libre).toBeGreaterThan(45_000_000);
	expect(await gardees(page)).toBeLessThan(fichiers.length);
});
