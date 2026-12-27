// L'ouverture du jour (Accueil.svelte) : elle se joue une fois par jour, un toucher l'achève, « Entrer au jardin » répond tout de
// suite, et rien ne bouge si l'appareil demande moins de mouvement.
import { expect, test, type Page } from '@playwright/test';

const arrivee = async (page: Page, quand = '2026-12-24T09:00:00') => {
	await page.clock.setFixedTime(new Date(quand));
	await page.goto('/');
	const accueil = page.getByRole('dialog', { name: 'Accueil' });
	// app neuve : les questions de la première ouverture se proposent une fois ; « Plus tard » ouvre l'app comme chaque jour
	const plusTard = page.getByRole('dialog', { name: 'Première ouverture' }).getByRole('button', { name: 'Plus tard' });
	await expect(accueil.or(plusTard)).toBeVisible({ timeout: 60_000 });
	if (await plusTard.isVisible()) await plusTard.click();
	await expect(accueil).toBeVisible();
	return accueil;
};
/** Ouvre une seconde fois l'app, le même appareil : nouvelle session d'onglet, mêmes réglages. */
const rouvrir = async (page: Page) => {
	await page.evaluate(() => sessionStorage.clear());
	// l'ancienne page fermée avant de changer d'heure : sinon elle passerait elle-même au lendemain
	await page.goto('about:blank');
};

test('le jour se lève une fois, puis l’écran paraît complet', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	const accueil = await arrivee(page);
	await expect(accueil).toHaveClass(/leve/);
	await expect(accueil).not.toHaveClass(/leve/, { timeout: 10_000 });
	// le lever fini, l'écran ne reparaît pas en fondu
	expect(await accueil.evaluate((e) => e.getAnimations().length)).toBe(0);
	await expect(accueil.locator('.fete')).toHaveText(/Vigile de la Nativité/i);
	await expect(accueil.locator('.fete')).toHaveCSS('opacity', '1');
	await expect(accueil.locator('.nuit')).toHaveCount(0);
	if (info.project.name === 'telephone')
		await expect(accueil.getByRole('button', { name: 'Entrer au jardin' })).toBeInViewport({ ratio: 1 });
	expect(await accueil.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);

	await rouvrir(page);
	await expect(await arrivee(page)).not.toHaveClass(/leve/);
	await rouvrir(page);
	await expect(await arrivee(page, '2026-12-25T09:00:00')).toHaveClass(/leve/);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('un toucher montre tout ; « Entrer au jardin » n’attend pas', async ({ page }) => {
	const accueil = await arrivee(page);
	await accueil.locator('.nom').dispatchEvent('pointerdown');
	await expect(accueil).not.toHaveClass(/leve/, { timeout: 300 });
	await expect(accueil.locator('.introit')).toHaveCSS('opacity', '1');

	await rouvrir(page);
	await arrivee(page, '2026-12-25T09:00:00');
	await page.getByRole('button', { name: 'Entrer au jardin' }).click();
	await expect(accueil).toHaveCount(0);
	await expect(page.locator('.liste a.titre').first()).toBeVisible();
});

test('mouvement réduit : l’écran est complet d’emblée', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const accueil = await arrivee(page);
	await expect(accueil).not.toHaveClass(/leve/);
	await expect(accueil.locator('.nuit')).toHaveCount(0);
	expect(await accueil.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
});
