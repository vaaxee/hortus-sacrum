// La messe du dimanche (facultative) : par Lecture, ou par une ligne d'Aujourd'hui le samedi, seulement si on l'a demandée.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

test('de Lecture à la messe, puis la ligne du samedi, une fois demandée', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	const ligne = page.getByRole('link', { name: 'Lire la messe de demain' });

	await page.goto('/?date=2027-02-20');
	await expect(page.locator('main[data-prete="2027-02-20"]')).toBeVisible({ timeout: 45_000 });
	await expect(ligne).toHaveCount(0);

	await page.goto('/lecture?date=2027-02-20');
	await page.getByRole('link', { name: 'La messe du dimanche' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('2e dimanche de Carême');
	await expect(page.getByText('Saint Matthieu, chapitre 17, versets 1 à 9')).toBeVisible();
	await expect(page.getByText('Six jours après, Jésus prit avec lui Pierre')).toBeVisible();
	// une seule langue à l'écran, l'autre sous le bouton
	const latin = page.locator('[data-autre="messe-evangile"]');
	await expect(latin).toBeHidden();
	await page.locator('[data-langue="messe-evangile"]').click();
	await expect(latin).toBeVisible();
	await expect(latin).toContainText('Et post dies sex assumit Jesus Petrum');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

	await page.getByRole('checkbox', { name: /Le samedi/ }).check();
	await page.goto('/?date=2027-02-20');
	await ligne.click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('2e dimanche de Carême');
	// un autre jour : rien
	await page.goto('/?date=2027-02-19');
	await expect(page.locator('main[data-prete="2027-02-19"]')).toBeVisible({ timeout: 45_000 });
	await expect(ligne).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('une fête qui prend le dimanche ; la Passion des Rameaux ; après le calendrier livré', async ({ page }) => {
	await page.goto('/messe?date=2027-08-15');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Assomption de la Bienheureuse Vierge Marie');
	await expect(page.getByText('Saint Luc, chapitre 1, versets 41 à 50')).toBeVisible();
	await expect(page.locator('.source')).toContainText('Divinum Officium. Texte suivi');
	await page.goto('/messe?date=2027-03-21');
	await expect(page.getByText('Saint Matthieu, chapitre 27, versets 1 à 66')).toBeVisible();
	await page.goto('/messe?date=2031-11-30');
	await expect(page.locator('main')).toBeVisible();
	await expect(page.getByText('Évangile', { exact: true })).toHaveCount(0);
});
