// Chaque prière ouverte montre une œuvre ancienne de son sujet, en grand au téléphone comme à l'ouverture des bréviaires, sur la page de gauche au livre ouvert.
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const page_ = (id: string) => '/prieres/' + encodeURIComponent(id) + '?date=2026-12-24';
const image = (page: Page) => page.locator('main .illustration img');

test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1')));

test('une seule œuvre, créditée, visible dès l’ouverture, et la prière suit de près', async ({ page }) => {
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
		const { width: l, height: h } = page.viewportSize()!;
		const boite = (await image(page).boundingBox())!;
		if (l < 1000) {
			// au téléphone : grande, entière dans l'écran, juste sous le titre ; la prière à moins d'un écran et demi
			expect(boite.width, id).toBeGreaterThan(l * 0.55);
			expect(boite.y + boite.height, id).toBeLessThan(h);
		} else expect(boite.y, id).toBeLessThan(h * 0.6);
		expect((await page.locator('article.texte').boundingBox())!.y, id).toBeLessThan(l < 1000 ? h * 1.5 : h);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		// l'ouvrage nommé à côté de l'œuvre reste dans l'en-tête, même long
		const cartouche = (await page.locator('main .marques .cartouche').first().boundingBox())!;
		const tete = (await page.locator('main .tete').boundingBox())!;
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

test('la place de l’œuvre et de son crédit est gardée : rien ne bouge quand elle arrive', async ({ page }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { deplacements: number[] };
		w.deplacements = [];
		new PerformanceObserver((l) => {
			for (const e of l.getEntries()) w.deplacements.push((e as unknown as { value: number }).value);
		}).observe({ type: 'layout-shift', buffered: true });
	});
	await page.goto(page_('jardin:magnificat'));
	await expect.poll(() => image(page).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
	const d = await page.evaluate(() => (window as unknown as { deplacements: number[] }).deplacements);
	expect(d.reduce((a, b) => a + b, 0)).toBeLessThan(0.05);
});

test('texte agrandi de moitié à 320 px : l’œuvre reste grande et tient dans la page', async ({ page }, info) => {
	test.skip(info.project.name !== 'telephone', 'téléphone');
	for (const da of ['latine', 'grecque']) {
		await page.addInitScript((d) => localStorage.setItem('hs-da', d), da);
		for (const chemin of [page_('jardin:magnificat'), page_('weber:stabat-mater'), '/devotions/plan%3Aneuvaine-de-noel']) {
			await page.goto(chemin);
			await expect(image(page)).toHaveCount(1);
			await page.addStyleTag({ content: 'html{font-size:150%!important}' });
			await page.setViewportSize({ width: 320, height: 640 });
			await expect
				.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), chemin)
				.toBeLessThanOrEqual(0);
			const niche = (await page.locator('main .illustration .niche').boundingBox())!;
			expect(niche.width, `${da} ${chemin}`).toBeGreaterThan(320 * 0.5);
			expect(niche.x, `${da} ${chemin}`).toBeGreaterThanOrEqual(0);
			expect(niche.x + niche.width, `${da} ${chemin}`).toBeLessThanOrEqual(320);
			await page.screenshot({ path: info.outputPath(`${da}-${chemin.replace(/\W+/g, '-')}.png`) });
		}
	}
});

test('la fiche d’une dévotion a son œuvre', async ({ page }) => {
	await page.goto('/devotions');
	await page.locator('main a[href^="/devotions/plan"]').first().click();
	await expect(page.locator('main h1')).toBeVisible();
	await expect(image(page)).toHaveCount(1);
});
