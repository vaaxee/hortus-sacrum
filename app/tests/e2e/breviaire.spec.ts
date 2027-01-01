// Bréviaire romain (REFONTE § 5, lot 9) : Lecture › Office › Bréviaire romain affiche l'office du jour, heure par heure.
import { expect, test, type Page } from '@playwright/test';

test('le 1er dimanche de l’Avent, les huit heures du Bréviaire romain', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/lecture/office?breviaire=romain&date=2026-11-29');
	// exact : à l'heure des Vêpres, la commémoraison du dimanche porte aussi ce nom
	await expect(page.getByText('Dominica I Adventus', { exact: true })).toBeVisible();
	for (const h of ['Matines', 'Laudes', 'Prime', 'Tierce', 'Sexte', 'None', 'Vêpres', 'Complies'])
		await expect(page.getByRole('tab', { name: h, exact: true })).toBeVisible();
	await page.getByRole('tab', { name: 'Laudes', exact: true }).first().click();
	await expect(page.getByText('Excita, quǽsumus, Dómine, poténtiam tuam', { exact: false }).first()).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('hors de l’année calculée, un message et le renvoi vers les leçons du jour', async ({ page }) => {
	await page.goto('/lecture/office?breviaire=romain&date=2030-01-01');
	await expect(page.getByText('n’est calculé que pour l’année liturgique 2026-2027')).toBeVisible();
});

const enFrancais = (page: Page) => page.getByRole('button', { name: 'Français', exact: true }).click();

test('les psaumes du Bréviaire romain en français de Fillion, sous le bouton', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/lecture/office?breviaire=romain&date=2026-11-29');
	await page.getByRole('tab', { name: 'Laudes', exact: true }).first().click();
	// une seule langue à l'écran : le latin
	await expect(page.getByText('Dóminus regnávit', { exact: false }).first()).toBeVisible();
	await expect(page.locator('.strophe')).toHaveCount(0);
	await enFrancais(page);
	// Ps 92, 1 : le latin d'abord, le français de Fillion en face (data/office/breviaire-fr/psautier-fillion.json)
	const strophe = page.locator('.strophe', { hasText: 'Dóminus regnávit' }).first();
	await expect(strophe.locator('[lang="la"]')).toContainText('Dóminus regnávit');
	await expect(strophe.locator('[lang="fr"]')).toHaveText(
		"Le Seigneur a régné, et s'est revêtu de gloire : le Seigneur s'est revêtu et s'est ceint de force."
	);
	await expect(page.getByText('Le nouveau psautier du Bréviaire romain')).toBeVisible();
	// le choix est gardé, et se défait
	await page.reload();
	await expect(page.locator('.strophe').first()).toBeVisible();
	await enFrancais(page);
	await expect(page.locator('.strophe')).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

// une fête, une férie, une fête au Temps pascal (data/office/breviaire-fr/hugueny) : date, heure, latin, français
const PASSAGES: [string, string, string, string][] = [
	[
		'2027-07-29',
		'Laudes',
		'de beátæ Marthæ Vírginis tuæ festivitáte',
		'Exaucez-nous, ô Dieu notre Sauveur, en sorte que tout en nous donnant la joie, la fête de la bienheureuse Marthe'
	],
	['2027-01-11', 'Prime', 'Jam lucis orto sídere', "Déjà de la lumière, l'astre étant levé,"],
	['2027-05-05', 'None', 'Tu es sacérdos in ætérnum, * Allelúja, allelúja.', "Tu es prêtre pour l'éternité. * Alléluia, alléluia."]
];
for (const [date, heure, latin, francais] of PASSAGES)
	test(`le reste de l’office en français d’Hugueny : ${date}, ${heure}`, async ({ page }) => {
		const erreurs: string[] = [];
		const demandes: string[] = [];
		page.on('pageerror', (e) => erreurs.push(e.message));
		page.on('request', (r) => r.url().includes('/breviaire-fr/hugueny/') && demandes.push(r.url()));
		await page.goto(`/lecture/office?breviaire=romain&date=${date}`);
		await page.getByRole('tab', { name: heure, exact: true }).first().click();
		await expect(page.getByText(latin, { exact: false }).first()).toBeVisible();
		expect(demandes, 'rien n’est chargé avant qu’on ouvre le français').toEqual([]);
		await enFrancais(page);
		const passage = page.locator('.strophe', { hasText: latin }).first();
		await expect(passage.locator('[lang="fr"]')).toContainText(francais);
		await expect(page.getByText('Labergerie, 1934')).toBeVisible();
		expect(demandes.every((u) => u.endsWith(`/${heure.toLowerCase()}.json`))).toBe(true);
		// une ligne que le livre n'a pas reste en latin, sans case vide
		await expect(page.locator('.strophe .fr:empty')).toHaveCount(0);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		expect(erreurs).toEqual([]);
	});
