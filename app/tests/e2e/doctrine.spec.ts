// Doctrine (lot 10) : la Somme s'ouvre sur l'article du jour, le latin se montre en regard, « J'ai lu cet article »
// avance le marque-page et coche la lecture. Ne vérifie aucun texte religieux mot pour mot (test des données à part).
import { expect, test } from '@playwright/test';

test('Somme théologique : article du jour, latin, marque-page', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	await page.goto('/lecture/doctrine?date=2026-11-22');
	await expect(page.locator('.date')).toContainText('Iª q. 1 a. 1');
	await expect(page.getByRole('heading', { name: 'Article I' })).toBeVisible();
	await expect(page.locator('[lang="la"]')).toHaveCount(0);
	await page.getByRole('button', { name: 'Latin' }).click();
	await expect(page.locator('[lang="la"]').first()).toBeVisible();
	await page.getByRole('button', { name: 'J’ai lu cet article' }).click();
	await expect(page.getByText('Article lu aujourd’hui')).toBeVisible();
	// le lendemain, l'article suivant
	await page.goto('/lecture/doctrine?date=2026-11-23');
	await expect(page.locator('.date')).toContainText('Iª q. 1 a. 2');
	// Lecture : parmi les autres lectures du jour, la Somme mène à la page
	await page.goto('/lecture?date=2026-11-23');
	await page.getByText('Autres lectures du jour').click();
	await expect(page.getByRole('link', { name: /Somme théologique/ })).toContainText('Iª q. 1 a. 2');
	if (info.project.name === 'telephone') {
		await page.goto('/lecture/doctrine?date=2026-11-23');
		const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
		expect(deborde, 'défilement horizontal sur téléphone').toBe(false);
	}
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('Somme : là où le livre et le latin diffèrent, une note le dit sous le texte', async ({ page }) => {
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 89 a. 8'));
	const note = page.locator('.note-latin');
	await expect(note).toHaveCount(1);
	await expect(note).toContainText('Le livre imprime « que Moïse les avertisse ». Le latin dit « ut testificetur illis »');
	// le mot du livre reste dans le texte, et la note suit sans qu'on affiche le latin
	await expect(page.locator('.bloc .fr', { has: note }).locator('p').first()).toContainText('que Moïse les avertisse');
});

test('Somme : l’article que Lachat laisse en latin se lit en latin, et la note le dit avant le texte', async ({ page }) => {
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 119 a. 2'));
	await expect(page.getByText('Lachat n’a pas traduit cet article')).toBeVisible();
	await expect(page.locator('.bloc .fr')).toHaveCount(0);
	// quatre objections, le Sed contra, le corps, quatre réponses
	await expect(page.locator('.bloc [lang="la"]')).toHaveCount(10);
});

test('Somme : la deuxième partie suit la première, avec son prologue', async ({ page }, info) => {
	// la flèche du dernier article de la première partie mène au premier de la deuxième
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 119 a. 2'));
	await page.getByRole('link', { name: 'Article suivant' }).click();
	await expect(page.locator('.date')).toContainText('Iª-IIæ q. 1 a. 1');
	const prologue = page.getByRole('region', { name: 'Prologue de la partie' });
	await expect(page.getByText('Première partie de la Seconde')).toBeVisible();
	await expect(prologue).toContainText('Comme nous disons que l’homme est fait à l’image de Dieu');
	await expect(page.getByText('De la fin dernière de l’homme considérée en général')).toBeVisible();
	if (info.project.name === 'telephone') {
		const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
		expect(deborde, 'défilement horizontal sur téléphone').toBe(false);
	}
	// le prologue n'est donné qu'à son premier article
	await page.getByRole('link', { name: 'Article suivant' }).click();
	await expect(page.locator('.date')).toContainText('Iª-IIæ q. 1 a. 2');
	await expect(prologue).toHaveCount(0);
	// la première partie n'a pas changé
	await page.goto('/lecture/doctrine?ref=' + encodeURIComponent('Iª q. 1 a. 1'));
	await expect(page.getByRole('heading', { name: 'Article I' })).toBeVisible();
	await expect(prologue).toHaveCount(0);
	// elle s'ouvre sur le prologue de la Somme
	await expect(page.getByRole('region', { name: 'Prologue de la Somme' })).toContainText('Comme le Docteur de la vérité catholique');
});
