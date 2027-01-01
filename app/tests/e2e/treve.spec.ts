import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('seuil-habituel', 'supererogatoria');
	});
});

test('malade : l’essentiel seulement, puis tout revient', async ({ page }) => {
	const sorties: string[] = [];
	page.on('request', (r) => sorties.push(r.method() === 'GET' ? '' : (r.postData() ?? '')));
	await page.goto('/');
	const lignes = page.locator('[id^="ligne-"]');
	await expect(lignes.first()).toBeVisible({ timeout: 45_000 });
	const tout = await lignes.count();
	await page.goto('/programme');
	await page.getByRole('link', { name: 'Malade ou en voyage' }).click();
	await page.getByRole('button', { name: 'Malade' }).click();
	await expect(page.getByRole('status')).toContainText('jusqu’à ce que vous repreniez');
	await expect(page.getByRole('link', { name: /Prière d.un malade ou d.un affligé/ })).toBeVisible();
	await page.goto('/');
	await expect(page.getByText('l’essentiel suffit')).toBeVisible();
	expect(await lignes.count()).toBeLessThan(tout);
	await page.getByRole('link', { name: 'Changer' }).click();
	await page.getByRole('button', { name: 'Reprendre le programme entier' }).click();
	await expect(page.getByRole('status')).toHaveCount(0);
	await page.goto('/');
	await expect(lignes).toHaveCount(tout);
	await expect(page.getByText('l’essentiel suffit')).toHaveCount(0);
	expect(sorties.filter((s) => /malade|treve/i.test(s))).toEqual([]);
});
