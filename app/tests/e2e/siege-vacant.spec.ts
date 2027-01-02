// Siège vacant : le verset pour le pape est omis d'office au Bréviaire romain, et le réglage le remet.
import { expect, test } from '@playwright/test';

test('mercredi des Cendres, Laudes : sans le verset, puis avec', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const laudes = async () => {
		await page.goto('/lecture/office?date=2027-02-10&breviaire=romain');
		await page.getByRole('tab', { name: 'Laudes', exact: true }).first().click({ timeout: 45_000 });
		await expect(page.getByText('pro Antístite nostro').first()).toBeAttached();
	};
	await laudes();
	await expect(page.getByText('beatíssimo Papa nostro')).toHaveCount(0);

	await page.goto('/profil/application/calendrier');
	const reglage = page.getByLabel('Siège apostolique vacant');
	await expect(reglage).toBeChecked({ timeout: 45_000 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	await reglage.uncheck();
	await laudes();
	await expect(page.getByText('beatíssimo Papa nostro').first()).toBeAttached();
	expect(erreurs).toEqual([]);
});
