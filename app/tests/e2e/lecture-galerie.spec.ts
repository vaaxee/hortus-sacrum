// La page Lecture en galerie (décision du 1er janvier 2027) : l'Évangile d'abord, les autres lectures derrière une ligne, rien de
// compté ; les images viennent à la demande. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const JOUR = '/lecture?date=2027-01-01';
test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));
async function ouvrir(page: Page, url = JOUR) {
	await page.goto(url);
	await expect(page.locator('.grand img')).toHaveJSProperty('complete', true, { timeout: 30_000 });
}
const autres = (page: Page) => page.getByText('Autres lectures du jour');

test('une seule lecture devant ; les autres derrière une ligne, chacune sa case', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await ouvrir(page);
	await expect(page.getByRole('checkbox')).toHaveCount(1);
	// ni compte, ni retard
	await expect(page.locator('main')).not.toContainText(/\d\s*\/\s*\d|retard|manqué/);
	const evangile = page.getByRole('checkbox', { name: 'Évangile : lu' });
	await page.locator('.grand label span').last().click();
	await expect(evangile).toBeChecked();
	await evangile.press('Space');
	await expect(evangile).not.toBeChecked();

	await autres(page).click();
	for (const nom of ['Méditation du jour : lue', 'Somme théologique : article lu'])
		await expect(page.getByRole('checkbox', { name: nom })).toBeVisible();
	for (const c of await page.getByRole('checkbox').all()) {
		await c.click();
		await expect(c).toBeChecked();
	}
	await page.reload();
	await expect(page.getByRole('checkbox', { name: 'Évangile : lu' })).toBeChecked({ timeout: 30_000 });
	expect(erreurs).toEqual([]);
});

test('tout ce qu’ouvrait la page s’ouvre encore, au même jour', async ({ page }) => {
	await ouvrir(page);
	await autres(page).click();
	// repliées, elles n'existent pas encore dans la page : elles s'y posent un instant après le clic
	for (const chemin of ['/meditation', '/lecture/doctrine']) await expect(page.locator(`.autres a[href^="${chemin}"]`)).toBeVisible();
	const liens = await page.locator('main a').evaluateAll((l) => l.map((a) => a.getAttribute('href')!));
	const d = 'date=2027-01-01';
	for (const attendu of [
		`/meditation?${d}`,
		`/lecture/doctrine?${d}`,
		`/lecture/office?${d}`,
		`/lecture/office?${d}&breviaire=romain`,
		`/lecture/office?${d}&breviaire=parvum`,
		`/saint?${d}`,
		`/messe?${d}`,
		`/lecture/spirituel?${d}`,
		`/roue?${d}`,
		'/lecture/bibliotheque',
		'/recueils'
	])
		expect(liens, attendu).toContain(attendu);
	expect(liens.some((h) => h.startsWith('/ecriture?ref='))).toBe(true);
});

test('les œuvres viennent à la demande, et sont toutes créditées', async ({ page }, info) => {
	await ouvrir(page);
	await page.waitForTimeout(1000);
	// repliées, les autres lectures n'en prennent aucune
	await expect(page.locator('.autres img')).toHaveCount(0);
	const arches = await page.locator('.arche-de-rayon').count();
	expect(await page.locator('.rayon img').count()).toBeLessThan(arches);
	await page.getByRole('region', { name: 'Office' }).scrollIntoViewIfNeeded();
	await expect(page.getByRole('region', { name: 'Office' }).locator('img').first()).toBeVisible();
	await page.getByText('Les œuvres de cette page').click();
	await expect(page.locator('.oeuvres a')).toHaveCount(arches);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	if (info.project.name !== 'telephone') return;
	// le rayon s'ouvre à son début, et glisse
	const livres = page.getByRole('region', { name: 'Livres' }).locator('.rayon');
	expect(await livres.evaluate((e) => [e.scrollLeft, e.scrollWidth > e.clientWidth])).toEqual([0, true]);
});

test('mode église et impression : les titres sans les images', async ({ page }) => {
	await ouvrir(page);
	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('.grand img')).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await page.evaluate(() => document.documentElement.setAttribute('data-eglise', ''));
	await expect(page.locator('.grand img')).toBeHidden();
	await expect(page.locator('.grand strong')).toBeVisible();
});
