// Habit propre des grandes fêtes (docs/conception/HABITS_DE_FETE_2026-12-28.md) : posé d'après data/programme/habits.json,
// gardé pendant l'octave, cédé à une autre fête, réglable. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const LONGUE = '/prieres/olier1856%3Aresurrection-au-reveil'; // « ‹ Prières de M. Olier (La Journée chrétienne, 1856) »

async function preparer(page: Page, da = 'latine', theme = 'jour') {
	await page.addInitScript(
		([d, t]) => {
			sessionStorage.setItem('accueil-vu', '1');
			localStorage.setItem('hs-da', d);
			localStorage.setItem('hs-theme', t);
		},
		[da, theme]
	);
}
async function ouvrir(page: Page, date: string) {
	await page.goto(`/?date=${date}`);
	await expect(page.locator('.arche .illustration')).toBeVisible({ timeout: 60_000 });
}
const racine = (page: Page) => page.locator('html');
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const da of ['latine', 'grecque'])
	for (const theme of ['jour', 'nuit'])
		test(`${da}, ${theme} : la fête prend son habit, l’arche et les cartes restent d’aplomb`, async ({ page }) => {
			test.setTimeout(180_000);
			await page.setViewportSize({ width: 390, height: 844 });
			await preparer(page, da, theme);
			const fonds = new Set<string>();
			for (const [date, dessin] of [
				['2026-12-25', 'noel'],
				['2027-03-28', 'paques'],
				['2027-08-15', 'assomption'],
				['2027-08-06', 'transfiguration'] // le plus long mot
			]) {
				await ouvrir(page, date);
				await expect(racine(page)).toHaveAttribute('data-fete', dessin);
				// le bandeau du haut
				await expect(page.locator('.bandeau-haut.parement svg').first()).toBeVisible();
				fonds.add(
					await page.evaluate(
						() => getComputedStyle(document.documentElement).getPropertyValue('--fete-parement') + document.documentElement.dataset.fete
					)
				);
				const m = await page.evaluate(() => {
					const r = (e: Element | Range) => e.getBoundingClientRect();
					const h1 = document.querySelector('.arche h1')!;
					const nom = document.createRange();
					nom.selectNodeContents(h1);
					const [a, n, c] = [r(document.querySelector('.arche')!), r(nom), r(document.querySelector('.cartes')!)];
					return { arche: [a.left, a.right], nom: [n.left, n.right], cartes: [c.left, c.right] };
				});
				expect(m.nom[0]).toBeGreaterThanOrEqual(m.arche[0]);
				expect(m.nom[1]).toBeLessThanOrEqual(m.arche[1]);
				expect(Math.abs(m.arche[0] + m.arche[1] - 390)).toBeLessThanOrEqual(1);
				if (da === 'latine') {
					const cadre = page.locator('.arche .cadre-fete svg');
					await expect(cadre).toBeVisible();
					const b = (await cadre.boundingBox())!;
					// le cadre entoure l'arche de la même largeur partout, et s'aligne sur les cartes qui suivent
					expect(Math.abs(m.arche[0] - b.x - (b.x + b.width - m.arche[1]))).toBeLessThanOrEqual(1);
					expect(Math.abs(b.x - m.cartes[0])).toBeLessThanOrEqual(1);
					expect(Math.abs(b.x + b.width - m.cartes[1])).toBeLessThanOrEqual(1);
				}
				expect(await deborde(page)).toBeLessThanOrEqual(0);
			}
			expect(fonds.size).toBe(4);
		});

test('l’habit dure l’octave, cède à une autre fête, et n’est pas mis un jour ordinaire', async ({ page }) => {
	test.setTimeout(120_000);
	await preparer(page);
	await ouvrir(page, '2027-03-31'); // mercredi de Pâques
	await expect(racine(page)).toHaveAttribute('data-fete', 'paques');
	await ouvrir(page, '2026-12-26'); // saint Étienne
	await expect(racine(page)).not.toHaveAttribute('data-fete');
	await ouvrir(page, '2026-12-30'); // dans l'octave de Noël
	await expect(racine(page)).toHaveAttribute('data-fete', 'noel');
	await ouvrir(page, '2027-02-24'); // Quatre-Temps de Carême
	await expect(racine(page)).not.toHaveAttribute('data-fete');
});

test('le réglage ôte l’habit et s’en souvient', async ({ page }) => {
	test.setTimeout(120_000);
	await preparer(page);
	await page.goto('/profil/application/apparence');
	const case_ = page.getByLabel(/Habit des grandes fêtes/);
	await expect(case_).toBeChecked({ timeout: 60_000 });
	await case_.uncheck();
	await ouvrir(page, '2026-12-25');
	await expect(racine(page)).not.toHaveAttribute('data-fete');
	await expect(page.locator('.arche')).toHaveAttribute('data-solennite', 'premiere');
	await page.goto('/profil/application/apparence');
	await expect(case_).not.toBeChecked({ timeout: 60_000 });
	await case_.check();
	await ouvrir(page, '2026-12-25');
	await expect(racine(page)).toHaveAttribute('data-fete', 'noel');
});

for (const l of [320, 390, 820])
	test(`un long lien de retour ne passe pas sous le profil (${l} px)`, async ({ page }) => {
		await page.setViewportSize({ width: l, height: 844 });
		await preparer(page);
		await page.goto(LONGUE);
		const retour = page.locator('.retour').first();
		await expect(retour).toBeVisible({ timeout: 60_000 });
		// la page se remonte une fois le texte chargé : on mesure ce qui est affiché
		await expect(async () => {
			const [r, p] = [await retour.boundingBox(), await page.locator('.profil-haut').boundingBox()];
			expect(r!.x + r!.width).toBeLessThanOrEqual(p!.x);
		}).toPass({ timeout: 15_000 });
		expect(await deborde(page)).toBeLessThanOrEqual(0);
	});

test('mouvement réduit : l’habit n’ajoute aucune animation', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await preparer(page);
	await ouvrir(page, '2026-12-25');
	await expect(racine(page)).toHaveAttribute('data-fete', 'noel');
	const n = await page.evaluate(
		() =>
			document
				.querySelector('.arche')!
				.getAnimations({ subtree: true })
				.filter((a) => a.playState === 'running').length
	);
	expect(n).toBe(0);
});
