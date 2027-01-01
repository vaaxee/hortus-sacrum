// Une seule langue à l'écran, l'autre sous le bouton « Latin » ou « Français » (décision de l'utilisateur, 31 déc. 2026).
import { expect, test, type Page } from '@playwright/test';

const priere = (id: string) => `/prieres/${encodeURIComponent(id)}`;
const bouton = (page: Page, name: 'Latin' | 'Français') => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

test('agonisants : le français seul ; le latin se déplie, au clavier aussi, et le choix se garde pour elle seule', async ({ page }) => {
	await page.goto(priere('jardin:priere-pour-les-agonisants'));
	const latin = page.getByText('O clementissime Jesu');
	const b = bouton(page, 'Latin');
	await expect(b).toHaveAttribute('aria-expanded', 'false');
	await expect(latin).toBeHidden();
	const boite = (await b.boundingBox())!;
	// la surface à toucher, au doigt : 44 px, plus haute que le cadre
	const touche = await b.evaluate((e) => e.getBoundingClientRect().height - 2 * parseFloat(getComputedStyle(e, '::before').top));
	expect(touche).toBeGreaterThanOrEqual(44);
	expect(boite.width).toBeGreaterThanOrEqual(44);
	await b.focus();
	await page.keyboard.press('Enter');
	await expect(latin).toBeVisible();
	await expect(b).toHaveAttribute('aria-expanded', 'true');
	await expect(b).toBeFocused();
	await page.reload();
	await expect(latin).toBeVisible();
	await page.goto(priere('paroissien:angelus'));
	await expect(bouton(page, 'Latin')).toHaveAttribute('aria-expanded', 'false');
	await expect(page.locator('[lang="la"]')).toHaveCount(0);
});

test('Salve Regina : le latin d’abord, le français sous le bouton', async ({ page }) => {
	await page.goto(priere('beringer:salve-regina'));
	await expect(page.getByText('Salve, Regina, mater')).toBeVisible();
	await expect(page.locator('.strophe .fr')).toHaveCount(0);
	await bouton(page, 'Français').click();
	await expect(page.locator('.strophe .fr').first()).toBeVisible();
});

test('page d’une pratique : l’Angélus en français, le latin déplié après chaque verset, sans saut de page', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:angelus') + '?date=2026-12-24');
	const b = bouton(page, 'Latin').first();
	await expect(b).toBeVisible();
	const latin = page.getByText('Angelus Domini nuntiavit');
	await expect(latin).toBeHidden();
	await b.scrollIntoViewIfNeeded();
	const avant = (await b.boundingBox())!.y;
	await b.click();
	await expect(latin).toBeVisible();
	expect(Math.abs((await b.boundingBox())!.y - avant)).toBeLessThan(3);
	await b.click();
	await expect(latin).toBeHidden();
});

test('à l’impression : ni bouton, ni langue repliée', async ({ page }) => {
	await page.goto('/imprimer/livret?t=paroissien:angelus');
	await expect(bouton(page, 'Latin')).toBeVisible();
	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('button.langue')).toBeHidden();
	await expect(page.getByText('Angelus Domini nuntiavit')).toBeHidden();
	await expect(page.getByText('annonça à Marie').first()).toBeVisible();
});

test('l’invocation du soir : le français, et le latin de l’Enchiridion sous le bouton', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=2027-01-13');
	const francais = page.getByText('rendez mon cœur semblable au vôtre');
	const latin = page.getByText('Iesu, mitis et humilis corde, fac cor nostrum secundum Cor tuum.');
	await expect(francais).toBeVisible({ timeout: 60_000 });
	await expect(latin).toBeHidden();
	// son bouton est le premier avant l'invocation
	await francais.locator('xpath=preceding::button[normalize-space(.)="Latin"][1]').click();
	await expect(latin).toBeVisible();
	await expect(francais).toBeVisible();
});
