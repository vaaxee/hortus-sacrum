// La pensée du jour : une seule dans Lecture, sans case ni compte ; elle mène au passage et à la roue, et ne touche à
// aucun réglage des roues. Ne vérifie aucun texte religieux (programme/pensee.test.ts tient le calendrier).
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

test('dans Lecture : la pensée du jour, son passage, la roue', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/lecture?date=2027-01-01');
	const pensee = page.getByRole('region', { name: 'La pensée du jour' });
	await expect(pensee).toBeVisible({ timeout: 20_000 });
	await expect(pensee.locator('.place')).toHaveText('8e des huit béatitudes');
	await expect(pensee.locator('blockquote')).not.toBeEmpty();
	await expect(pensee.getByRole('checkbox')).toHaveCount(0);
	// la rosace n'est qu'un lien : ses vitraux ne prennent pas le clavier
	await expect(pensee.getByRole('button')).toHaveCount(0);
	await expect(pensee.getByRole('link')).toHaveCount(2);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

	await pensee.getByRole('link', { name: 'Ouvrir la roue' }).click();
	await expect(page).toHaveURL(/\/roue\?date=2027-01-01$/);
	await expect(pensee.locator('.place')).toHaveText('8e des huit béatitudes');
	await pensee.getByText('La série entière').click();
	await expect(pensee.getByRole('listitem')).toHaveCount(8);
	// la série est éteinte dans la roue : la montrer ne l'allume pas
	await page.getByText('Choisir et régler les roues').click();
	await expect(page.getByRole('checkbox', { name: 'Les huit béatitudes' })).not.toBeChecked();

	await pensee.getByRole('link', { name: /^Lire/ }).click();
	await expect(page).toHaveURL(/\/ecriture\?ref=Mt/);
	expect(erreurs).toEqual([]);
});

test('elle change avec le jour, et manque sans bruit hors du calendrier livré', async ({ page }) => {
	await page.goto('/lecture?date=2027-03-28');
	const pensee = page.getByRole('region', { name: 'La pensée du jour' });
	await expect(pensee.locator('.place')).toHaveText('1er des sept sacrements', { timeout: 20_000 });
	await expect(pensee.getByRole('link', { name: /^Lire la suite/ })).toBeVisible();
	await page.goto('/lecture?date=2032-03-01');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(pensee).toHaveCount(0);
});
