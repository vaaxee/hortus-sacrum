import { expect, test } from '@playwright/test';

test('mes défunts : le nom et la prière au jour de la mort, rien les autres jours', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/profil/moi');
	await page.getByRole('link', { name: /Mes défunts/ }).click();
	const poser = async (nom: string, date: string, sansAnnee = false) => {
		await page.getByRole('button', { name: 'Ajouter' }).click({ timeout: 60_000 });
		await page.getByLabel('Nom', { exact: true }).fill(nom);
		await page.getByLabel('Date de la mort').fill(date);
		if (sansAnnee) await page.getByLabel(/L’année n’est pas sûre/).check();
		await page.getByRole('button', { name: 'Ajouter' }).click();
		await expect(page.getByRole('button', { name: `Retirer ${nom}` })).toBeVisible();
	};
	await poser('Défunt d’essai', '2021-02-20');
	await poser('Autre défunt', '2021-02-20', true);

	await page.goto('/?date=2027-02-20');
	await expect(page.getByText('Défunt d’essai : anniversaire de sa mort, il y a 6 ans')).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('† Autre défunt : anniversaire de sa mort', { exact: true })).toBeVisible();
	await expect(page.getByText('De profundis · Prière de sainte Gertrude')).toHaveCount(2);
	await page.getByRole('link', { name: 'De profundis', exact: true }).first().click();
	await expect(page.getByRole('heading', { level: 1, name: /De profundis/ })).toBeVisible({ timeout: 60_000 });

	for (const jour of ['2027-02-21', '2020-02-20']) {
		await page.goto(`/?date=${jour}`);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 60_000 });
		await expect(page.getByText('Défunt d’essai')).toHaveCount(0);
	}
	await page.goto('/profil/moi/defunts');
	await page.getByRole('button', { name: 'Retirer Défunt d’essai' }).click();
	await expect(page.getByText('Défunt d’essai')).toHaveCount(0);
});
