// Dimanche dans l'octave de Noël dit le 30 décembre : rang « semi-double » et note sous le titre, avec sa source. Le calcul
// est vérifié sur toutes les années livrées par src/lib/calendrier.test.ts.
import { expect, test, type Page } from '@playwright/test';

const OFFICE = 'Dimanche dans l’octave de Noël';
const NOTE =
	'Le dimanche 27 décembre est pris par une fête double de 2e classe (S. Jean, Apôtre et Évangéliste) : l’office du dimanche dans l’octave de Noël se dit le 30 décembre.';
const ecouter = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};
const tient = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

for (const da of ['latine', 'grecque']) {
	test(`mercredi 30 décembre 2026, ${da} : semi-double, la note et sa source sous le titre`, async ({ page }) => {
		const erreurs = ecouter(page);
		await page.addInitScript((d) => localStorage.setItem('hs-da', d), da);
		await page.goto('/?date=2026-12-30');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(OFFICE, { timeout: 45_000 });
		await expect(page.locator('.rang')).toHaveText('semi-double · blanc');
		await expect(page.locator('.report')).toContainText(NOTE);
		await expect(page.locator('.report')).toContainText('Additiones, tit. IV, n. 2');
		expect(await tient(page)).toBe(true);

		await page.goto('/saint?date=2026-12-30');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(OFFICE, { timeout: 45_000 });
		await expect(page.locator('.usage')).toHaveText('semi-dbl');
		await expect(page.locator('.report')).toContainText(NOTE);
		expect(await tient(page)).toBe(true);
		expect(erreurs).toEqual([]);
	});
}

test('vues Mois et Semaine : le même rang et la même note', async ({ page }) => {
	const erreurs = ecouter(page);
	for (const vue of ['/calendrier?m=2026-12', '/calendrier/semaine?d=2026-12-30']) {
		await page.goto(vue);
		const ligne = page.locator('.ordo tr', { hasText: OFFICE });
		await expect(ligne.locator('.r')).toHaveText('semi-double · blanc', { timeout: 45_000 });
		await expect(ligne).toContainText(NOTE);
		await expect(page.getByText('se dit le 30 décembre')).toHaveCount(1);
		expect(await tient(page)).toBe(true);
	}
	expect(erreurs).toEqual([]);
});

test('un vrai dimanche et un dimanche anticipé : pas de note ; le rang suit le jour', async ({ page }) => {
	for (const [date, rang] of [
		['2029-12-30', 'dimanche · blanc'],
		['2027-01-23', 'semi-double · vert'],
		['2026-12-27', 'double de 2e classe · blanc']
	]) {
		await page.goto(`/?date=${date}`);
		await expect(page.locator('.rang')).toHaveText(rang, { timeout: 45_000 });
		await expect(page.locator('.report')).toHaveCount(0);
	}
});
