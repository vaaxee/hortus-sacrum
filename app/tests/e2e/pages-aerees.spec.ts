// Les pages d'Aujourd'hui qui réunissent plusieurs prières s'entrecoupent de petites œuvres et d'ornements (décision du 26 déc.) :
// docs/conception/ILLUSTRATIONS_2026-12-24.md, « Pages aérées ». Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const pratique = (id: string, date: string) => `/pratique/${encodeURIComponent('prog:' + id)}?date=${date}`;
const petites = (page: Page) => page.locator('.souffle .illustration img');

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));

test('chaque page composée de la semaine, et une grande fête : des respirations, aucune œuvre deux fois, rien ne dépasse', async ({
	page
}) => {
	test.setTimeout(180_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	for (const [id, date] of [
		['devotion-dimanche', '2027-01-10'],
		['devotion-lundi', '2027-01-11'],
		['devotion-mardi', '2027-01-12'],
		['devotion-mercredi', '2027-01-13'],
		['devotion-jeudi', '2027-01-14'],
		['devotion-vendredi', '2027-01-15'],
		['devotion-samedi', '2027-01-16'],
		['priere-du-matin', '2027-01-12'],
		['priere-du-soir', '2027-01-12'],
		['angelus', '2027-01-12'],
		// Noël, 1re classe
		['priere-du-matin', '2026-12-25']
	]) {
		await page.goto(pratique(id, date));
		await expect(page.locator('main[data-prete]')).toBeAttached({ timeout: 60_000 });
		await expect(page.locator('main .fait')).toBeVisible();
		const oeuvres = await page.locator('main .illustration img').evaluateAll((i) => i.map((x) => (x as HTMLImageElement).alt));
		expect(new Set(oeuvres).size, `${id} ${date}`).toBe(oeuvres.length);
		expect(await petites(page).count()).toBeLessThanOrEqual(3);
		if (id.startsWith('priere')) expect(await page.locator('.souffle').count()).toBeGreaterThan(2);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), id).toBeLessThanOrEqual(0);
	}
	expect(erreurs).toEqual([]);
});

test('les parties se replient avec leur œuvre, les liens et les crédits restent, l’œuvre s’ouvre en grand', async ({ page }) => {
	await page.goto(pratique('priere-du-matin', '2026-12-29'));
	await expect(petites(page)).toHaveCount(3, { timeout: 60_000 });
	await expect(page.locator('.colophon li a')).toHaveCount(3);
	await expect(page.locator('.colophon li a').first()).toHaveAttribute('href', /^https:/);
	const partie = page.locator('details.partie').filter({ has: page.getByRole('heading', { name: 'Litanies de l’humilité', exact: true }) });
	const oeuvre = page.locator('.souffle.avec-oeuvre:has(+ details.partie h2:text-is("Litanies de l’humilité")) img');
	await expect(oeuvre).toBeVisible();
	await partie.locator('> summary').click();
	await expect(partie).not.toHaveAttribute('open', '');
	await expect(oeuvre).toBeHidden();
	await partie.locator('> summary').click();
	await expect(oeuvre).toBeVisible();
	await expect(partie.locator('.seule a')).toHaveAttribute('href', /^\/prieres\//);
	await oeuvre.click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('mode église et impression : ni œuvre ni ornement', async ({ page }) => {
	await page.goto(pratique('priere-du-matin', '2026-12-29'));
	await expect(petites(page)).toHaveCount(3, { timeout: 60_000 });
	const vus = page.locator('.souffle > *, .colophon').filter({ visible: true });
	expect(await vus.count()).toBeGreaterThan(3);
	await page.emulateMedia({ media: 'print' });
	await expect(vus).toHaveCount(0);
	await page.emulateMedia({ media: 'screen' });
	await page.locator('.mode-eglise').click();
	await expect(vus).toHaveCount(0);
	await expect(page.locator('details.partie h2').first()).toBeVisible();
});
