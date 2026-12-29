// Maquettes de la direction « française » (lot 12, docs/conception/DIRECTION_FRANCAISE_2026-12-28.md) : un aperçu, pas
// une direction. Sans ?apercu=, l'app ne charge rien de l'aperçu ; avec, il habille l'onglet sans toucher aux réglages.
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const JOUR = '/?date=2026-12-24';
const DE_L_APERCU = /francaise|pirata|grenze|baskervville|\/f[abc]-(jour|nuit)-/;

async function ouvrir(page: Page, chemin: string, da = 'latine', theme = 'nuit') {
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	await page.addInitScript(
		([d, t]) => {
			sessionStorage.setItem('accueil-vu', '1');
			localStorage.setItem('hs-da', d);
			localStorage.setItem('hs-theme', t);
		},
		[da, theme]
	);
	await page.goto(chemin);
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	return demandes;
}
const racine = (page: Page) => page.locator('html');
const reglages = (page: Page) => page.evaluate(() => [localStorage.getItem('hs-da'), localStorage.getItem('hs-theme')]);

test('sans le paramètre, rien de l’aperçu n’est demandé ni posé', async ({ page }) => {
	const demandes = await ouvrir(page, JOUR);
	await page.waitForLoadState('networkidle');
	expect(demandes.filter((u) => DE_L_APERCU.test(u))).toEqual([]);
	await expect(racine(page)).not.toHaveAttribute('data-apercu');
});

test('avec le paramètre, l’onglet est habillé et les réglages restent ceux de l’utilisateur', async ({ page }) => {
	const fondLatin = '#22080f';
	const demandes = await ouvrir(page, JOUR + '&apercu=fa');
	await expect(racine(page)).toHaveAttribute('data-apercu', 'fa');
	await expect(racine(page)).toHaveAttribute('data-apercu-theme', 'nuit');
	await expect.poll(() => demandes.some((u) => /francaise/.test(u))).toBe(true);
	const fond = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--hs-fond').trim());
	expect(fond).not.toBe(fondLatin);
	expect(fond).toBe('#0d1020');
	expect(await reglages(page)).toEqual(['latine', 'nuit']);
	// pas de défilement horizontal, et l'arche garde son titre
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await expect(page.locator('.arche.pyle h1')).toBeVisible();
	// le plein cintre gardé, à la demande
	await page.goto(JOUR + '&apercu=fa&arche=cintre');
	await expect(racine(page)).toHaveAttribute('data-apercu-arche', 'cintre');
	// on en sort
	await page.goto(JOUR + '&apercu=non');
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await expect(racine(page)).not.toHaveAttribute('data-apercu');
});

test('en direction grecque, l’aperçu ne fait rien', async ({ page }) => {
	await ouvrir(page, JOUR + '&apercu=fb', 'grecque', 'jour');
	await expect(racine(page)).toHaveAttribute('data-da', 'grecque');
	await expect(racine(page)).not.toHaveAttribute('data-apercu');
	expect(await reglages(page)).toEqual(['grecque', 'jour']);
});
