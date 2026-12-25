import { expect, test } from '@playwright/test';

/** Vendredi et Samedi saints : la fonction n'a pas d'Introït ; l'app n'en montre aucun, et garde la station. */
for (const [date, office, station] of [
	['2027-03-26', 'Vendredi saint', 'Statio ad S. Crucem in Jerusalem'],
	['2027-03-27', 'Samedi saint', 'Statio ad S. Joannem in Laterano']
]) {
	test(`${office} : pas d’Introït, la station reste, à l’écran et sur la feuille`, async ({ page }) => {
		await page.goto(`/?date=${date}`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(office, { timeout: 45_000 });
		await expect(page.getByText(station)).toBeVisible();
		await expect(page.getByText('Introït', { exact: true })).toHaveCount(0);

		await page.goto(`/imprimer/jour?date=${date}`);
		await expect(page.getByText(office).first()).toBeVisible({ timeout: 45_000 });
		await expect(page.getByText(station)).toBeVisible();
		await expect(page.getByText('Introït', { exact: true })).toHaveCount(0);
	});
}

test('Jeudi saint : l’Introït et la station sont là', async ({ page }) => {
	await page.goto('/?date=2027-03-25');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jeudi saint', { timeout: 45_000 });
	await expect(page.locator('details.introit')).toContainText('Nos autem gloriári');
	await expect(page.locator('details.introit .station')).toBeVisible();
});
