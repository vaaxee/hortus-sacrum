import { expect, test } from '@playwright/test';

test('méditation de l’Avent dans Lecture › Spirituel', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/lecture?date=2026-12-06');
	const lien = page.getByRole('link', { name: /Méditation de l'Avent/ });
	await expect(lien).toBeVisible();
	await expect(page.getByText('2e Dimanche. Dieu envoie son Fils')).toBeVisible();
	await page.goto('/lecture/spirituel?date=2026-12-06');
	await expect(page.getByRole('link', { name: /Méditation de l'Avent/ })).toBeVisible();
	await page.getByRole('link', { name: /Méditation de l'Avent/ }).click();
	await expect(page.getByText('Considérons que la mort de l')).toBeVisible();
	await expect(page.getByText('Affections et prières')).toBeVisible();
	expect(erreurs).toEqual([]);
});
