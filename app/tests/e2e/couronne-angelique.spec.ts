// Chapelet de saint Michel chaque matin, sur sa ligne, grain à grain ; chapelet des Morts retiré du lundi (décisions du 28 déc. 2026).
import { expect, test, type Page } from '@playwright/test';

const LIGNE = 'prog:couronne-angelique';
const pratique = (id: string, date: string) => `/pratique/${encodeURIComponent(id)}?date=${date}`;
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const toucher = async (page: Page, fois: number) => {
	for (let i = 0; i < fois; i++) await page.locator('.tour').click();
};

test('une ligne chaque jour ; la page : notice repliée, neuf salutations, quatre Pater, antienne et prière', async ({ page }, info) => {
	test.setTimeout(120_000);
	const erreurs = surveiller(page);
	// un lundi, un mardi et un dimanche : la ligne est là, une seule fois
	for (const date of ['2026-12-28', '2026-12-29', '2027-01-03']) {
		await page.goto(`/?date=${date}`);
		await expect(page.locator(`[id="ligne-${LIGNE}"]`)).toHaveCount(1, { timeout: 60_000 });
	}
	await page.goto(pratique(LIGNE, '2026-12-29'));
	await expect(page.locator('h1')).toHaveText('Chapelet de saint Michel (couronne angélique)', { timeout: 60_000 });
	const notice = page.locator('details.notice', { hasText: 'Origine et promesses de la couronne (révélation privée)' });
	await expect(notice).not.toHaveAttribute('open');
	await notice.locator('summary').click();
	await expect(notice.getByText('Antonia d’Astonac, carmélite en Portugal')).toBeVisible();
	await expect(page.getByRole('heading', { name: /^\d\. Un Pater et trois Ave Maria au \S+ chœur des anges\.$/ })).toHaveCount(9);
	await expect(page.getByText('du chœur céleste des Séraphins')).toHaveCount(1);
	await expect(page.getByText('On récite ensuite quatre Pater')).toHaveCount(1);
	await expect(page.getByText('Très glorieux saint Michel, chef et prince des armées célestes')).toHaveCount(1);
	await expect(page.getByText('en la présence de votre puissante et auguste Majesté')).toHaveCount(1);
	// la prière de Léon XIII suit, comme dans le livret ; l'ancien français du chapelet n'est plus là
	await expect(page.getByText('Saint Michel Archange, défendez-nous dans le combat ; soyez notre secours')).toHaveCount(1);
	await expect(page.getByText('grand prince des milices célestes')).toHaveCount(0);
	await expect(page.getByText('Antonia d’Astonaco')).toHaveCount(0);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES)
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-couronne-angelique.png`, fullPage: true });
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('grain à grain : neuf fois un Pater et trois Ave, quatre Pater, puis la page reprend à l’antienne', async ({ page }, info) => {
	test.setTimeout(120_000);
	const erreurs = surveiller(page);
	await page.goto(pratique(LIGNE, '2026-12-29'));
	await page.getByRole('button', { name: 'Dire la couronne grain à grain' }).click({ timeout: 60_000 });
	const d = page.getByRole('dialog', { name: /chapelet de saint Michel grain à grain/ });
	const compte = d.getByRole('status');
	await expect(d.locator('.grain')).toHaveCount(40);
	await expect(compte).toHaveText('Notre Père');
	await expect(d.locator('.texte')).toContainText('au premier chœur des anges');
	await expect(d.locator('.texte')).toContainText('du chœur céleste des Séraphins');
	await toucher(page, 3);
	await expect(compte).toHaveText('Je vous salue · 3 sur 3');
	await expect(d.locator('.grain.passe')).toHaveCount(3);
	await toucher(page, 1);
	await expect(compte).toHaveText('Notre Père');
	await expect(d.locator('.texte')).toContainText('du chœur céleste des Chérubins');
	await d.getByRole('button', { name: 'Un grain en arrière' }).click();
	await expect(compte).toHaveText('Je vous salue · 3 sur 3');
	if (info.project.name === 'telephone') {
		expect(await d.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
		await expect(d.locator('.texte')).toBeInViewport({ ratio: 1 });
	}
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-couronne-angelique-grains.png` });
	// le compte se garde, sans toucher à celui du chapelet
	await page.goBack();
	await expect(d).toHaveCount(0);
	await page.reload();
	await page.getByRole('button', { name: 'Reprendre grain à grain' }).click({ timeout: 60_000 });
	await expect(compte).toHaveText('Je vous salue · 3 sur 3');
	expect(await page.evaluate(() => localStorage.getItem('chapelet-grains'))).toBeNull();
	// jusqu'au neuvième chœur, puis les quatre Notre Père
	await toucher(page, 33);
	await expect(compte).toHaveText('Notre Père · 1 sur 4');
	await expect(d.locator('.texte')).toContainText('On récite ensuite quatre Pater');
	await toucher(page, 3);
	await expect(compte).toHaveText('Notre Père · 4 sur 4');
	await toucher(page, 1);
	await expect(compte).toHaveText('La couronne est dite');
	await expect(d.locator('.grain.passe')).toHaveCount(40);
	await d.getByRole('button', { name: 'Continuer la prière' }).click();
	await expect(d).toHaveCount(0);
	await expect(page.getByText('Très glorieux saint Michel, chef et prince des armées célestes')).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Dire la couronne grain à grain' })).toBeAttached();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('le lundi sans le chapelet des Morts, le mardi sans redite ; le texte retiré reste dans Prières', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.goto(pratique('prog:devotion-lundi', '2026-12-28'));
	await expect(page.locator('h1')).toHaveText(/Dévotion du lundi/, { timeout: 60_000 });
	await expect(page.getByText('Doux Cœur de Marie, consolation de ceux qui souffrent')).toHaveCount(0);
	await expect(page.getByText('Sur les gros grains')).toHaveCount(0);
	await expect(page.locator('section.priere')).not.toHaveCount(0);
	await page.goto(pratique('prog:devotion-mardi', '2026-12-29'));
	await expect(page.locator('h1')).toHaveText(/Dévotion du mardi/, { timeout: 60_000 });
	await expect(page.getByText('du chœur céleste des Séraphins')).toHaveCount(0);
	await expect(page.locator('section.priere')).not.toHaveCount(0);
	await page.goto(`/prieres/${encodeURIComponent('beringer:chapelet-des-morts')}`);
	await expect(page.getByText('Doux Cœur de Marie, consolation de ceux qui souffrent').first()).toBeVisible({ timeout: 60_000 });
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
