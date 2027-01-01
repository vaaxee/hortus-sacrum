// Cartes de communion (docs/conception/CARTE_COMMUNION_2026-12-24.md) : le triptyque s'ouvre, montre les motifs du jour, se
// retourne sur la prière ; volets, intention gardée sur l'appareil, Échap. Les textes eux-mêmes sont vérifiés mot pour mot
// par src/lib/communion.test.ts.
import { expect, test, type Page } from '@playwright/test';

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
async function aller(page: Page, bouton: string, date = '2026-12-12') {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(`/?date=${date}`);
	const b = page.getByRole('button', { name: bouton, exact: true });
	await expect(b).toBeVisible({ timeout: 60_000 });
	await b.click();
	await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
	return page.getByRole('dialog', { name: `Carte de ${bouton.toLowerCase()}` });
}

test('communion : motifs, volets, prière du jour, et fermeture', async ({ page }) => {
	const erreurs = surveiller(page);
	const carte = await aller(page, 'Communion');
	const motifs = carte.getByRole('group', { name: 'Motifs du jour' });
	await expect(motifs).toContainText('5e jour dans l’octave de l’Immaculée Conception');
	await expect(motifs).toContainText('Samedi, la sainte Vierge');

	// une intention personnelle rejoint les motifs, et reste
	await carte.getByRole('button', { name: 'Mes intentions' }).click();
	await carte.getByRole('textbox', { name: 'Nouvelle intention' }).fill('Pour les malades');
	await carte.getByRole('button', { name: 'Ajouter' }).click();
	await expect(carte.getByRole('button', { name: 'Retirer : Pour les malades' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(motifs).toContainText('Pour les malades');

	// verso : le samedi, la prière à la sainte Vierge ; indulgences et conditions
	await carte.getByRole('button', { name: 'Prière', exact: true }).click();
	await expect(carte.getByRole('heading', { name: 'À la sainte Vierge, avant de communier' })).toBeVisible();
	await carte.getByRole('button', { name: 'Conditions' }).click();
	await expect(carte.getByText('la sainte communion, la veille, le jour même ou dans l’octave')).toBeVisible();
	await page.keyboard.press('Escape');
	await page.keyboard.press('Escape');
	await expect(carte).toHaveCount(0);

	const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	expect(large).toBeLessThanOrEqual(0);
	expect(erreurs).toEqual([]);
});

test('fins du jour : un motif chacune, dont le passage s’ouvre au verso', async ({ page }) => {
	const erreurs = surveiller(page);
	const carte = await aller(page, 'Communion', '2026-12-25');
	await carte.getByRole('button', { name: 'Les fins' }).click();
	await carte.getByRole('button', { name: 'pour la naissance de Jésus', exact: true }).click();
	const verso = carte.getByRole('group', { name: 'Prière du jour' });
	const pli = verso.getByRole('button', { name: /pour la naissance de Jésus/ });
	await expect(pli).toHaveAttribute('aria-expanded', 'true');
	await expect(pli).toBeInViewport();
	// la carte elle-même ne remonte pas
	await expect(carte.getByRole('button', { name: 'Fermer' })).toBeInViewport();
	await expect(verso.getByText('couché sur un peu de foin dans une crèche', { exact: false })).toBeVisible();
	// un seul passage ouvert à la fois
	await verso.getByRole('button', { name: /pour les cœurs indifférents/ }).click();
	await expect(pli).toHaveAttribute('aria-expanded', 'false');
	await expect(verso.getByText('qui méconnaissent vos attraits si doux', { exact: false })).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('la carte ne défile jamais, même si le navigateur le demande pendant qu’un volet tourne', async ({ page }) => {
	const carte = await aller(page, 'Communion', '2026-12-25');
	await carte.getByRole('button', { name: 'Les fins' }).click();
	const vers = carte.getByRole('button', { name: 'pour la naissance de Jésus', exact: true });
	await expect(vers).toBeVisible();
	await vers.evaluate((e) => e.scrollIntoView({ block: 'start' }));
	expect(await carte.evaluate((e) => ((e.scrollTop = 200), (e.scrollLeft = 200), [e.scrollTop, e.scrollLeft]))).toEqual([0, 0]);
	await expect(carte.getByRole('button', { name: 'Fermer' })).toBeInViewport({ ratio: 1 });
});

test('communion spirituelle : formule d’un recueil, le lundi pour les âmes du purgatoire', async ({ page }) => {
	const erreurs = surveiller(page);
	const carte = await aller(page, 'Communion spirituelle', '2026-12-14');
	await carte.getByRole('button', { name: 'Prière', exact: true }).click();
	await expect(carte.getByRole('heading', { name: 'Communion spirituelle pour les âmes du purgatoire' })).toBeVisible();
	await expect(carte.getByRole('group', { name: 'Prière du jour' })).toContainText('Lundi, les âmes du purgatoire');
	// la carte a fini de tourner : pendant le demi-tour, un toucher tombe à côté du bouton
	await carte.locator('.carte').evaluate((e) => Promise.all(e.getAnimations().map((x) => x.finished)));
	await carte.getByRole('button', { name: 'Indulgences' }).click();
	await expect(carte.getByText('quelle qu’en soit la formule : 3 ans', { exact: false })).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('sans mouvement : la carte s’ouvre d’un coup', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const carte = await aller(page, 'Communion');
	const duree = await carte
		.locator('.vantail')
		.first()
		.evaluate((e) => getComputedStyle(e).transitionDuration);
	expect(duree).toBe('0s');
	await expect(carte.locator('.motifs li').first()).toHaveCSS('opacity', '1');
	await expect(carte.locator('.vantaux')).toBeHidden();
});

test('Vendredi saint : communion spirituelle seule, et la règle dite ; Samedi saint : les deux cartes', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const cartes = page.getByRole('group', { name: 'Cartes de communion' }).getByRole('button');
	await page.goto('/?date=2027-03-26');
	await expect(page.getByText('la communion n’est portée qu’aux malades, en viatique')).toBeVisible({ timeout: 60_000 });
	await expect(cartes).toHaveText(['Communion spirituelle']);
	await cartes.first().click();
	await expect(page.getByRole('dialog', { name: 'Carte de communion spirituelle' })).toBeVisible();
	await page.goto('/?date=2027-03-27');
	await expect(page.getByText('la communion se donne pendant la messe, ou aussitôt après')).toBeVisible({ timeout: 60_000 });
	await expect(cartes).toHaveText(['Communion', 'Communion spirituelle']);
	const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	expect(large).toBeLessThanOrEqual(0);
	expect(erreurs).toEqual([]);
});
