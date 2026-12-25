// Petits gestes : le jour qui tourne, le cierge du mode église, la carte de communion qui se referme, le filet d'or du moment
// achevé. Chacun se joue une fois, ne retient rien, et disparaît avec le mouvement réduit.
import { expect, test, type Page } from '@playwright/test';

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
/** Note le genre de chaque transition de vue (« lendemain », « cierge »…) et si elle a été jouée. */
async function preparer(page: Page) {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		const w = window as unknown as { vues: string[] };
		w.vues = [];
		const d = Document.prototype;
		const vraie = d.startViewTransition;
		d.startViewTransition = function (this: Document, f: () => void) {
			const { deploie, cierge } = document.documentElement.dataset;
			const vt = vraie.call(this, f);
			vt.ready.then(
				() => w.vues.push(cierge === undefined ? deploie! : 'cierge'),
				() => w.vues.push('passée')
			);
			return vt;
		} as typeof vraie;
	});
}
const vues = (page: Page) => page.evaluate(() => (window as unknown as { vues: string[] }).vues);
const liste = async (page: Page) => {
	await page.goto('/?date=2026-12-24');
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
};
const orCourt = (page: Page) =>
	page.evaluate(() => document.getAnimations().filter((a) => /dorer/.test((a as CSSAnimation).animationName ?? '')).length);

test('le jour tourne dans le sens du temps', async ({ page }) => {
	const erreurs = surveiller(page);
	await preparer(page);
	await liste(page);
	await page.getByRole('link', { name: 'Jour suivant' }).click();
	await expect(page.locator('main[data-prete="2026-12-25"] h1')).toBeVisible();
	await expect.poll(() => vues(page)).toEqual(['lendemain']);
	await page.getByRole('link', { name: 'Jour précédent' }).click();
	await expect(page.locator('main[data-prete="2026-12-24"] h1')).toBeVisible();
	await expect.poll(() => vues(page)).toEqual(['lendemain', 'veille']);
	await expect(page.locator('html')).not.toHaveAttribute('data-deploie');
	// deux touchers de suite : on arrive au bon jour
	await page.getByRole('link', { name: 'Jour suivant' }).click();
	await page.getByRole('link', { name: 'Jour suivant' }).click();
	await expect(page.locator('main[data-prete="2026-12-26"] h1')).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('le cierge s’allume en fondu et la page garde le mode', async ({ page }) => {
	const erreurs = surveiller(page);
	await preparer(page);
	await page.goto('/pratique/prog%3Apriere-du-matin?date=2026-12-24');
	const cierge = page.getByRole('button', { name: 'Mode église' });
	await expect(page.locator('section.priere').first()).toBeVisible({ timeout: 60_000 });
	const flamme = cierge.locator('svg > path').first();
	await expect(flamme).toHaveCSS('fill', 'none');
	await cierge.click();
	await expect(page.locator('html')).toHaveAttribute('data-eglise', '');
	await expect(flamme).not.toHaveCSS('fill', 'none');
	await expect.poll(() => vues(page)).toEqual(['cierge']);
	await expect(page.locator('html')).not.toHaveAttribute('data-cierge');
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('la carte de communion se referme, par le bouton et par le retour du téléphone', async ({ page }) => {
	const erreurs = surveiller(page);
	await preparer(page);
	await liste(page);
	const carte = page.locator('dialog.carte-communion');
	for (const fermer of [() => carte.getByRole('button', { name: 'Fermer' }).click(), () => page.goBack()]) {
		await page.getByRole('button', { name: 'Communion', exact: true }).click();
		await carte.locator('.ouvrir').click();
		await expect(carte.locator('.vantaux')).toHaveCSS('visibility', 'hidden');
		await fermer();
		await expect(carte).toHaveClass(/se-ferme/);
		await expect(carte.locator('.vantaux')).toHaveCSS('visibility', 'visible');
		await expect(carte).toHaveCount(0);
	}
	await expect(page.locator('main h1')).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('un moment achevé se dore quand on coche sa dernière ligne, pas à la réouverture', async ({ page }) => {
	const erreurs = surveiller(page);
	await preparer(page);
	await liste(page);
	const soir = page.locator('.tete', { hasText: 'Soir' });
	const cases = soir.locator('xpath=following-sibling::ul[1]').getByRole('checkbox');
	const n = await cases.count();
	for (let i = 0; i < n; i++) {
		await expect(soir).not.toHaveClass(/acheve/);
		while ((await cases.nth(i).getAttribute('aria-checked')) !== 'true') {
			await cases.nth(i).click();
			await page.waitForTimeout(150);
		}
	}
	await expect(soir).toHaveClass(/acheve/);
	expect(await orCourt(page)).toBeGreaterThan(0);
	await page.reload();
	await expect(soir).toHaveClass(/acheve/, { timeout: 60_000 });
	expect(await orCourt(page)).toBe(0);
	await expect(soir.locator('.filet-moment span').first()).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('mouvement réduit : tout change d’un coup', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await preparer(page);
	await liste(page);
	await page.getByRole('link', { name: 'Jour suivant' }).click();
	await expect(page.locator('main[data-prete="2026-12-25"] h1')).toBeVisible();
	const carte = page.locator('dialog.carte-communion');
	await page.getByRole('button', { name: 'Communion', exact: true }).click();
	await carte.locator('.ouvrir').click();
	await carte.getByRole('button', { name: 'Fermer' }).click();
	await expect(carte).toHaveCount(0, { timeout: 400 });
	await page.goto('/pratique/prog%3Apriere-du-matin?date=2026-12-24');
	await page.getByRole('button', { name: 'Mode église' }).click({ timeout: 60_000 });
	await expect(page.locator('html')).toHaveAttribute('data-eglise', '');
	expect(await vues(page)).toEqual([]);
});
