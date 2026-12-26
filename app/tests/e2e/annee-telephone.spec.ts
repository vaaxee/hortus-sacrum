// La vue de l'année au téléphone (audit du 24 décembre, proposition 6 ; clarté, demande du 26 décembre) : la frise rangée en semaines, la couleur du jour
// écrite, des cases que le doigt atteint, et le retour au mois d'où l'on est parti. En page large, la frise reste.
import { expect, test, type Page } from '@playwright/test';

const ANNEE = '/calendrier/annee?a=2026';
const cendres = (page: Page) => page.getByRole('link', { name: /^10 février : / });

test('au téléphone, des semaines de sept jours, la couleur du jour écrite quand on la demande, des cases d’au moins 44 px', async ({
	page
}, info) => {
	test.skip(info.project.name !== 'telephone', 'la frise reste en page large');
	await page.goto(ANNEE);
	// d'abord la couleur du temps ; celle du jour, écrite, au choix, et le choix est gardé
	await expect(page.locator('.jour .couleur')).toHaveCount(0);
	await page.getByRole('group', { name: 'Couleur des cases' }).getByRole('button', { name: 'jour' }).click();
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
	// chaque dévotion a sa ligne, nommée ; aucun texte sous 12 px
	await expect(page.locator('section.mois').nth(3).locator('.pistes a').first()).toBeVisible();
});

test('où l’on en est : le jour, son temps, et un bouton qui mène à sa case', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-02-10T09:00:00+01:00'));
	await page.goto('/calendrier/annee');
	const ici = page.getByRole('region', { name: 'Aujourd’hui' });
	await expect(ici).toContainText('mercredi 10 février');
	await expect(ici).toContainText('Temps de la Septuagésime, jusqu’au 13 février.');
	await expect(ici).toContainText('Prochaine fête de 1re classe : S. Joseph');
	await ici.getByRole('button', { name: 'Voir ce jour dans l’année' }).click();
	await expect(cendres(page)).toBeInViewport();
	await expect(cendres(page)).toBeFocused();
	await expect(cendres(page)).toHaveAttribute('aria-current', 'date');
	await expect(cendres(page)).toHaveAccessibleName(/violet, jeûne et abstinence/);
	// les flèches : le lendemain, puis une semaine plus tard, d'un mois à l'autre
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('link', { name: /^11 février : / })).toBeFocused();
	for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('link', { name: /^4 mars : / })).toBeFocused();
});

test('les fêtes sont nommées par rang, chaque mois nomme son temps, rien sous 12 px', async ({ page }) => {
	await page.goto(ANNEE);
	const mars = page.locator('#m-2027-03');
	await expect(mars.getByRole('list', { name: 'Fêtes de 1re classe' })).toContainText('28 Dimanche de Pâques');
	await expect(mars).toContainText('29 – 31 Octave de Pâques');
	await expect(mars.locator('.bande')).toContainText('Temps pascal');
	await expect(page.locator('#m-2027-02 .deuxieme')).toContainText('Purification');
	const petits = await page.locator('main').evaluate((m) =>
		[...m.querySelectorAll('*')]
			.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && e.getClientRects().length)
			.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12)
			.map((e) => `${e.className} ${getComputedStyle(e).fontSize}`)
	);
	expect([...new Set(petits)]).toEqual([]);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('une année passée ou à venir ramène à l’année en cours', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-02-10T09:00:00+01:00'));
	await page.goto('/calendrier/annee?a=2028');
	await expect(page.locator('section.mois').first()).toBeVisible();
	await page.getByRole('link', { name: 'Revenir à l’année en cours' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('2026-2027');
});
