// L'oraison à ses heures, les jours de Hamon : le sommaire de demain à la prière du soir, le bouquet à l'Angélus, repliés ;
// les mêmes titre et mots que la page Méditation. Un jour d'un autre livre, rien ne paraît.
import { expect, test } from '@playwright/test';

const SOIR = '/pratique/' + encodeURIComponent('prog:priere-du-soir');
const ANGELUS = '/pratique/' + encodeURIComponent('prog:angelus');

test('sommaire du dimanche le samedi soir, bouquet à l’Angélus', async ({ page }, info) => {
	test.setTimeout(120_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const capture = async (nom: string) => {
		if (!process.env.CAPTURES) return;
		await page.locator('.oraison').scrollIntoViewIfNeeded();
		await page.waitForTimeout(700);
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-${nom}.png` });
	};
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/meditation?date=2027-01-10');
	const titre = page.getByRole('heading', { level: 1 });
	await expect(page.locator('details.sommaire')).toBeAttached({ timeout: 60_000 });
	const attendu = (await titre.textContent())!.trim();
	const sommaire = (await page.locator('details.sommaire .lecture').textContent())!.replace(/\s+/g, ' ').trim();

	// éteinte d'office : rien de plus le soir, tant qu'on ne l'a pas demandé
	const oraison = page.locator('.oraison');
	await page.goto(`${SOIR}?date=2027-01-09`);
	await expect(page.locator('.toucher')).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1500);
	await expect(oraison).toHaveCount(0);
	await page.goto('/meditation?date=2027-01-10');
	const demande = page.getByRole('checkbox', { name: /Me donner ce sommaire la veille/ });
	await expect(demande).not.toBeChecked({ timeout: 60_000 });
	await demande.check();
	if (process.env.CAPTURES) {
		await demande.scrollIntoViewIfNeeded();
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-oraison-demande.png` });
	}

	await page.goto(`${SOIR}?date=2027-01-09`);
	await expect(oraison).toBeVisible({ timeout: 60_000 });
	await expect(oraison.locator('.lecture')).toHaveCount(0);
	await oraison.getByText('L’oraison de demain').click();
	await expect(oraison.locator('.titre')).toHaveText(attendu, { timeout: 30_000 });
	expect((await oraison.locator('.lecture').textContent())!.replace(/\s+/g, ' ').trim()).toBe(sommaire);
	await capture('oraison-veille');
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

	await page.goto(`${ANGELUS}?date=2027-01-10`);
	await oraison.getByText('Bouquet spirituel de l’oraison').click({ timeout: 60_000 });
	const bouquet = oraison.locator('.lecture');
	await expect(bouquet).toContainText('bouquet spirituel', { timeout: 30_000 });
	const mots = (await bouquet.textContent())!.replace(/\s+/g, ' ').trim();
	expect(sommaire.endsWith(mots)).toBe(true);
	await capture('oraison-bouquet');

	// mars : le mois de saint Joseph ouvre la page Méditation
	await page.goto(`${ANGELUS}?date=2027-03-10`);
	await expect(page.locator('.toucher')).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1500);
	await expect(oraison).toHaveCount(0);
	// décochée : plus rien
	await page.goto('/meditation?date=2027-01-10');
	await demande.uncheck({ timeout: 60_000 });
	await page.goto(`${SOIR}?date=2027-01-09`);
	await expect(page.locator('.toucher')).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1500);
	await expect(oraison).toHaveCount(0);
	expect(erreurs).toEqual([]);
});
