// Les bréviaires enluminés : une grande œuvre ouvre l'heure, une miniature par partie présente (hymne, psaumes, leçons,
// cantique, oraison), créditées, sans saut de page. Le choix des œuvres est vérifié sur toute l'année par
// src/lib/office/enluminures.test.ts et src/lib/illustrations.test.ts. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const url = (b: string, jour = '2027-05-12') => `/lecture/office?date=${jour}&breviaire=${b}`;
// au livre ouvert, l'œuvre qui ouvre l'heure est sur la page de gauche ; sinon en tête du texte : une seule des deux se voit
const ouverture = (page: Page) => page.locator('.face .illustration, .ouvre .illustration').filter({ visible: true });
const credit = (page: Page) => ouverture(page).locator('figcaption');
const heure = (page: Page, nom: string) => page.getByRole('tab', { name: nom, exact: true }).click();
async function ouvrir(page: Page, b: string) {
	await page.goto(url(b));
	await expect(page.locator('.heures [role=tab]').first()).toBeVisible({ timeout: 60_000 });
	await expect(ouverture(page).locator('img')).toBeVisible({ timeout: 60_000 });
}

test.beforeEach(({ page }) =>
	page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('breviaire-francais', '0');
	})
);

test('chaque heure s’ouvre sur sa scène, une seule fois, avec son crédit', async ({ page }) => {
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
		await expect(ouverture(page)).toHaveCount(1);
	}
	await page.getByRole('button', { name: 'Petit bréviaire du Sacré-Cœur' }).click();
	await heure(page, 'None');
	await expect(credit(page)).toContainText('Crucifixion');
});

test('une miniature par partie de l’heure, toutes différentes et créditées', async ({ page }) => {
	for (const [b, h, parties] of [
		['parvum', 'Laudes', ['psaumes', 'lecons', 'hymne', 'cantique', 'oraison']],
		['romain', 'Sexte', ['hymne', 'psaumes', 'lecons', 'oraison']],
		['sacre-coeur', 'Sexte', ['hymne', 'oraison']]
	] as const) {
		await ouvrir(page, b);
		await heure(page, h);
		const miniatures = page.locator('.lecture .miniature');
		await expect(miniatures, b).toHaveCount(parties.length);
		for (const p of parties) await expect(page.locator(`.miniature.${p} img`), `${b} ${p}`).toHaveCount(1);
		await expect(page.locator('.colophon li'), b).toHaveCount(parties.length);
		const fichiers = await miniatures.locator('img').evaluateAll((l) => l.map((i) => i.getAttribute('src')));
		expect(new Set(fichiers).size, b).toBe(parties.length);
		for (let i = 0; i < parties.length; i++) {
			await miniatures.nth(i).scrollIntoViewIfNeeded();
			await expect
				.poll(
					() =>
						miniatures
							.nth(i)
							.locator('img')
							.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth),
					{ timeout: 20_000 }
				)
				.toBeGreaterThan(0);
		}
		// le texte garde la largeur de l'écran
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	}
});

test('grande et lisible : l’ouverture se remarque, le texte garde sa place à côté des miniatures', async ({ page }, info) => {
	test.skip(info.project.name !== 'telephone', 'téléphone');
	await ouvrir(page, 'romain');
	await heure(page, 'Laudes');
	const l = page.viewportSize()!.width;
	expect((await ouverture(page).boundingBox())!.width).toBeGreaterThan(l * 0.55);
	for (const m of await page.locator('.miniature:not(.cantique)').all()) expect((await m.boundingBox())!.width).toBeLessThan(l * 0.45);
});

test('rien ne bouge au chargement des œuvres', async ({ page }) => {
	let laisser = () => {};
	const attente = new Promise<void>((r) => (laisser = r));
	await page.route(/\/(illustrations|oeuvres)\/.*\.webp/, async (r) => {
		await attente;
		await r.continue();
	});
	await page.goto(url('parvum'));
	await expect(page.locator('.colophon')).toBeAttached({ timeout: 60_000 });
	// la page glisse un peu pendant son fondu d'entrée : on mesure une fois posée, polices chargées
	const haut = () =>
		page.locator('.colophon').evaluate(async (e) => {
			await document.fonts.ready;
			await Promise.all((e.closest('main')?.getAnimations() ?? []).map((a) => a.finished));
			return Math.round(e.getBoundingClientRect().top + scrollY);
		});
	const avant = await haut();
	laisser();
	for (const m of await page.locator('.miniature').all()) await m.scrollIntoViewIfNeeded();
	await expect
		.poll(() => page.locator('.miniature img').evaluateAll((l) => l.every((i) => (i as HTMLImageElement).naturalWidth > 0)), {
			timeout: 20_000
		})
		.toBe(true);
	expect(Math.abs((await haut()) - avant)).toBeLessThanOrEqual(1);
});

test('mode église et impression : l’office sans image', async ({ page }) => {
	await ouvrir(page, 'sacre-coeur');
	const vues = page.locator('.illustration img, .colophon').filter({ visible: true });
	await page.emulateMedia({ media: 'print' });
	await expect(vues).toHaveCount(0);
	await page.emulateMedia({ media: 'screen' });
	await expect(vues).not.toHaveCount(0);
	await page.locator('.mode-eglise').click();
	await expect(vues).toHaveCount(0);
	await expect(page.locator('.texte-heure')).toBeVisible();
});
