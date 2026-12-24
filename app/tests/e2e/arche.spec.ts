// L'arche d'Aujourd'hui (docs/conception/ARCHE_DU_JOUR_2026-12-24.md) : la couleur du jour, l'œuvre qui la remplit ou garde sa
// niche, les deux cartes dessous avec leur vignette, et le jour nouveau à minuit. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

async function ouvrir(page: Page, chemin: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(chemin);
	await expect(page.locator('.arche .illustration')).toBeVisible({ timeout: 60_000 });
}

test('la couleur liturgique du jour, et l’œuvre remplit l’arche ou garde sa niche', async ({ page }) => {
	test.setTimeout(120_000);
	const fonds = new Set<string>();
	for (const [date, couleur, remplie] of [
		['2026-12-24', 'violet', true],
		['2026-12-25', 'blanc', true],
		['2027-06-29', 'rouge', true],
		['2026-12-13', 'rose', true],
		['2027-03-26', 'noir', false]
	] as const) {
		await ouvrir(page, `/?date=${date}`);
		const arche = page.locator('.arche');
		await expect(arche).toHaveAttribute('data-couleur', couleur);
		await expect(page.locator('.illustration.pleine')).toHaveCount(remplie ? 1 : 0);
		fonds.add(await arche.evaluate((e) => getComputedStyle(e).backgroundColor));
		const [a, i] = await Promise.all([arche.boundingBox(), page.locator('.arche .niche').boundingBox()]);
		if (remplie) expect(Math.abs(a!.width - i!.width)).toBeLessThan(4);
		else expect(i!.width).toBeLessThan(a!.width * 0.7);
		// rien ne déborde de l'écran
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	}
	expect(fonds.size).toBe(5);
});

test('les deux cartes, côte à côte juste sous l’arche, chacune avec sa vignette', async ({ page }) => {
	await ouvrir(page, '/?date=2026-12-24');
	for (const nom of ['Communion', 'Communion spirituelle'])
		await expect(page.getByRole('button', { name: nom, exact: true })).toBeVisible();
	// mesurées ensemble : la page glisse encore un peu à l'entrée
	const [arche, une, deux] = await page.evaluate(() =>
		[...document.querySelectorAll('.arche, .cartes button')].map((e) => e.getBoundingClientRect().toJSON() as DOMRect)
	);
	expect(une.y).toBe(deux.y);
	expect(deux.x).toBeGreaterThan(une.x + une.width);
	expect(une.y - (arche.y + arche.height)).toBeLessThan(40);
	const images = await page.locator('.cartes img').evaluateAll((l) => l.map((i) => (i as HTMLImageElement).src));
	expect(new Set(images).size).toBe(2);
	// l'image de la carte ouverte est celle de sa vignette
	await page.getByRole('button', { name: 'Communion', exact: true }).click();
	const nom = images[0].split('/').pop()!;
	await expect(page.locator(`dialog img[src*="${nom}"], [role=dialog] img[src*="${nom}"]`).first()).toBeAttached();
});

test('à minuit, l’arche prend la couleur et l’œuvre du jour nouveau', async ({ page }) => {
	await page.clock.install({ time: new Date('2026-12-24T23:58:00+01:00') });
	await ouvrir(page, '/');
	await expect(page.locator('.arche')).toHaveAttribute('data-couleur', 'violet');
	const avant = await page.locator('.arche img').first().getAttribute('src');
	await page.clock.runFor(150_000);
	await expect(page.locator('.arche')).toHaveAttribute('data-couleur', 'blanc');
	await expect(page.locator('.arche img').first()).not.toHaveAttribute('src', avant!);
});
