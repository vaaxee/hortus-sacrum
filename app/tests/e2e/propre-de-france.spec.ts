// Propre de France : la fête paraît à sa date, le Bréviaire ne montre pas un autre office ce jour-là, et un seul réglage rend le
// calendrier universel. Toutes les dates changées sont essayées par src/lib/propre-de-france.test.ts.
import { expect, test, type Page } from '@playwright/test';

const JEANNE = 'Ste Jeanne d’Arc, Vierge';
const ecouter = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};
const tient = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const titre = (page: Page) => page.getByRole('heading', { level: 1 });

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

for (const theme of ['jour', 'nuit'])
	test(`7 juin 2027, ${theme} : sainte Jeanne d’Arc, et ce qui manque est dit`, async ({ page }) => {
		const erreurs = ecouter(page);
		await page.addInitScript((t) => localStorage.setItem('hs-theme', t), theme);
		await page.addInitScript(() => localStorage.setItem('hs-theme-heure', 'non'));
		for (const chemin of ['/?date=2027-06-07', '/saint?date=2027-06-07']) {
			await page.goto(chemin);
			await expect(titre(page)).toHaveText(JEANNE, { timeout: 45_000 });
			await expect(page.getByText('cet ordre n’est pas certain')).toHaveCount(1);
			await expect(page.getByText('ne sont pas encore dans l’app')).toHaveCount(1);
			expect(await tient(page)).toBe(true);
		}
		expect(erreurs).toEqual([]);
	});

test('le Bréviaire romain : rien le jour de la fête, un mot la veille, les heures les autres jours', async ({ page }) => {
	const erreurs = ecouter(page);
	await page.goto('/lecture/office?date=2027-06-07&breviaire=romain');
	await expect(page.locator('[data-test="office-a-venir"]')).toContainText(JEANNE, {
		timeout: 45_000
	});
	expect(await tient(page)).toBe(true);
	await page.goto('/lecture/office?date=2027-06-06&breviaire=romain');
	await expect(page.locator('[data-test="manque-de-france"]')).toContainText(`Demain, fête propre à la France : ${JEANNE}`, {
		timeout: 45_000
	});
	await page.goto('/lecture/office?date=2027-06-09&breviaire=romain');
	await expect(page.getByText('Matines').first()).toBeVisible({ timeout: 45_000 });
	await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('le réglage : une case, et le calendrier universel revient, puis la France', async ({ page }) => {
	const erreurs = ecouter(page);
	await page.goto('/profil/application');
	await page.getByRole('link', { name: /Calendrier.*fêtes de la France/ }).click();
	const boite = page.getByRole('checkbox', { name: 'Fêtes propres à la France' });
	await expect(boite).toBeChecked();
	expect(await tient(page)).toBe(true);
	await boite.uncheck();
	await page.goto('/?date=2027-06-07');
	await expect(titre(page)).toContainText('octave du Sacré-Cœur', { timeout: 45_000 });
	await page.goto('/calendrier/semaine?d=2027-06-07');
	await expect(page.locator('.ordo')).toContainText('octave du Sacré-Cœur', { timeout: 45_000 });
	await expect(page.locator('.ordo')).not.toContainText('Jeanne d’Arc');
	await page.goto('/profil/application/calendrier');
	await boite.check();
	await page.goto('/calendrier/semaine?d=2027-06-07');
	await expect(page.locator('.ordo')).toContainText(JEANNE, { timeout: 45_000 });
	expect(erreurs).toEqual([]);
});
