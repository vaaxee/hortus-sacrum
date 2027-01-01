// Partitions grégoriennes : l'Introït du jour et les antiennes à la Sainte Vierge, repliées sous « Partition ».
// Les notes se chargent quand l'Introït se déplie, l'outil de dessin à l'appui ; une fois l'app ouverte une première fois, la partition se lit sans réseau.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));

const partition = (page: Page) => page.getByRole('button', { name: 'Partition', exact: true });
const ouvrirIntroit = (page: Page) => page.locator('summary', { hasText: 'Introït' }).click();
const portees = (page: Page) => page.getByRole('img', { name: /^Partition : / });

test('l’Introït de l’Épiphanie : rien avant l’appui, puis la partition et sa source', async ({ page }) => {
	const erreurs: string[] = [];
	const demandes: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	page.on('request', (r) => demandes.push(r.url()));
	await page.clock.setFixedTime(new Date('2027-01-06T10:00:00+01:00'));
	await page.goto('/');
	await expect(page.locator('summary', { hasText: 'Introït' })).toBeVisible();
	expect(demandes.filter((u) => u.includes('chant.json'))).toEqual([]);
	await ouvrirIntroit(page);
	await partition(page).click();
	await expect(portees(page).locator('svg')).toBeVisible();
	await expect(page.getByText('Graduale Romanum, signes rythmiques de Solesmes, Desclée, 1908, page 50.')).toBeVisible();
	// les paroles tombent sous leurs notes : elles sont dessinées dans la forme où l'outil les mesure
	await expect(portees(page)).toHaveCSS('font-style', 'normal');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await partition(page).click();
	await expect(portees(page)).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('le livre de chant diffère du Missel : l’écart est dit', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-04-11T10:00:00+02:00'));
	await page.goto('/');
	await ouvrirIntroit(page);
	await partition(page).click();
	await expect(page.getByText('Le livre de chant diffère ici du Missel')).toBeVisible();
});

test('un jour sans partition : pas de bouton', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-05-15T10:00:00+02:00')); // vigile de la Pentecôte
	await page.goto('/');
	await ouvrirIntroit(page);
	await expect(page.getByText('Missel romain, d’après Divinum Officium.')).toBeVisible();
	await page.waitForLoadState('networkidle');
	await expect(partition(page)).toHaveCount(0);
});

test('le Salve Regína dans les Prières, et l’antienne du temps à Complies', async ({ page }) => {
	await page.goto('/prieres/beringer:salve-regina');
	await partition(page).click();
	await expect(page.getByText('Antiphonale Romanum, signes rythmiques de Solesmes, Desclée, 1924')).toBeVisible();
	await expect(portees(page).locator('svg')).toBeVisible();
	await page.goto('/lecture/office?breviaire=romain&date=2027-01-06');
	await page.getByRole('tab', { name: 'Complies', exact: true }).first().click();
	await partition(page).click();
	await expect(page.getByRole('img', { name: /^Partition : Alma/ })).toBeVisible();
});

test('sans réseau, la partition se lit', async ({ page, context }) => {
	test.setTimeout(120_000);
	await page.clock.setFixedTime(new Date('2027-01-06T10:00:00+01:00'));
	await page.goto('/');
	await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
	await expect.poll(() => page.evaluate(async () => !!(await caches.match('/data/chant/chant.json'))), { timeout: 90_000 }).toBe(true);
	await page.reload();
	await context.setOffline(true);
	await page.reload();
	await ouvrirIntroit(page);
	await partition(page).click();
	await expect(portees(page).locator('svg')).toBeVisible();
	await context.setOffline(false);
});

test('notes non chargées : le bouton le dit, puis un nouvel essai réussit et le message s’en va', async ({ browser }) => {
	const contexte = await browser.newContext({ serviceWorkers: 'block' });
	const page = await contexte.newPage();
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.setFixedTime(new Date('2027-01-06T10:00:00+01:00'));
	await page.route('**/data/chant/chant.json', (r) => r.abort());
	await page.goto('/');
	await ouvrirIntroit(page);
	await partition(page).click();
	const echec = page.getByText('La partition ne s’est pas ouverte.');
	await expect(echec).toBeVisible();
	await page.unroute('**/data/chant/chant.json');
	await partition(page).click();
	await partition(page).click();
	await expect(portees(page).locator('svg')).toBeVisible();
	await expect(echec).toHaveCount(0);
	await contexte.close();
});

test('11 janvier 2027 : l’Introït du dimanche remis, et sa partition', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-01-11T10:00:00+01:00'));
	await page.goto('/');
	await ouvrirIntroit(page);
	await partition(page).click();
	await expect(page.getByRole('img', { name: /^Partition : In excélso throno/ })).toBeVisible();
});
