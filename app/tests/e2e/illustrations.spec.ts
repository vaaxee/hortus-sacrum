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
	await expect(page.locator('.page-gauche .illustration')).toHaveCount(1);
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
	// app neuve : les questions de la première ouverture d'abord ; « Plus tard » ouvre l'accueil du jour
	await page.getByRole('button', { name: 'Plus tard' }).click({ timeout: 60_000 });
	const accueil = page.getByRole('dialog', { name: 'Accueil' });
	await expect(accueil.locator('.illustration img')).toBeVisible({ timeout: 60_000 });
	await expect(accueil.locator('.credit')).toContainText('Nativité');
	// l'image d'Aujourd'hui, derrière l'accueil, n'est pas la même
	await expect(accueil.locator('.credit')).not.toContainText('L’Adoration des bergers');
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
	await page.route(/\/(illustrations|oeuvres)\/.*\.webp/, (r) => r.abort());
	await page.goto('/calendrier?m=2027-05');
	await expect(page.getByRole('heading', { name: 'Mois de Marie' })).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration')).toHaveCount(0);
	await contexte.close();
});

test('toucher l’image : l’œuvre en plein écran, agrandie, refermée par le bouton retour et par Échap', async ({ page }) => {
	await chargee(page, '/calendrier?m=2027-05');
	const voir = page.getByRole('button', { name: /tableau|enluminure/ }).first();
	const titre = (await page.locator('.illustration figcaption em').textContent()) ?? '';
	await voir.click();
	const salle = page.locator('dialog.contempler');
	await expect(salle).toBeVisible();
	await expect(salle.locator('.notice')).toContainText(titre);
	await expect(salle.locator('.notice a')).toHaveAttribute('href', /^https:/);
	const img = salle.locator('img');
	await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(100);
	const entiere = (await img.boundingBox())!.width;
	await salle.getByRole('button', { name: 'Agrandir l’œuvre' }).click();
	expect((await img.boundingBox())!.width).toBeGreaterThan(entiere * 1.5);
	await page.goBack();
	await expect(salle).toHaveCount(0);
	await expect(page).toHaveURL(/calendrier\?m=2027-05/);
	await expect(voir).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(salle).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(salle).toHaveCount(0);
	await expect(page).toHaveURL(/calendrier\?m=2027-05/);
});

test('direction grecque : un fond d’or, et l’œuvre commune revient en direction latine', async ({ page }) => {
	await page.addInitScript(() => {
		if (!localStorage.getItem('hs-da')) localStorage.setItem('hs-da', 'grecque');
	});
	await chargee(page, '/saint?date=2027-11-30');
	await expect(page.locator('.illustration img').first()).toHaveAttribute('src', '/illustrations/andre-martini-2.webp');
	await page.evaluate(() => localStorage.setItem('hs-da', 'latine'));
	await page.reload();
	await expect(image(page)).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration img').first()).not.toHaveAttribute('src', '/illustrations/andre-martini-2.webp');
});
