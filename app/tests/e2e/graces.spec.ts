import { expect, test } from '@playwright/test';

test('carnet de grâces : gardé ici, rappelé un an après sans être redit, jamais envoyé', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const sorties: string[] = [];
	page.on('request', (r) => sorties.push(r.url() + (r.postData() ?? '')));
	await page.goto('/profil/moi');
	await page.getByRole('link', { name: /Carnet de grâces/ }).click();
	await page.getByRole('button', { name: 'Écrire une grâce reçue' }).click({ timeout: 60_000 });
	await page.getByLabel('La grâce reçue').fill('Merci secret');
	await page.getByLabel('Le jour').fill('2026-02-20');
	await page.getByRole('button', { name: 'Garder' }).click();
	await expect(page.getByText('Merci secret')).toBeVisible();

	await page.goto('/?date=2027-02-20');
	await expect(page.getByText('Il y a un an, vous avez noté une grâce.')).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Merci secret')).toHaveCount(0);
	await page.goto('/?date=2027-02-21');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('vous avez noté une grâce')).toHaveCount(0);

	await page.goto('/profil/moi/graces?date=2027-02-20');
	await expect(page.getByRole('heading', { name: 'Il y a un an' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByRole('link', { name: 'Te Deum' })).toBeVisible();
	page.on('dialog', (d) => d.accept());
	await page.getByRole('button', { name: /Ôter la grâce/ }).click();
	await expect(page.getByText('Merci secret')).toHaveCount(0);
	expect(sorties.filter((s) => /secret/.test(s))).toEqual([]);
});
