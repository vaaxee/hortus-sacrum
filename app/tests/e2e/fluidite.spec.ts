// Fluidité (audit du 24 décembre 2026) : ce que l'app ne doit pas relire ni recalculer quand rien n'a changé.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

test('à la relance, aucun lot de textes n’est relu et une seule année du calendrier l’est', async ({ page }) => {
	test.setTimeout(90_000);
	// la liste des prières ne se montre qu'une fois toutes livrées (+layout.svelte)
	await page.goto('/prieres');
	await expect(page.getByRole('heading', { level: 1, name: 'Prières' })).toBeVisible({ timeout: 60_000 });
	await page.goto('/?date=2026-12-24');
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	const lus: string[] = [];
	page.on('request', (r) => lus.push(new URL(r.url()).pathname));
	await page.reload();
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	expect(lus).toContain('/data/prieres/sources-manifeste.json');
	expect(lus.filter((u) => u.startsWith('/data/prieres/textes/'))).toEqual([]);
	expect([...new Set(lus.filter((u) => u.startsWith('/data/calendar/')))].sort()).toEqual([
		'/data/calendar/2026-2027.json',
		'/data/calendar/martyrologe/12.json'
	]);
});

test('les prières proposées sous les manques paraissent à l’ouverture du volet', async ({ page }) => {
	await page.goto('/?date=2026-12-24');
	await page.locator('details.bilan > summary').click({ timeout: 30_000 });
	const volet = page.locator('details.bilan details.cadre');
	const propositions = volet.locator('.manques a');
	await expect(volet.locator('.manques li').first()).toBeAttached();
	expect(await propositions.count()).toBe(0);
	await volet.locator('summary').click();
	await expect(propositions.first()).toBeVisible();
});

test('chapelet : les autres mystères de la semaine se lisent toujours', async ({ page }) => {
	await page.goto('/pratique/prog%3Achapelet?date=2026-12-24');
	const liens = page.locator('.variantes a');
	await expect(liens).toHaveCount(3, { timeout: 30_000 });
	const autre = liens.nth(1);
	const nom = await autre.textContent();
	await autre.click();
	await expect(page.locator('.sous-titre')).toHaveText(nom!);
	await expect(page.locator('.dizaine').first()).toBeVisible();
});
