// Chaque prière ouverte montre une œuvre ancienne de son sujet, à côté de l'en-tête : la prière reste dans l'écran.
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const page_ = (id: string) => '/prieres/' + encodeURIComponent(id) + '?date=2026-12-24';
const image = (page: Page) => page.locator('main .illustration img');

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));

test('une seule œuvre, créditée, visible dès l’ouverture, et la prière commence dans l’écran', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	for (const [id, oeuvre] of [
		['jardin:veni-creator-spiritus', /pentecote/],
		['jardin:magnificat', /visitation/],
		['juillet1878:neuvaine-sainte-anne', /anne|couronne|naissance|famille/],
		['janvier:litanies-sainte-face-ecriture', /face/]
	] as const) {
		await page.goto(page_(id));
		await expect(image(page)).toHaveCount(1);
		await expect(image(page)).toHaveAttribute('src', oeuvre);
		await expect.poll(() => image(page).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
		await expect(page.locator('main .illustration figcaption a')).toBeVisible();
		const h = page.viewportSize()!.height;
		expect((await image(page).boundingBox())!.y, id).toBeLessThan(h * 0.6);
		expect((await page.locator('article.texte').boundingBox())!.y, id).toBeLessThan(h);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		// l'ouvrage nommé à côté de l'œuvre reste dans l'en-tête, même long
		const cartouche = (await page.locator('main header .cartouche').first().boundingBox())!;
		const tete = (await page.locator('main header').first().boundingBox())!;
		expect(cartouche.x + cartouche.width, id).toBeLessThanOrEqual(tete.x + tete.width + 1);
	}
	// les notes d'un long usage se déplient
	await page.goto(page_('juillet1878:neuvaine-sainte-anne'));
	const notes = page.locator('details.usage');
	await expect(notes.locator('p')).toBeHidden();
	await notes.locator('summary').click();
	await expect(notes.locator('p')).toContainText('Du 17 au 25 juillet');
	expect(erreurs).toEqual([]);
});

test('la même au retour ; sans œuvre à la modification, au mode église et à l’impression', async ({ page }) => {
	await page.goto(page_('paroissien:angelus'));
	const src = await image(page).getAttribute('src');
	await page.reload();
	await expect(image(page)).toHaveAttribute('src', src!);
	await page.emulateMedia({ media: 'print' });
	await expect(image(page)).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await page.evaluate(() => document.documentElement.setAttribute('data-eglise', ''));
	await expect(page.locator('main h1')).toBeVisible();
	await expect(image(page)).toBeHidden();
	await page.evaluate(() => document.documentElement.removeAttribute('data-eglise'));
	await page.getByRole('button', { name: 'Modifier' }).click();
	await expect(page.getByRole('button', { name: 'Enregistrer' })).toBeVisible();
	await expect(image(page)).toHaveCount(0);
});

test('la fiche d’une dévotion a son œuvre', async ({ page }) => {
	await page.goto('/devotions');
	await page.locator('main a[href^="/devotions/plan"]').first().click();
	await expect(page.locator('main h1')).toBeVisible();
	await expect(image(page)).toHaveCount(1);
});
