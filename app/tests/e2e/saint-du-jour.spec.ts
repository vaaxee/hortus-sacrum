// Le saint du jour sous le Martyrologe (décision du 22 déc. 2026) : vie, oraison de la messe, prière de sainte Gertrude,
// pour le saint dont on fait l'office seulement ; et l'oraison sur la page /saint.
import { expect, test } from '@playwright/test';

test('3 décembre : saint François-Xavier sous le Martyrologe', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/?date=2026-12-03');
	const martyrologe = page.locator('details.martyrologe');
	await page.waitForLoadState('networkidle');
	await martyrologe.locator(':scope > summary').click();
	const saint = martyrologe.getByRole('region', { name: 'Le saint du jour' });
	await expect(saint).toContainText('S. François-Xavier, Confesseur');
	await saint.locator('summary', { hasText: 'Sa vie' }).click();
	await expect(saint).toContainText('Leçon IV');
	await saint.locator('summary', { hasText: 'Oraison de la messe' }).click();
	await expect(saint).toContainText('Deus, qui Indiárum gentes beáti Francísci');
	await saint.locator('summary', { hasText: 'Prière de sainte Gertrude' }).click();
	await expect(saint).toContainText('François-Xavier');
	await expect(saint).not.toContainText('N...');
	expect(erreurs).toEqual([]);
});

test('une férie : rien que les éloges du Martyrologe', async ({ page }) => {
	await page.goto('/?date=2026-12-23');
	const martyrologe = page.locator('details.martyrologe');
	await page.waitForLoadState('networkidle');
	await martyrologe.locator(':scope > summary').click();
	await expect(martyrologe.locator('details.eloge').first()).toBeVisible();
	await expect(martyrologe.getByRole('region', { name: 'Le saint du jour' })).toHaveCount(0);
});

test('la page du saint donne l’oraison de la messe avant la prière de sainte Gertrude', async ({ page }) => {
	await page.goto('/saint?date=2027-01-15');
	const oraison = page.getByRole('region', { name: 'Oraison de la messe du saint' });
	await expect(oraison).toContainText('Deus, qui nos beáti Pauli Confessóris tui');
	const gertrude = page.getByRole('region', { name: 'Prière de sainte Gertrude au saint du jour' });
	await expect(gertrude).toBeVisible();
	const [yo, yg] = await Promise.all([oraison.boundingBox(), gertrude.boundingBox()]);
	expect(yo!.y).toBeLessThan(yg!.y);
});

test('29 septembre : la prière propre à saint Michel, tirée du livre de sainte Gertrude', async ({ page }) => {
	await page.goto('/?date=2027-09-29');
	await page.waitForLoadState('networkidle');
	const martyrologe = page.locator('details.martyrologe');
	await martyrologe.locator(':scope > summary').click();
	const saint = martyrologe.getByRole('region', { name: 'Le saint du jour' });
	await saint.locator('summary', { hasText: 'Prière de sainte Gertrude' }).click();
	await expect(saint).toContainText('Je vous salue, Prince très-glorieux, Archange saint Michel.');
});
