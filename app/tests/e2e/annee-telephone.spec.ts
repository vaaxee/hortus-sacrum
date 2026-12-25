// La vue de l'année au téléphone (audit du 24 décembre, proposition 6) : la frise rangée en semaines, la couleur du jour
// écrite, des cases que le doigt atteint, et le retour au mois d'où l'on est parti. En page large, la frise reste.
import { expect, test, type Page } from '@playwright/test';

const ANNEE = '/calendrier/annee?a=2026';
const cendres = (page: Page) => page.getByRole('link', { name: /^10 février : / });

test('au téléphone, des semaines de sept jours, la couleur du jour écrite, des cases d’au moins 44 px', async ({ page }, info) => {
	test.skip(info.project.name !== 'telephone', 'la frise reste en page large');
	await page.goto(ANNEE);
	await expect(cendres(page)).toContainText('violet');
	// le 2 février 2027 : la Purification, blanche dans un temps violet
	await expect(page.getByRole('link', { name: /^2 février : / })).toContainText('blanc');
	const mesures = await page.locator('a.jour').evaluateAll((l) =>
		l.map((a) => {
			const r = a.getBoundingClientRect();
			return { l: r.width, h: r.height, x: Math.round(r.x), jour: new Date(a.getAttribute('href')!.slice(-10) + 'T12:00:00').getDay() };
		})
	);
	expect(mesures.length).toBeGreaterThan(360);
	expect(Math.min(...mesures.map((m) => m.l))).toBeGreaterThanOrEqual(44);
	expect(Math.min(...mesures.map((m) => m.h))).toBeGreaterThanOrEqual(44);
	// chaque jour de la semaine a sa colonne
	expect(new Set(mesures.map((m) => m.x)).size).toBe(7);
	expect(new Set(mesures.map((m) => `${m.x}/${m.jour}`)).size).toBe(7);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('ouvrir un jour puis revenir : la page est au même mois', async ({ page }) => {
	await page.goto(ANNEE);
	const jour = page.getByRole('link', { name: /^15 août : / });
	await jour.scrollIntoViewIfNeeded();
	await jour.click();
	await expect(page).toHaveURL(/\/\?date=2027-08-15/);
	await page.goBack();
	await expect(page).toHaveURL(/calendrier\/annee/);
	await expect(page).toHaveURL(/m=2027-08/);
	await expect(jour).toBeInViewport();
});

test('au téléphone, toucher la roue mène au mois ; en page large, au jour', async ({ page }, info) => {
	await page.goto(ANNEE);
	await page.getByRole('button', { name: 'Roue' }).click();
	const b = (await page.locator('.roue svg').boundingBox())!;
	// à droite du centre : un quart de l'année après l'Avent, fin février
	await page.locator('.roue svg').click({ position: { x: b.width * 0.9, y: b.height / 2 } });
	if (info.project.name === 'telephone') await expect(cendres(page)).toBeInViewport();
	else await expect(page).toHaveURL(/\/\?date=2027-0[23]-/);
});

test('en page large, la frise reste sur une ligne par mois', async ({ page }, info) => {
	test.skip(info.project.name === 'telephone', 'page large');
	await page.goto(ANNEE);
	await expect(cendres(page)).toBeVisible();
	const y = await page
		.locator('section.mois')
		.nth(3)
		.locator('a.jour')
		.evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().y)));
	expect(new Set(y).size).toBe(1);
	await expect(page.locator('.jour .couleur').first()).toBeHidden();
	await expect(page.locator('.sauts')).toBeHidden();
});
