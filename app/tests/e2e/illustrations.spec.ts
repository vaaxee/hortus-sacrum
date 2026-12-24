// Illustrations anciennes (docs/conception/ILLUSTRATIONS_2026-12-24.md) : l'image du jour, du chapelet, du mois et du saint se
// charge, avec son crédit ; pas d'image pour un saint qui n'en a pas ; masquée en mode église ; la page reste entière sans elle.
// Le choix de l'œuvre est vérifié sur toutes les années par src/lib/illustrations.test.ts.
import { expect, test, type Page } from '@playwright/test';

const image = (page: Page) => page.locator('.illustration img').first();
async function chargee(page: Page, url: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(url);
	await expect(image(page)).toBeVisible({ timeout: 60_000 });
	await expect.poll(() => image(page).evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(100);
}

test('aujourd’hui, chapelet, calendrier et saint : une image et son crédit', async ({ page }) => {
	test.setTimeout(120_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await chargee(page, '/?date=2026-12-24');
	await expect(page.locator('.illustration')).toHaveCount(1);
	await expect(page.locator('.illustration figcaption')).toContainText('L’Adoration des bergers');
	await chargee(page, '/pratique/prog%3Achapelet?date=2026-12-24');
	await expect(page.locator('.illustration')).toHaveCount(1);
	await chargee(page, '/calendrier?m=2027-05');
	await expect(page.locator('.illustration figcaption')).toContainText('Vierge');
	await chargee(page, '/saint?date=2026-12-26');
	await expect(page.locator('.illustration figcaption')).toContainText(/saint Étienne/i);
	expect(erreurs).toEqual([]);
});

test('un saint sans image ancienne sûre n’en a pas', async ({ page }) => {
	await page.goto('/saint?date=2027-09-20');
	await expect(page.getByRole('heading', { name: 'S. Eustache et ses compagnons, Martyrs' })).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration')).toHaveCount(0);
});

test('l’ancien choix « gravure à l’or » de l’accueil revient à l’œuvre du jour', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('accueil-image', 'gravure'));
	// l'accueil ne s'ouvre que sur le jour même
	await page.clock.setFixedTime(new Date('2026-12-24T09:00:00+01:00'));
	await page.goto('/?date=2026-12-24');
	const accueil = page.getByRole('dialog', { name: 'Accueil' });
	await expect(accueil.locator('.illustration img')).toBeVisible({ timeout: 60_000 });
	await expect(accueil.locator('.credit')).toContainText('L’Adoration des bergers');
});

test('mode église : le texte seul', async ({ page }) => {
	await chargee(page, '/pratique/prog%3Achapelet?date=2026-12-24');
	await page.locator('.mode-eglise').click();
	await expect(image(page)).toBeHidden();
});

test('image introuvable : la niche disparaît, la page reste', async ({ browser }) => {
	// sans service worker, pour que la requête passe par la page
	const contexte = await browser.newContext({ serviceWorkers: 'block' });
	const page = await contexte.newPage();
	await page.route('**/illustrations/*.webp', (r) => r.abort());
	await page.goto('/calendrier?m=2027-05');
	await expect(page.getByRole('heading', { name: 'Mois de Marie' })).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration')).toHaveCount(0);
	await contexte.close();
});
