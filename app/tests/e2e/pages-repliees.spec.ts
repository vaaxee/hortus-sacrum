// « Imprimer » part de la recherche : les parties du livret restent fermées jusqu'au toucher, les prières cochées se
// voient toujours, dans leur ordre. « Régler le programme » tient en quelques écrans. Téléphone, clair et sombre.
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

const ecrans = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('le livret se compose par la recherche, dans l’ordre des touchers', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	await page.goto('/imprimer');
	const parties = page.locator('details.partie');
	await expect(parties.first()).toBeVisible({ timeout: 60_000 });
	const cases = page.locator('.partie input[type=checkbox]:visible');
	await expect(cases).toHaveCount(0);
	expect(await ecrans(page)).toBeLessThan(8);

	// sans accent, comme dans la bibliothèque
	const chercher = page.getByLabel('Chercher une prière');
	await chercher.fill('litanies de la sainte vierge');
	await expect(cases.first()).toBeVisible();
	const premiere = (await page.locator('.partie .case:visible .nom').first().textContent())!.trim();
	await cases.first().check();
	await chercher.fill('angelus');
	await expect(page.locator('.partie .case:visible .nom').first()).toHaveText(/ang[ée]lus/i);
	const seconde = (await page.locator('.partie .case:visible .nom').first().textContent())!.trim();
	await cases.first().check();
	expect(seconde).not.toBe(premiere);

	// la recherche effacée, tout se referme et les prières prises restent à l'écran
	await chercher.fill('');
	await expect(cases).toHaveCount(0);
	await expect(page.locator('.livret li')).toHaveText([premiere, seconde]);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-livret.png`, fullPage: true });

	// une partie s'ouvre au toucher
	await parties.first().locator('summary').click();
	await expect(cases.first()).toBeVisible();

	await chercher.fill('zzzz');
	await expect(page.getByRole('status')).toHaveText('Aucune prière ne porte ce nom.');
	await page.getByRole('button', { name: 'Composer le livret (2)' }).click();
	await expect(page).toHaveURL(/\/imprimer\/livret\?t=/);
	await expect(page.getByText(premiere).first()).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('« Régler le programme » : chaque ligne reste fermée jusqu’au toucher', async ({ page }, info) => {
	await page.goto('/programme');
	const lignes = page.locator('details.plus');
	await expect(lignes.first()).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.reglages:visible')).toHaveCount(0);
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-programme.png` });
	await lignes.first().locator('summary').click();
	await expect(page.locator('.reglages:visible')).toHaveCount(1);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-programme-ouvert.png` });
});
