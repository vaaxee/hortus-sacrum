// Les pages de Lecture : une œuvre chacune, créditée, autre que celle d'Aujourd'hui ; au téléphone la lecture reste proche, au
// bureau le livre est ouvert. Le choix des œuvres est vérifié par src/lib/illustrations.test.ts. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const JOUR = 'date=2027-05-12';
const PAGES = [
	['spirituel', `/lecture/spirituel?${JOUR}`, '.lectures li'],
	['écriture', `/ecriture?ref=Mt%202&${JOUR}`, '.verset'],
	['somme', `/lecture/doctrine?${JOUR}`, '.texte .intitule'],
	['bibliothèque', `/recueils?${JOUR}`, '.recueils li'],
	['recueil', `/recueils?r=hamon&n=40&${JOUR}`, '.page-droite .lecture'],
	['examen', `/examen?${JOUR}`, '#suivi']
] as const;

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));
async function ouvrir(page: Page, url: string) {
	await page.goto(url);
	await expect(page.locator('.illustration img')).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('.illustration img')).toHaveJSProperty('complete', true);
}
const oeuvre = (page: Page) => page.locator('.illustration img').first().getAttribute('src');

test('chaque page montre une seule œuvre, créditée, autre que celle d’Aujourd’hui, et la lecture reste proche', async ({ page }, info) => {
	test.setTimeout(180_000);
	await page.goto(`/?${JOUR}`);
	await expect(page.locator('.illustration img').first()).toBeVisible({ timeout: 60_000 });
	const aujourdhui = await oeuvre(page);
	for (const [nom, url, lecture] of PAGES) {
		await ouvrir(page, url);
		await expect(page.locator('.illustration'), nom).toHaveCount(1);
		await expect(page.locator('.illustration figcaption a'), nom).toHaveAttribute('href', /^https:\/\//);
		expect(await oeuvre(page), nom).not.toBe(aujourdhui);
		const l = (await page.locator(lecture).first().boundingBox())!;
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), nom).toBeLessThanOrEqual(0);
		if (info.project.name === 'telephone') {
			expect((await page.locator('.illustration .niche').boundingBox())!.height, nom).toBeLessThan(190);
			expect(l.y, nom).toBeLessThan(page.viewportSize()!.height - 60);
		} else {
			const g = (await page.locator('.livre > .page-gauche').boundingBox())!;
			expect(l.x, nom).toBeGreaterThan(g.x + g.width);
		}
	}
});

test('l’œuvre suit le passage lu ; le latin en regard garde une colonne', async ({ page }) => {
	const credit = page.locator('.illustration figcaption');
	for (const [ref, titre] of [
		['Mt 2', /mages/i],
		['Mt 2, 13-15', /Égypte/],
		['Is 53', /Isaïe/],
		['Rm 8', /Romains|saint Paul/i]
	] as const) {
		await ouvrir(page, `/ecriture?ref=${encodeURIComponent(ref)}&${JOUR}`);
		await expect(credit, ref).toContainText(titre);
	}
	await page.getByRole('button', { name: 'Latin', exact: true }).click();
	await expect(page.locator('main.livre')).toHaveCount(0);
	await expect(page.locator('.illustration')).toHaveCount(1);
});

test('rien ne bouge quand l’œuvre arrive ; ni œuvre ni place en mode église et à l’impression', async ({ page }) => {
	let laisser = () => {};
	const attente = new Promise<void>((r) => (laisser = r));
	await page.route(/\/(illustrations|oeuvres)\/.*\.webp/, async (r) => {
		await attente;
		await r.continue();
	});
	await page.goto(`/ecriture?ref=Mt%205&${JOUR}`);
	await expect(page.locator('.illustration img')).toBeAttached({ timeout: 60_000 });
	const haut = () =>
		page
			.locator('.verset')
			.first()
			.evaluate(async (e) => {
				await document.fonts.ready;
				await Promise.all((e.closest('main')?.getAnimations() ?? []).map((a) => a.finished));
				return Math.round(e.getBoundingClientRect().top + scrollY);
			});
	const avant = await haut();
	laisser();
	await expect(page.locator('.illustration img')).toHaveJSProperty('complete', true);
	expect(await haut()).toBe(avant);
	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('.illustration img')).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await page.evaluate(() => document.documentElement.setAttribute('data-eglise', ''));
	await expect(page.locator('.illustration img')).toBeHidden();
});

test('le Vendredi saint, la gravure de Doré prend la place de l’image, sur la page Lecture du jour seulement', async ({ page }) => {
	const VENDREDI = 'date=2027-03-26';
	await page.goto(`/lecture?${VENDREDI}`);
	await expect(page.locator('.grand img')).toHaveAttribute('src', /mort-dore/, { timeout: 30_000 });
	await expect(page.locator('.rayon img[src*="-dore"]')).toHaveCount(1);
	await page.getByText('Les œuvres de cette page').click();
	await expect(page.locator('.oeuvres')).toContainText('Gustave Doré, 1866');
	for (const url of ['/', '/lecture/spirituel', '/saint']) {
		await ouvrir(page, `${url}?${VENDREDI}`);
		expect(await oeuvre(page), url).not.toContain('mort-dore');
	}
});
