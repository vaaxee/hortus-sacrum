// Cérémonies du baptême suppléées (décision du 26 déc. 2026) : la date du profil ouvre la page du mois et l'anniversaire.
// Date fictive : un 14 mars.
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

const MOIS = 'prog:ceremonies-bapteme-mois';
const AN = 'prog:ceremonies-bapteme-anniversaire';
const pratique = (id: string, date: string) => `/pratique/${encodeURIComponent(id)}?date=${date}`;
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('la date au profil ouvre la page du mois, et la page solennelle à l’anniversaire', async ({ page }) => {
	test.setTimeout(180_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const capture = async (nom: string) => {
		if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png`, fullPage: true });
	};

	await page.goto('/?date=2027-04-14');
	await expect(page.locator(`a[href*="${encodeURIComponent('prog:chapelet')}"]`).first()).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Souvenir des cérémonies du baptême')).toHaveCount(0);

	await page.goto('/profil/moi/sacrements');
	await page.getByRole('button', { name: 'Ajouter une date' }).click({ timeout: 60_000 });
	const champ = page.getByLabel('Cérémonies du baptême suppléées');
	await champ.fill('2020-03-14');
	await champ.blur();
	await expect(page.getByText(/il y a \d+ ans/).first()).toBeVisible();
	await capture('profil');

	await page.goto('/?date=2027-04-14');
	await expect(page.getByText('Souvenir des cérémonies du baptême').first()).toBeVisible({ timeout: 60_000 });
	await page.goto(pratique(MOIS, '2027-04-14'));
	await expect(page.getByText('O très glorieux prince des célestes milices')).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Je renonce à toi, Satan')).toBeVisible();
	await expect(page.getByRole('link', { name: 'formule italienne de l' })).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await capture('mois');

	await page.goto('/?date=2027-03-14');
	await expect(page.locator(`a[href*="${encodeURIComponent(AN)}"]`).first()).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Souvenir des cérémonies du baptême')).toHaveCount(0);
	await page.goto(pratique(AN, '2027-03-14'));
	await expect(page.getByText('je me donne à vous de toutes mes forces', { exact: false }).first()).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('details.partie', { hasText: 'Te Deum' })).not.toHaveCount(0);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await capture('anniversaire');
	expect(erreurs).toEqual([]);
});
