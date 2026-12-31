// Le chapelet grain à grain (lib/chapelet.ts, ChapeletGrains.svelte) : chaque toucher avance d'un grain, le compte se garde,
// les textes sont ceux de la page, et la page reprend après les cinq dizaines.
import { expect, test, type Page } from '@playwright/test';

const CHAPELET = '/pratique/prog%3Achapelet?date=2026-12-24';
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
async function ouvrir(page: Page, nom = 'Dire les dizaines grain à grain') {
	await page.getByRole('button', { name: nom }).click({ timeout: 60_000 });
	return page.getByRole('dialog', { name: /grain à grain/ });
}
const toucher = async (page: Page, fois: number) => {
	for (let i = 0; i < fois; i++) await page.locator('.tour').click();
};

test('un grain par toucher, l’offrande de la page, et le compte gardé', async ({ page }, info) => {
	const erreurs = surveiller(page);
	await page.goto(CHAPELET);
	await expect(page.locator('.dizaine').first()).toBeVisible({ timeout: 60_000 });
	const offrande = "cette première dizaine en l'honneur de votre Incarnation";
	await expect(page.locator('main .lecture p', { hasText: offrande })).toHaveCount(1);
	const d = await ouvrir(page);
	const compte = d.getByRole('status');
	await expect(compte).toHaveText('Notre Père');
	await expect(d.locator('.texte')).toContainText(offrande);
	await expect(d.locator('.texte')).toContainText('l’Humilité'); // le fruit, sous le titre
	await toucher(page, 3);
	await expect(compte).toHaveText('Je vous salue · 3 sur 10');
	await expect(d.locator('.grain.passe')).toHaveCount(3);
	await d.getByRole('button', { name: 'Un grain en arrière' }).click();
	await expect(compte).toHaveText('Je vous salue · 2 sur 10');

	if (info.project.name === 'telephone') {
		expect(await d.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
		await expect(d.locator('.texte')).toBeInViewport({ ratio: 1 });
	}
	// le bouton retour du téléphone ferme, sans quitter la page ; le compte reste, même après un rechargement
	await page.goBack();
	await expect(d).toHaveCount(0);
	await expect(page.locator('h1')).toHaveText('Chapelet');
	await page.reload();
	await ouvrir(page, 'Reprendre grain à grain');
	await expect(compte).toHaveText('Je vous salue · 2 sur 10');

	// dix Je vous salue, puis la fin de la dizaine, puis le mystère suivant et son image
	await toucher(page, 9);
	await expect(compte).toHaveText('Gloire soit au Père');
	await expect(d.locator('.texte')).toContainText("Grâce du Mystère de l'Incarnation");
	await expect(d.locator('.texte')).toContainText('qu’un abîme d’humilité attire en moi');
	await expect(d.locator('.texte')).not.toContainText('Fruit du');
	await toucher(page, 1);
	await expect(compte).toHaveText('Notre Père');
	await expect(d.locator('h2')).toHaveText(/La Visitation/);
	await expect(d.locator('.niche img.vu')).toHaveCount(1);
	await expect(d.locator('.niche img').nth(1)).toHaveClass(/vu/);
	await page.keyboard.press('Escape');
	await expect(d).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('les cinq dizaines dites, la page reprend à la prière qui suit', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto(CHAPELET);
	const d = await ouvrir(page);
	await page.locator('.tour').evaluate((b: HTMLElement) => {
		for (let i = 0; i < 70; i++) b.click();
	});
	await expect(d.getByRole('status')).toHaveText('Les cinq dizaines sont dites');
	await expect(d.locator('.grain.passe')).toHaveCount(55);
	const suite = d.getByRole('button', { name: 'Continuer la prière' });
	await expect(suite).toBeInViewport({ ratio: 1 });
	await suite.click();
	await expect(d).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Dieu seul' })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Dire les dizaines grain à grain' })).toBeAttached();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('mouvement réduit : les mêmes états, sans transition', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(CHAPELET);
	const d = await ouvrir(page);
	await toucher(page, 2);
	await expect(d.getByRole('status')).toHaveText('Je vous salue · 2 sur 10');
	for (const s of ['.anneau', '.dit', '.grain >> nth=0', '.niche img >> nth=0'])
		expect(await d.locator(s).evaluate((e) => getComputedStyle(e).transitionDuration)).toBe('0s');
});

test('petite couronne : douze étoiles, la louange de chaque Je vous salue, puis la prière qui suit', async ({ page }, info) => {
	const erreurs = surveiller(page);
	await page.goto('/pratique/prog%3Apetite-couronne?date=2026-12-24');
	const d = await ouvrir(page, 'Dire la couronne grain à grain');
	const compte = d.getByRole('status');
	await expect(compte).toHaveText('Notre Père');
	await expect(d.locator('path.grain, .grain path, .etoile')).toHaveCount(12);
	await toucher(page, 1);
	await expect(compte).toHaveText('Je vous salue · 1 sur 4');
	const premiere = await d.locator('.texte').textContent();
	await toucher(page, 1);
	await expect(compte).toHaveText('Je vous salue · 2 sur 4');
	expect(await d.locator('.texte').textContent()).not.toBe(premiere);
	if (info.project.name === 'telephone') {
		expect(await d.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
		await expect(d.locator('.texte')).toBeInViewport({ ratio: 1 });
	}
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-petite-grains.png` });
	await page.locator('.tour').evaluate((b: HTMLElement) => {
		for (let i = 0; i < 20; i++) b.click();
	});
	const suite = d.getByRole('button', { name: 'Continuer la prière' });
	await expect(suite).toBeInViewport({ ratio: 1 });
	await suite.click();
	await expect(d).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
