import { expect, test } from '@playwright/test';

test('méditation de l’Avent dans Lecture › Spirituel', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/lecture?date=2026-12-06');
	await page.getByText('Autres lectures du jour').click();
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

test('méditation de Noël le 27 décembre', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/lecture/spirituel?date=2026-12-27');
	await expect(page.getByText('27 décembre. Jésus enveloppé de langes.')).toBeVisible();
	await page.getByRole('link', { name: /Méditation de Noël et de l'Épiphanie/ }).click();
	await expect(page.getByText('Représentons-nous Marie aux pieds de son divin Fils')).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('méditation de la neuvaine de Noël le 20 décembre', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/lecture?date=2026-12-20');
	await page.getByText('Autres lectures du jour').click();
	await expect(page.getByText('5e Méditation, 20 décembre')).toBeVisible();
	await page.getByRole('link', { name: /Méditation de l'Avent/ }).click();
	await expect(page.getByText('A peine le Verbe divin était-il incarné')).toBeVisible();
	expect(erreurs).toEqual([]);
});
