import { expect, test } from '@playwright/test';

test('préparer sa confession : notes sur l’appareil, effacées ensuite', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const sorties: string[] = [];
	page.on('request', (r) => {
		if (r.method() !== 'GET') sorties.push(r.url() + (r.postData() ?? ''));
		else if (r.url().includes('secret')) sorties.push(r.url());
	});
	await page.goto('/examen?examen=tronson%3Acharite-defauts');
	await page.getByRole('button', { name: 'Commencer cet examen' }).click({ timeout: 45_000 });
	await page.getByRole('link', { name: 'Préparer ma confession' }).click();
	await expect(page.getByText('Rien de noté.')).toBeVisible();
	await page.getByLabel('Mes notes').fill('note secrète');
	await page.reload();
	await expect(page.getByLabel('Mes notes')).toHaveValue('note secrète');
	await expect(page.getByRole('link', { name: /Prières avant et après la Confession/ })).toBeVisible({ timeout: 45_000 });
	page.on('dialog', (d) => d.accept());
	await page.getByRole('button', { name: 'Confession faite, effacer mes notes' }).click();
	await expect(page.getByText('Vos notes sont effacées')).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Mes notes')).toHaveValue('');
	await expect(page.getByText('Dernière confession notée')).toBeVisible();
	expect(await page.evaluate(() => localStorage.getItem('confession-notes'))).toBeNull();
	expect(sorties.filter((s) => s.includes('secr'))).toEqual([]);
});
