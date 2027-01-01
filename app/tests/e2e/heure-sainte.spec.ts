// L'heure sainte du jeudi soir : facultative, elle s'ouvre par un bouton de la dévotion du jeudi, et n'est jamais une ligne
// d'Aujourd'hui (décisions du 31 déc. 2026). La Triple Couronne y est dite, entrecoupée des colloques.
import { expect, test, type Page } from '@playwright/test';

const pratique = (id: string, date: string) => `/pratique/${encodeURIComponent(id)}?date=${date}`;
const lignes = (page: Page) => page.locator('[id^="ligne-prog:"]').evaluateAll((l) => l.map((e) => e.id.slice(6)));
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}

test('heure sainte : un bouton dans la dévotion du jeudi, jamais une ligne du jour', async ({ page }, info) => {
	const erreurs = surveiller(page);
	const capture = async (nom: string) => {
		if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-${nom}.png` });
	};
	await page.goto('/?date=2027-01-14');
	await expect(page.locator('[id="ligne-prog:devotion-jeudi"]')).toHaveCount(1, { timeout: 60_000 });
	const avant = await lignes(page);
	expect(avant).not.toContain('prog:heure-sainte');
	expect(avant).not.toContain('prog:triple-couronne');
	for (const id of ['prog:petite-couronne', 'prog:chapelet', 'prog:couronne-angelique']) expect(avant).toContain(id);

	await page.goto(pratique('prog:devotion-jeudi', '2027-01-14'));
	const encadre = page.locator('aside.proposee');
	await expect(encadre).toContainText('Facultative', { timeout: 60_000 });
	await encadre.scrollIntoViewIfNeeded();
	await capture('jeudi-bouton');
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await encadre.getByRole('link', { name: 'Ouvrir : Heure sainte' }).click();

	await expect(page.locator('h1')).toHaveText('Heure sainte');
	const corps = page.locator('main');
	const texte = (await corps.textContent())!;
	const ordre = ['Le Calice', 'Première couronne', 'Fiat', 'Deuxième couronne', 'L’Ange', 'Troisième couronne', 'Acte de réparation'];
	const places = ordre.map((t) => texte.indexOf(t));
	expect(places.every((p) => p >= 0)).toBe(true);
	expect([...places].sort((a, b) => a - b)).toEqual(places);
	await capture('heure-sainte');
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	// « Fait » ramène à la dévotion du jeudi, qui le dit ; Aujourd'hui ne change pas
	await page.getByRole('checkbox', { name: 'Heure sainte : fait' }).click();
	await expect(page).toHaveURL(/devotion-jeudi/);
	await expect(encadre).toContainText('faite');
	await page.goto('/?date=2027-01-14');
	await expect(page.locator('[id="ligne-prog:devotion-jeudi"]')).toHaveCount(1, { timeout: 60_000 });
	expect(await lignes(page)).toEqual(avant);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
