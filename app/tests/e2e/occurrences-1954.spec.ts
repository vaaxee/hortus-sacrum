import { expect, test } from '@playwright/test';

/** Occurrences rares (engine/tests/test_occurrences_1954.py) : le nom du jour et son Introït à l'écran. */
for (const [date, office, introit] of [
	['2029-03-25', 'Dimanche des Rameaux', 'Dómine, ne longe'],
	['2029-04-09', 'Annonciation de la Bienheureuse Vierge Marie', 'Vultum tuum'],
	['2030-12-09', '2e jour dans l’octave de l’Immaculée Conception', 'Gaudens gaudébo'],
	['2030-12-30', '6e jour dans l’octave de Noël', 'Puer natus est nobis'],
	['2031-11-03', 'Commémoraison de tous les fidèles défunts', 'Réquiem ætérnam']
]) {
	test(`${date} : ${office}`, async ({ page }) => {
		const erreurs: string[] = [];
		page.on('pageerror', (e) => erreurs.push(e.message));
		await page.goto(`/?date=${date}`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(office, { timeout: 45_000 });
		await expect(page.locator('details.introit')).toContainText(introit);
		expect(erreurs).toEqual([]);
	});
}
