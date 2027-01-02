// Siège vacant : les versets pour le pape et l'évêque sont omis d'office au Bréviaire romain, et le réglage les remet ;
// litanies des saints, communion et intentions suivent.
import { expect, test } from '@playwright/test';

test('mercredi des Cendres, Laudes : sans le verset, puis avec', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const laudes = async () => {
		await page.goto('/lecture/office?date=2027-02-10&breviaire=romain');
		await page.getByRole('tab', { name: 'Laudes', exact: true }).first().click({ timeout: 45_000 });
		await expect(page.getByText('Dómine, salvum fac regem').first()).toBeAttached();
	};
	await laudes();
	await expect(page.getByText('beatíssimo Papa nostro')).toHaveCount(0);
	await expect(page.getByText('pro Antístite nostro')).toHaveCount(0);

	await page.goto('/profil/application/calendrier');
	const reglage = page.getByLabel('Siège apostolique vacant');
	await expect(reglage).toBeChecked({ timeout: 45_000 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	await reglage.uncheck();
	await laudes();
	await expect(page.getByText('beatíssimo Papa nostro').first()).toBeAttached();
	await expect(page.getByText('pro Antístite nostro').first()).toBeAttached();
	expect(erreurs).toEqual([]);
});

test('saints Pierre et Paul : la collecte pour l’élection d’un pape ; litanies et intentions', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/?date=2027-06-29');
	await page.getByRole('button', { name: 'Communion', exact: true }).click({ timeout: 60_000 });
	await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
	const carte = page.getByRole('dialog', { name: 'Carte de communion' });
	await expect(carte.getByText('pour l’élection d’un pape').first()).toBeAttached();
	await expect(carte.getByText('pour le Pape', { exact: true })).toHaveCount(0);
	await expect(carte.getByText('Súpplici, Dómine, humilitáte depóscimus').first()).toBeAttached();
	await expect(carte.getByText('Inter præteritos')).toBeAttached();

	await page.goto('/prieres/paroissien%3Alitanies-des-saints');
	await expect(page.getByText('dans votre sainte religion tous les ordres de la hiérarchie')).toBeAttached({ timeout: 45_000 });
	await page.goto('/prieres/thesaurisons%3Aprieres-intentions-souverain-pontife');
	await expect(page.getByText('l’usage demeure')).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	expect(erreurs).toEqual([]);
});
