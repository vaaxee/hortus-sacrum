import { expect, test, type Page } from '@playwright/test';

/** « Pourquoi aujourd'hui ? » (REFONTE § 2.6) : une ligne à toucher sous le titre, la phrase du jour, puis sa source. */
const ouvrir = async (page: Page, id: string, date: string) => {
	await page.goto(`/pratique/${encodeURIComponent(id)}?date=${date}`);
	await expect(page.locator('main[data-prete]')).toBeVisible({ timeout: 30_000 });
};

test('sous le titre : fermée, puis la phrase et sa source ; rien ne déborde', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await ouvrir(page, 'prog:neuvaine-saint-joseph-montreal', '2027-03-12');
	const tete = page.locator('.tete-page .pourquoi');
	const phrase = tete.getByText('Troisième jour de la neuvaine à saint Joseph, avant sa fête du 19 mars.');
	await expect(tete.locator('summary')).toHaveText('Pourquoi aujourd’hui ?');
	await expect(phrase).toBeHidden();
	expect(Math.round((await tete.locator('summary').boundingBox())!.height)).toBeGreaterThanOrEqual(44);
	await tete.locator('summary').click();
	await expect(phrase).toBeVisible();
	await expect(tete.locator('.source')).toContainText('Manuel de la Confrérie de Saint Joseph, Montréal, p. 65-68');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	await page.keyboard.press('Enter');
	await expect(phrase).toBeHidden();
	expect(erreurs).toEqual([]);
});

test('prière insérée : sa propre ligne, une fois ; la pratique du plan s’explique avec la ligne qu’elle annote', async ({ page }) => {
	await ouvrir(page, 'prog:chapelet', '2027-04-17');
	const tete = page.locator('.tete-page .pourquoi');
	await tete.locator('summary').click();
	await expect(tete).toContainText('Le samedi, vous méditez les mystères glorieux, selon la coutume.');
	await expect(tete).toContainText('Premier des quinze samedis du Rosaire : l’Annonciation.');
	// les prières de fin de dizaine s'expliquent ensemble, une fois, après les cinq dizaines
	await expect(page.locator('.pourquoi.invite')).toHaveCount(3);
	await page.getByText('À la fin de chaque dizaine : d’où viennent ces prières').click();
	const fatima = page.locator('.invitee', { hasText: 'Révélation privée : Fatima' }).locator('.pourquoi');
	await fatima.locator('summary').click();
	await expect(fatima).toContainText('Révélation privée : Fatima');
});

test('lectures : la phrase se calcule à l’ouverture', async ({ page }) => {
	await page.goto('/saint?date=2027-02-03');
	const p = page.locator('header .pourquoi');
	await p.locator('summary').click();
	await expect(p).toContainText('Aujourd’hui, l’Église fête saint Blaise, Évêque et Martyr.', { timeout: 30_000 });
	await page.goto('/lecture/doctrine?date=2027-02-03');
	await page.locator('.tete-page .pourquoi summary').click();
	await expect(page.locator('.tete-page .pourquoi')).toContainText('un article de la Somme', { timeout: 30_000 });
});
