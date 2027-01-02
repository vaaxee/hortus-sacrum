// La page Dévotions en galerie (décision du 1er janvier 2027) : ce qui vient, en images ; tout le reste derrière une ligne ; rien
// n'est dit manqué. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.setFixedTime(new Date('2027-01-01T18:00:00+01:00'));
});
async function ouvrir(page: Page) {
	await page.goto('/devotions');
	await expect(page.locator('.grand img').first()).toHaveJSProperty('complete', true, { timeout: 30_000 });
}
const titres = (page: Page) => page.locator('main h2').allTextContents();

test('ce qui vient d’abord, puis un rayon par mois ; aucun retard, aucun compte', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await ouvrir(page);
	expect(await titres(page)).toEqual(['En ce moment', 'Janvier', 'Février', 'Mars']);
	await expect(page.locator('.grand li')).toHaveCount(3);
	await expect(page.locator('main')).not.toContainText(/retard|manqué|interrompue|sans coche/);
	// les images viennent à la demande ; chacune est créditée une fois
	const arches = await page.locator('.arche-de-rayon').count();
	if (info.project.name === 'telephone') expect(await page.locator('.rayon img').count()).toBeLessThan(arches);
	await page.getByText('Les œuvres de cette page').click();
	await expect(page.locator('.oeuvres a')).toHaveCount(arches);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	// une arche mène à sa fiche
	await page.locator('.grand a').first().click();
	await expect(page).toHaveURL(/\/devotions\/plan/);
	expect(erreurs).toEqual([]);
});

test('toutes les dévotions : leur règle, et une recherche sans accents', async ({ page }) => {
	await ouvrir(page);
	await page.getByText('Toutes les dévotions').click();
	const lignes = page.locator('.toutes li a');
	expect(await lignes.count()).toBeGreaterThan(20);
	const cherche = page.getByRole('searchbox', { name: 'Chercher' });
	await cherche.fill('noel');
	await expect(lignes).toHaveCount(1);
	await cherche.fill('saint joseph');
	expect(await lignes.count()).toBeGreaterThan(1);
	await cherche.fill('zzz');
	await expect(page.getByText('Aucune dévotion à ce nom.')).toBeVisible();
});

test('une série commencée dit son compte ; laissée, elle invite à recommencer', async ({ page }) => {
	await ouvrir(page);
	const id = decodeURIComponent((await page.locator('.grand a').first().getAttribute('href'))!.split('/').pop()!);
	await page.evaluate(
		(pratiqueId) =>
			new Promise<void>((ok, non) => {
				const q = indexedDB.open('hebdomada');
				q.onerror = () => non(q.error);
				q.onsuccess = () => {
					const t = q.result.transaction('faits', 'readwrite');
					t.objectStore('faits').put({ pratiqueId, date: '2027-01-01' });
					t.oncomplete = () => ok();
					t.onerror = () => non(t.error);
				};
			}),
		id
	);
	await page.reload();
	await expect(page.locator('.grand li').first()).toContainText(/1 sur 9/);
	await expect(page.locator('main')).not.toContainText('à recommencer');
	// laissée en mars : l'arche y invite, la fiche la recommence
	await page.clock.setFixedTime(new Date('2027-03-06T18:00:00+01:00'));
	await ouvrir(page);
	const arche = page.locator(`.rayon a[href="/devotions/${encodeURIComponent(id)}"]`);
	await expect(arche).toContainText('1 sur 9, à recommencer si vous voulez');
	await arche.click();
	await page.getByRole('button', { name: 'Recommencer aujourd’hui' }).click();
	await expect(page.getByText('Série interrompue.')).toHaveCount(0);
});

test('tout ce que la page ouvrait s’ouvre encore', async ({ page }) => {
	await ouvrir(page);
	for (const nom of [
		'Mon jardin',
		'L’examen particulier',
		'Rejoindre une neuvaine',
		'Mes défunts',
		'Carnet de grâces',
		'Ajouter une dévotion'
	]) {
		await page.getByRole('link', { name: nom, exact: true }).click();
		await expect(page).not.toHaveURL(/\/devotions$/);
		await expect(page.locator('main h1').first()).toBeVisible();
		await page.goBack();
		await expect(page.locator('main h1')).toHaveText('Dévotions');
	}
	await page.getByRole('button', { name: 'Reprendre le plan de l’année' }).click();
	await expect(page.getByRole('status')).toContainText('plan');
});
