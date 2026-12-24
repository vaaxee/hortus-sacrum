import { expect, test, type Page } from '@playwright/test';

/** La recherche de Prières : tolérante, mot par mot, auteur compris, titres d'abord, et gardée au retour d'une fiche. */
const champ = (page: Page) => page.getByRole('searchbox', { name: 'Chercher une prière' });
async function ouvrir(page: Page) {
	await page.goto('/prieres');
	await expect(page.locator('details.partie').first()).toBeVisible({ timeout: 60_000 });
}

test('sans accents ni ligatures, avec l’apostrophe courbe, et par auteur', async ({ page }) => {
	await ouvrir(page);
	await champ(page).fill('litanies de l’humilite');
	await expect(page.locator('.lieu li').first()).toContainText(/Litanies.*humilité/i);
	await champ(page).fill('sacre coeur');
	await expect(page.locator('.lieu li').first()).toContainText(/Sacré[- ]Cœur/i);
	await champ(page).fill('olier');
	await expect(page.getByRole('heading', { name: /Auteur, ouvrage ou partie/ })).toBeVisible();
	expect(await page.locator('.lieu li').count()).toBeGreaterThan(20);
});

test('le texte donne un extrait, et la recherche se retrouve au retour de la fiche, à la même place', async ({ page }) => {
	await ouvrir(page);
	await champ(page).fill('misericorde');
	const texte = page.locator('section.lieu', { has: page.getByRole('heading', { name: /Dans le texte/ }) });
	const ligne = texte.locator('li').nth(12);
	await expect(ligne.locator('mark').first()).toHaveText(/^miséricorde/i);
	await ligne.scrollIntoViewIfNeeded();
	expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
	const haut = async () => (await ligne.boundingBox())!.y;

	for (const revenir of [() => page.locator('a.retour').first().click(), () => page.goBack()]) {
		await ligne.locator('a').hover();
		const avant = await haut();
		await ligne.locator('a').click();
		await expect(page).toHaveURL(/\/prieres\/.+/);
		await expect(page.locator('a.retour').first()).toBeVisible();
		await revenir();
		await expect(champ(page)).toHaveValue('misericorde');
		await expect.poll(async () => Math.abs((await haut()) - avant)).toBeLessThan(40);
	}
});

test('venue d’ailleurs, la page s’ouvre sans recherche', async ({ page }) => {
	await ouvrir(page);
	await champ(page).fill('olier');
	await page.getByRole('link', { name: 'Lecture', exact: true }).first().click();
	await expect(page).toHaveURL(/\/lecture/);
	await page.getByRole('link', { name: 'Prières', exact: true }).first().click();
	await expect(page.locator('details.partie').first()).toBeVisible();
	await expect(champ(page)).toHaveValue('');
});
