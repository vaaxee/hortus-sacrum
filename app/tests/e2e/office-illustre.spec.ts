// L'office à la manière des livres d'heures : une œuvre par heure, une seule à l'écran, créditée ; au téléphone, elle tient à
// côté des bréviaires et l'office reste tout proche, sans saut de page. Le choix de l'œuvre est vérifié sur toutes les années
// par src/lib/illustrations.test.ts. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const url = (b: string, jour = '2027-05-12') => `/lecture/office?date=${jour}&breviaire=${b}`;
const credit = (page: Page) => page.locator('.illustration figcaption');
async function ouvrir(page: Page, b: string) {
	await page.goto(url(b));
	await expect(page.locator('.heures [role=tab]').first()).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration img')).toBeVisible({ timeout: 60_000 });
}
const heure = (page: Page, nom: string) => page.getByRole('tab', { name: nom, exact: true }).click();

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));

test('chaque heure a sa scène, une seule œuvre à la fois, avec son crédit', async ({ page }) => {
	await ouvrir(page, 'parvum');
	for (const [h, scene] of [
		['Matines', 'Annonciation'],
		['Laudes', 'Visitation'],
		['Prime', /Nativité|bergers/],
		['Tierce', 'L’Annonce aux bergers'],
		['Sexte', /mages/i],
		['None', 'Présentation'],
		['Vêpres', 'Égypte'],
		['Complies', /Couronnement|en gloire/]
	] as const) {
		await heure(page, h);
		await expect(credit(page), h).toContainText(scene);
		await expect(page.locator('.illustration')).toHaveCount(1);
		await expect(page.locator('.illustration img')).toHaveJSProperty('complete', true);
	}
	// le Petit bréviaire du Sacré-Cœur, à la même heure, montre la Passion
	await page.getByRole('button', { name: 'Petit bréviaire du Sacré-Cœur' }).click();
	await heure(page, 'None');
	await expect(credit(page)).toContainText('Crucifixion');
	await heure(page, 'Complies');
	await expect(credit(page)).toContainText('Mise au tombeau');
});

test('la même œuvre tant qu’on reste dans l’heure, une autre au Bréviaire romain', async ({ page }) => {
	await ouvrir(page, 'romain');
	await heure(page, 'Laudes');
	const laudes = await credit(page).textContent();
	await heure(page, 'Prime');
	await expect(credit(page)).not.toHaveText(laudes!);
	await heure(page, 'Laudes');
	await expect(credit(page)).toHaveText(laudes!);
});

test('l’office reste proche, et ne bouge ni au chargement de l’œuvre ni d’une heure à l’autre', async ({ page }, info) => {
	// les images attendent : on mesure la page avant, puis après
	let laisser = () => {};
	const attente = new Promise<void>((r) => (laisser = r));
	await page.route(/\/(illustrations|oeuvres)\/.*\.webp/, async (r) => {
		await attente;
		await r.continue();
	});
	await page.goto(url('parvum'));
	const texte = page.locator('.texte-heure');
	await expect(page.locator('.illustration img')).toBeAttached({ timeout: 60_000 });
	// la page glisse un peu pendant son fondu d'entrée : on mesure une fois posée, polices chargées
	const haut = () =>
		texte.evaluate(async (e) => {
			await document.fonts.ready;
			await Promise.all((e.closest('main')?.getAnimations() ?? []).map((a) => a.finished));
			return Math.round(e.getBoundingClientRect().top + scrollY);
		});
	const avant = await haut();
	laisser();
	await expect(page.locator('.illustration img')).toHaveJSProperty('complete', true);
	expect(await haut()).toBe(avant);
	if (info.project.name === 'telephone') {
		const b = (await page.locator('.illustration .niche').boundingBox())!;
		expect(b.height).toBeLessThan(190);
		// le début de l'heure est visible sans défiler
		expect(avant).toBeLessThan(page.viewportSize()!.height - 60);
	}
	for (const h of ['Matines', 'Sexte', 'Complies']) {
		await heure(page, h);
		await expect(credit(page)).toBeVisible();
		expect(Math.abs((await haut()) - avant), h).toBeLessThanOrEqual(1);
	}
});

test('mode église et impression : l’office sans image', async ({ page }) => {
	await ouvrir(page, 'sacre-coeur');
	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('.illustration img')).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await page.locator('.mode-eglise').click();
	await expect(page.locator('.illustration img')).toBeHidden();
	await expect(page.locator('.texte-heure')).toBeVisible();
});
