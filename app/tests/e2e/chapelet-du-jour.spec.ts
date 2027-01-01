/**
 * Réglage « Méditer selon le temps et le jour » (docs/conception/CHAPELET_DU_JOUR_2026-12-31.md) : éteint au départ ; allumé,
 * le texte du jour se lit avant la dizaine, sur la page et grain à grain ; éteint de nouveau, la page revient.
 */
import { expect, test } from '@playwright/test';

const CHAPELET = '/pratique/prog%3Achapelet';
const CASE = 'Méditer selon le temps et le jour';

test('juin : éteint au départ, puis le Sacré-Cœur avant chaque dizaine, et son offrande à la place de celle de Montfort', async ({
	page
}) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(String(e)));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.clock.setFixedTime(new Date('2027-06-04T09:00:00+02:00'));
	await page.goto(CHAPELET);
	const reglage = page.getByLabel(CASE);
	await expect(reglage).not.toBeChecked();
	await expect(page.locator('.meditation')).toHaveCount(0);
	await expect(page.locator('.dizaine .fruit')).toHaveCount(5);
	const avant = await page.locator('.dizaine').allInnerTexts();

	await reglage.check();
	await expect(page.locator('.meditation')).toHaveCount(5);
	await expect(page.locator('.dizaine .fruit')).toHaveCount(0);
	const d = page.locator('.dizaine').nth(4);
	await expect(d).toContainText('Nous vous offrons, Seigneur Jésus, cette cinquième dizaine');
	await expect(d).toContainText('Le Cœur de Jésus, ouvert par la lance.');
	await expect(d).not.toContainText('non écrit pour le chapelet');
	await expect(d).toContainText('Notre Père');
	const tout = d.getByRole('button', { name: 'Lire tout le texte' });
	await expect(tout).toHaveAttribute('aria-expanded', 'false');
	await tout.click();
	await expect(d.getByRole('button', { name: 'Replier le texte' })).toBeVisible();
	await expect(d.getByText('Le Cœur de Jésus, ouvert par la lance.')).toHaveCount(1);

	// grain à grain : le texte du jour est là, et l'ouvrir n'avance pas le chapelet
	await page.getByRole('button', { name: /grain à grain/ }).click();
	const grains = page.locator('dialog.grains');
	await expect(grains.locator('.meditation')).toContainText('notre caution');
	await expect(grains.getByRole('status')).toHaveText('Notre Père');
	await grains.getByRole('button', { name: 'Lire tout le texte' }).click();
	await expect(grains.getByRole('status')).toHaveText('Notre Père');
	await grains.getByRole('button', { name: 'Fermer' }).click();

	await page.reload();
	await expect(reglage).toBeChecked();
	await reglage.uncheck();
	await expect(page.locator('.meditation')).toHaveCount(0);
	expect(await page.locator('.dizaine').allInnerTexts()).toEqual(avant);
	expect(erreurs).toEqual([]);
});

test('temps de Noël : un texte non écrit pour le chapelet le dit ; les autres mystères de la semaine suivent aussi le réglage', async ({
	page
}) => {
	await page.clock.setFixedTime(new Date('2027-01-01T09:00:00+01:00'));
	await page.goto(CHAPELET);
	await page.getByLabel(CASE).check();
	await expect(page.locator('.meditation').first()).toContainText('tristesse mortelle du jardin des Olives');
	await expect(page.locator('.meditation').first()).toContainText('Texte ancien non écrit pour le chapelet.');
	await page.getByRole('link', { name: 'Mystères joyeux' }).click();
	await expect(page).toHaveURL(/voir=/);
	await expect(page.locator('.meditation')).toHaveCount(5);
});
