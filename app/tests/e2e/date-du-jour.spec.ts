// L'app laissée ouverte change de jour (src/lib/jour.ts), sur une horloge simulée : au retour le matin, à minuit pour la
// liste, mais pas sous les yeux de qui dit la prière du soir. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const SOIR = '/pratique/' + encodeURIComponent('prog:priere-du-soir');

async function ouvrir(page: Page, chemin: string, quand: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.install({ time: new Date(quand) });
	await page.goto(chemin);
	await expect(page.locator('main')).toBeVisible();
}
/** L'app quitte l'écran, puis revient plus tard ; le téléphone a suspendu les minuteries entre-temps. */
async function visibilite(page: Page, etat: 'hidden' | 'visible') {
	await page.evaluate((v) => {
		Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
		document.dispatchEvent(new Event('visibilitychange'));
	}, etat);
}
async function revenir(page: Page, quand: string) {
	await visibilite(page, 'hidden');
	await page.clock.setSystemTime(new Date(quand));
	await visibilite(page, 'visible');
}
const coches = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<{ date: string; elementId: string }[]>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const r = o.result.transaction('coches').objectStore('coches').getAll();
					r.onsuccess = () => {
						o.result.close();
						ok(r.result);
					};
				};
			})
	);
const datesCochees = async (page: Page, id: string) => (await coches(page)).filter((c) => c.elementId === id).map((c) => c.date);

test('laissée ouverte la nuit, la liste est au jour nouveau le matin et y enregistre les coches', async ({ page }) => {
	await ouvrir(page, '/', '2026-12-26T21:50:00+01:00');
	await expect(page.locator('.jour .date')).toContainText('26 décembre');
	await revenir(page, '2026-12-27T07:20:00+01:00');
	await expect(page.locator('.jour .date')).toContainText('27 décembre');
	await page.locator('#ligne-prog\\:chapelet').getByRole('checkbox').or(page.locator('#ligne-prog\\:chapelet button')).first().click();
	await expect.poll(() => datesCochees(page, 'prog:chapelet')).toEqual(['2026-12-27']);
});

test('la liste passe au lendemain à minuit, l’app étant sous les yeux', async ({ page }) => {
	await ouvrir(page, '/', '2026-12-26T23:58:00+01:00');
	await expect(page.locator('.jour .date')).toContainText('26 décembre');
	await page.clock.runFor(150_000);
	await expect(page.locator('.jour .date')).toContainText('27 décembre');
});

test('une page de pratique ouverte la veille est au jour nouveau au retour du matin', async ({ page }) => {
	await ouvrir(page, SOIR, '2026-12-26T21:50:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	await revenir(page, '2026-12-27T07:20:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('27 décembre');
});

test('à minuit en pleine prière : la page, la place et la coche restent au jour commencé, jusqu’au matin', async ({ page }) => {
	await ouvrir(page, '/', '2026-12-26T23:50:00+01:00');
	await page.locator('#ligne-prog\\:priere-du-soir a.titre').click();
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	await expect(page.locator('.fait')).toBeVisible();
	await page.evaluate(() => window.scrollTo(0, 900));
	const place = await page.evaluate(() => window.scrollY);
	expect(place).toBeGreaterThan(300);
	await page.clock.runFor(15 * 60_000);
	// l'écran s'éteint un moment, après minuit
	await revenir(page, '2026-12-27T00:20:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	expect(Math.abs((await page.evaluate(() => window.scrollY)) - place)).toBeLessThan(5);
	// une prière ouverte à part, puis retour : toujours la même soirée
	await page.locator('.priere .seule a').first().click();
	await expect(page).toHaveURL(/\/prieres\//);
	await page.goBack();
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	// l'app rechargée (téléphone à court de mémoire) : de même
	await page.reload();
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');

	await page.locator('.fait').getByRole('checkbox').click();
	await expect(page).toHaveURL(/\?date=2026-12-26#ligne-/);
	await expect(page.locator('.jour .date')).toContainText('26 décembre');
	await expect(page.getByRole('link', { name: 'Revenir à aujourd’hui' })).toBeVisible();
	expect(await datesCochees(page, 'prog:priere-du-soir')).toEqual(['2026-12-26']);
	// le lendemain matin, cette date posée par l'app ne retient personne à la veille
	await revenir(page, '2026-12-27T07:20:00+01:00');
	await expect(page.locator('.jour .date')).toContainText('27 décembre');
	expect(new URL(page.url()).search).toBe('');
});

test('une page de prière ouverte après minuit est du jour nouveau', async ({ page }) => {
	await ouvrir(page, SOIR, '2026-12-26T23:55:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	await page.clock.runFor(10 * 60_000);
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	await page.getByRole('link', { name: 'Aujourd’hui' }).filter({ visible: true }).first().click();
	await page.getByRole('link', { name: 'Revenir à aujourd’hui' }).or(page.locator('.jour .date')).first().waitFor();
	await page.goto('/');
	await page.locator('#ligne-prog\\:priere-du-soir a.titre').click();
	await expect(page.locator('.tete-page .etiquette')).toContainText('27 décembre');
});

test('une date choisie dans l’adresse ne bouge ni à minuit ni au matin', async ({ page }) => {
	for (const [chemin, ou] of [
		['/?date=2026-12-24', '.jour .date'],
		[`${SOIR}?date=2026-12-24`, '.tete-page .etiquette']
	]) {
		await ouvrir(page, chemin, '2026-12-26T23:58:00+01:00');
		await expect(page.locator(ou)).toContainText('24 décembre');
		await page.clock.runFor(150_000);
		await expect(page.locator(ou)).toContainText('24 décembre');
		await revenir(page, '2026-12-27T07:20:00+01:00');
		await expect(page.locator(ou)).toContainText('24 décembre');
	}
});

test('ouverte par un rappel la veille, l’app est au jour nouveau le matin', async ({ page }) => {
	await ouvrir(page, `${SOIR}?date=2026-12-26&rappel=1`, '2026-12-26T21:00:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('26 décembre');
	await revenir(page, '2026-12-27T07:20:00+01:00');
	await expect(page.locator('.tete-page .etiquette')).toContainText('27 décembre');
});

test('un geste ne recalcule rien tant que le jour ne change pas', async ({ page }) => {
	await ouvrir(page, '/', '2026-12-26T12:00:00+01:00');
	const jaculatoire = page.locator('.jac-texte');
	await expect(jaculatoire).toBeVisible();
	await jaculatoire.evaluate((e) => (e.dataset.meme = 'oui'));
	await page.locator('.jour .date').dispatchEvent('pointerdown');
	await page.keyboard.press('Shift');
	await expect(jaculatoire).toHaveAttribute('data-meme', 'oui');
});
