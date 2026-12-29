// Petits défauts relevés sur l'application publiée (29 déc. 2026), vérifiés sur les écrans. Les données et les phrases le
// sont par src/lib/petits-defauts.test.ts. Aucun texte religieux n'est jugé ici.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));
const surveiller = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(`console : ${m.text()}`));
	return erreurs;
};

test('page du saint, sans leçon traduite : elle dit où sont les leçons, et y mène', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto('/saint?date=2026-12-18');
	await expect(page.getByText('Ses 3 leçons se lisent à Matines, en latin', { exact: false })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Pas de leçons propres', { exact: false })).toHaveCount(0);
	await page.getByRole('link', { name: /Matines/ }).click();
	await expect(page).toHaveURL(/\/lecture\/office\?.*heure=matines/);
	await expect(page.getByText('Léctio sancti Evangélii secúndum Lucam').first()).toBeVisible({ timeout: 60_000 });
	expect(erreurs).toEqual([]);
});

test('fiche d’une jaculatoire : ni rang de classement, ni valeur dite deux fois', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto('/prieres/' + encodeURIComponent('thesaurisons:jac-100'));
	await expect(page.locator('main h1')).toBeVisible({ timeout: 60_000 });
	const texte = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
	expect(texte).not.toMatch(/Rang \d+|\bp\. p\.|p\. n°|\(\)/);
	expect(texte).not.toMatch(/(\d+ jours) \(\1\)/);
	expect(erreurs).toEqual([]);
});

test('Martyrologe du 25 décembre : la rubrique est rendue, sans marques brutes', async ({ page }) => {
	await page.goto('/?date=2026-12-25');
	const martyrologe = page.locator('details.martyrologe');
	await page.waitForLoadState('networkidle');
	await martyrologe.locator(':scope > summary').click({ timeout: 60_000 });
	const eloge = martyrologe.locator('details.eloge', { hasText: 'Depuis la création du monde' });
	await eloge.locator('summary').click();
	await expect(eloge.locator('.rub', { hasText: 'on se met à genoux' })).toBeVisible();
	expect(await martyrologe.textContent()).not.toMatch(/\/:|:\//);
});

test('calendrier : l’abstinence de l’année est calculée, et la pastille dorée expliquée', async ({ page }) => {
	await page.goto('/calendrier/annee?date=2026-12-25');
	await expect(page.getByText('Abstinence tous les vendredis, sauf le 25 décembre', { exact: false })).toBeVisible({ timeout: 60_000 });
	const or = page.getByText('Pastille dorée : le blanc des fêtes de 1re classe.');
	await page.goto('/calendrier?m=2026-12');
	await expect(or).toBeVisible({ timeout: 60_000 });
	await page.goto('/calendrier/semaine?d=2026-12-23');
	await expect(or).toBeVisible({ timeout: 60_000 });
});

test('mode église : les rubriques à déplier s’effacent aussi', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-23');
	const volets = page.locator('main details:is(.pourquoi, .notice)');
	await expect(volets.first()).toBeVisible({ timeout: 60_000 });
	await page.getByRole('button', { name: 'Mode église' }).click();
	await expect(volets.locator('visible=true')).toHaveCount(0);
});

test('Office : le bouton dit ce qu’il fait, il ne paraît jamais enfoncé', async ({ page }) => {
	await page.goto('/lecture/office?breviaire=romain&date=2026-12-18');
	const latin = page.getByRole('button', { name: 'Latin seul' });
	const francais = page.getByRole('button', { name: 'Psaumes en français' });
	await expect(latin.or(francais)).toBeVisible({ timeout: 60_000 });
	if (await francais.isVisible()) await francais.click();
	await expect(latin).toBeVisible();
	expect(await latin.getAttribute('aria-pressed')).toBeNull();
	await latin.click();
	await expect(francais).toBeVisible();
	expect(await francais.getAttribute('aria-pressed')).toBeNull();
});

for (const [fete, date] of [
	['Noël', '2026-12-25'],
	['l’Assomption', '2027-08-15'],
	['saint Pierre et saint Paul', '2027-06-29']
])
	test(`impression, ${fete} : le nom de la fête tient sous l’arc`, async ({ page }) => {
		await page.goto(`/?date=${date}`);
		await expect(page.locator('.arche.en-fete')).toBeVisible({ timeout: 60_000 });
		await page.evaluate(() => document.fonts.ready);
		await page.emulateMedia({ media: 'print' });
		// chaque ligne du nom reste à l'intérieur du plein cintre : ses coins du haut, mesurés au rayon de l'arche
		const depasse = await page.locator('.arche.en-fete').evaluate((arche) => {
			const a = arche.getBoundingClientRect();
			const r = Math.min(a.width / 2, a.height);
			const nom = arche.querySelector('h1, h2, .fete, .nom')!;
			const plage = document.createRange();
			plage.selectNodeContents(nom);
			return Math.max(
				...[...plage.getClientRects()].map((l) => {
					const y = Math.max(0, a.top + r - l.top);
					const x = Math.max(a.left + a.width / 2 - l.left, l.right - a.left - a.width / 2);
					return Math.hypot(x, y) - r;
				})
			);
		});
		expect(depasse).toBeLessThan(0);
	});
