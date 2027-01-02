// La page Prières en galerie (2 janvier 2027) : la recherche, trois prières pour ce moment, les vôtres, des portes, et toutes les
// prières derrière une ligne. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.setFixedTime(new Date('2027-01-16T08:00:00+01:00'));
});
async function ouvrir(page: Page) {
	await page.goto('/prieres');
	await expect(page.locator('.grand img').first()).toHaveJSProperty('complete', true, { timeout: 60_000 });
}
const titres = (page: Page) => page.locator('main h2').allTextContents();

test('une page calme : trois prières et dix portes au plus ; le catalogue et les filtres attendent', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await ouvrir(page);
	expect(await titres(page)).toEqual(['Pour ce moment', 'Au fil des jours', 'Vers qui se tourner', 'Pour qui prier']);
	await expect(page.locator('.grand .sous')).toHaveText(['pour ce matin', 'samedi, la sainte Vierge', 'mois du saint Nom de Jésus']);
	await expect(page.locator('details.partie, .pastilles, main [role=checkbox]')).toHaveCount(0);
	const arches = await page.locator('.arche-de-rayon').count();
	expect(arches).toBeLessThanOrEqual(13);
	if (info.project.name === 'telephone') expect(await page.locator('.rayon img').count()).toBeLessThan(arches);
	// chaque arche a son œuvre, aucune deux fois
	await page.getByText('Les œuvres de cette page').click();
	await expect(page.locator('.oeuvres a')).toHaveCount(arches);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	expect(erreurs).toEqual([]);
});

test('une porte ouvre sa liste ; on revient de la fiche à la porte, à la même place', async ({ page }) => {
	await ouvrir(page);
	await page.getByRole('link', { name: 'Notre-Dame', exact: true }).click();
	await expect(page).toHaveURL(/\?porte=notre-dame$/);
	await expect(page.locator('main h1')).toHaveText('Notre-Dame');
	const partie = page.locator('details.partie', { hasText: 'Prières à la Sainte Vierge' });
	await partie.locator('summary').click();
	const ligne = partie.locator('li a').nth(15);
	await ligne.scrollIntoViewIfNeeded();
	const haut = async () => (await ligne.boundingBox())?.y ?? -9999;
	for (const revenir of [() => page.locator('a.retour').first().click(), () => page.goBack()]) {
		await ligne.hover();
		const avant = await haut();
		await ligne.click();
		await expect(page).toHaveURL(/\/prieres\/.+/);
		await expect(page.locator('a.retour').first()).toBeVisible();
		await revenir();
		await expect(page).toHaveURL(/\?porte=notre-dame$/);
		await expect.poll(async () => Math.abs((await haut()) - avant)).toBeLessThan(40);
	}
	await page.locator('a.retour').first().click();
	await expect(page.locator('main h1')).toHaveText('Prières');
	expect(await titres(page)).toContain('Au fil des jours');
});

test('une adresse de porte s’ouvre seule ; inconnue, elle montre la galerie', async ({ page }) => {
	await page.goto('/prieres?porte=les-defunts');
	await expect(page.locator('main h1')).toHaveText('Les défunts', { timeout: 60_000 });
	await expect(page.getByRole('status').filter({ hasText: /\d+ prières/ })).toBeVisible();
	await page.goto('/prieres?porte=rien');
	await expect(page.getByRole('heading', { name: 'Au fil des jours' })).toBeVisible();
});

test('« Vos prières » : absent, puis la prière ouverte, puis le favori', async ({ page }) => {
	await ouvrir(page);
	await page.goto('/prieres/weber%3Ainviolata');
	await expect(page.locator('main h1').first()).toBeVisible();
	await page.locator('a.retour').first().click();
	const votres = page.getByRole('region', { name: 'Vos prières' });
	await expect(votres.locator('li')).toHaveCount(1);
	await expect(votres).toContainText('ouverte récemment');
	await votres.locator('a').click();
	await page
		.getByRole('button', { name: /favori/i })
		.first()
		.click();
	await page.locator('a.retour').first().click();
	await expect(votres.locator('.sous')).toHaveText('favori');
	// l'aide-mémoire des favoris se refait depuis la base
	await expect.poll(() => page.evaluate(() => localStorage.getItem('prieres-favorites'))).toBe('["weber:inviolata"]');
});

test('toucher la recherche montre les filtres, entiers ; un filtre ouvre la liste ; on referme', async ({ page }) => {
	await ouvrir(page);
	await page.getByRole('searchbox', { name: 'Chercher une prière' }).click();
	// repliés : les résultats restent sous le champ
	await page.getByText('Par thème ou par type').click();
	const theme = page.getByRole('group', { name: 'Thème' });
	await expect(theme).toBeVisible();
	const bord = await page.evaluate(() =>
		Math.max(...[...document.querySelectorAll('.pastilles button')].map((b) => b.getBoundingClientRect().right))
	);
	expect(bord).toBeLessThanOrEqual(page.viewportSize()!.width);
	await theme.getByRole('button').first().click();
	await expect(page.locator('details.partie[open]').first()).toBeVisible();
	await page.getByRole('button', { name: 'Fermer la recherche' }).click();
	await expect(page.locator('details.partie')).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Pour ce moment' })).toBeVisible();
});

test('toutes les prières sont là, et ce que la page ouvrait s’ouvre encore', async ({ page }) => {
	await ouvrir(page);
	await page.getByText('Toutes les prières').click();
	await expect(page.locator('details.partie').first()).toBeVisible();
	const somme = (await page.locator('.partie .nombre').allTextContents()).reduce((n, x) => n + Number(x), 0);
	const livrees = await page.evaluate(
		() =>
			new Promise<number>((ok) => {
				const q = indexedDB.open('hebdomada');
				q.onsuccess = () => {
					const c = q.result.transaction('textes').objectStore('textes').count();
					c.onsuccess = () => ok(c.result);
				};
			})
	);
	expect(somme).toBe(livrees);
	for (const nom of ['L’examen particulier', 'Ajouter une prière']) {
		await page.locator('main').getByRole('link', { name: nom, exact: true }).click();
		await expect(page).not.toHaveURL(/\/prieres$/);
		await expect(page.locator('main h1').first()).toBeVisible();
		await page.goBack();
		await expect(page.locator('main h1')).toHaveText('Prières');
	}
});
