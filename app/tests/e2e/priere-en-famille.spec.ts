import { expect, test } from '@playwright/test';

test('prière en famille : « Le lecteur » et « Tous » au-dessus du texte ; aucune autre prière ne les porte', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/prieres/' + encodeURIComponent('eudes1906:priere-en-famille'));
	const voix = page.locator('main .voix');
	await expect(voix.first()).toHaveText('Le lecteur', { timeout: 60_000 });
	await expect(voix.nth(1)).toHaveText('Tous');
	// le repère de « Tous » est juste devant l'acte que chacun dit
	const acte = page.locator('main .voix + .lecture').filter({ hasText: 'O grand Dieu, je vous adore' });
	await expect(acte).toHaveCount(1);
	expect(await acte.evaluate((e) => e.previousElementSibling?.textContent)).toBe('Tous');
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

	await page.goto('/prieres/' + encodeURIComponent('alcantara1867:malade-ou-afflige'));
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 60_000 });
	await expect(voix).toHaveCount(0);
});
