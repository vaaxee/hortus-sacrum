// Chapelet lisible, litanies du jour à sa fin, petite couronne sur sa ligne (décisions du 26 déc. 2026).
import { expect, test, type Page } from '@playwright/test';

const pratique = (id: string, date: string) => `/pratique/${encodeURIComponent(id)}?date=${date}`;
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('chapelet : cinq dizaines à part, la méthode repliée, les litanies du jour à la fin', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto(pratique('prog:chapelet', '2026-12-23')); // mercredi
	await expect(page.locator('.dizaine')).toHaveCount(5, { timeout: 60_000 });
	const methode = page.locator('details.partie', { hasText: 'Le chapelet de saint Dominique' }).first();
	await expect(methode).not.toHaveAttribute('open');
	await expect(page.locator('.dizaine').nth(2).locator('.reperes .dite')).toHaveCount(2);
	await expect(page.locator('.dizaine').first()).toContainText(/Fruit du mystère/i);
	// le fruit sous le titre, une seule fois ; sa prière après la dizaine
	await expect(page.locator('.fruit')).toHaveCount(5);
	await expect(
		page
			.locator('.dizaine')
			.first()
			.getByText(/Fruit du mystère/i)
	).toHaveCount(1);
	await expect(page.locator('.dizaine .invite').getByText(/Fruit d/)).toHaveCount(0);
	await expect(page.locator('.dizaine .invite', { hasText: 'saint Paul sur le chemin de Damas' })).toHaveCount(1);
	// les trois Ave de sainte Mechtilde, repliés sous leur titre
	const mechtilde = page.locator('details.partie', { hasText: 'Les trois Ave de sainte Mechtilde' });
	await expect(mechtilde).not.toHaveAttribute('open');
	await mechtilde.locator('summary').click();
	await expect(mechtilde.getByText('usant pour vous de la magnificence')).toBeVisible();
	const litanies = page.locator('details.partie', { hasText: 'Litanies du jour' });
	await expect(litanies.getByRole('heading', { name: 'Litanies de saint Joseph' })).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	// la dévotion du mercredi : plus de litanies, le cordon avec ses sept invocations
	await page.goto(pratique('prog:devotion-mercredi', '2026-12-23'));
	await expect(page.getByText('Joseph très chaste, priez pour nous.')).toHaveCount(1);
	await expect(page.getByRole('heading', { name: 'Litanies de saint Joseph' })).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('petite couronne : sa ligne après le chapelet, trois couronnes, les litanies de la sainte Vierge', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto('/?date=2026-12-23');
	const ligne = page.locator('[id="ligne-prog:petite-couronne"]');
	await expect(ligne).toHaveCount(1, { timeout: 60_000 });
	const ids = await page.locator('[id^="ligne-prog:"]').evaluateAll((l) => l.map((e) => e.id.slice(6)));
	expect(ids.indexOf('prog:petite-couronne')).toBe(ids.indexOf('prog:chapelet') + 1);
	await page.goto(pratique('prog:petite-couronne', '2026-12-23'));
	await expect(page.locator('.dizaine')).toHaveCount(3);
	await expect(page.getByRole('heading', { name: /^\d+\. Je vous salue, Marie$/ })).toHaveCount(12);
	await expect(page.locator('a.renvoi', { hasText: 'Sub tuum præsidium' }).last()).toHaveAttribute('href', /beringer%3Asub-tuum/);
	await expect(page.getByText('Rose mystique')).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
