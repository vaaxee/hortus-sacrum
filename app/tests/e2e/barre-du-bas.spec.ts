// La barre du bas (docs/conception/BARRE_DU_BAS_2026-12-31.md) : Aujourd'hui au milieu dans son médaillon, perles de l'avancée,
// raccourcis à l'appui long, barre qui s'efface en descendant. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const NOMS = ['Lecture', 'Prières', 'Aujourd’hui', 'Dévotions', 'Calendrier'];
const FORMATS = [
	[320, 568],
	[375, 667],
	[393, 852],
	[430, 932]
] as const;

test.beforeEach(async ({ page }, info) => {
	test.skip(info.project.name !== 'telephone', 'la barre du bas est celle du téléphone');
	test.setTimeout(120_000);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

const barre = (page: Page) => page.locator('nav.onglets');
const onglet = (page: Page, nom: string) => barre(page).getByRole('link', { name: nom, exact: true });
const dorees = (page: Page) => barre(page).locator('.perle.doree');
async function ouvrir(page: Page, chemin = '/') {
	await page.goto(chemin);
	if (chemin === '/') await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	else await expect(page.locator('main h1').first()).toBeVisible({ timeout: 60_000 });
}
/** Un vrai doigt (événements tactiles), posé jusqu'à l'ouverture du menu ; rend de quoi le glisser et le lever. */
async function appuiLong(page: Page, nom: string) {
	const r = (await onglet(page, nom).boundingBox())!;
	const cdp = await page.context().newCDPSession(page);
	const doigt = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) =>
		cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
	await doigt('touchStart', r.x + r.width / 2, r.y + r.height / 2);
	await expect(page.locator('.raccourcis')).toBeVisible();
	return { glisser: (x: number, y: number) => doigt('touchMove', x, y), lever: () => doigt('touchEnd') };
}
/** Un vrai geste : la molette, comme le doigt, compte ; un défilement voulu par l'app, non. */
async function descendre(page: Page, y: number) {
	await page.mouse.move(150, 300);
	for (let k = 0; k < 6; k++) {
		await page.mouse.wheel(0, y / 6);
		await page.waitForTimeout(40);
	}
}

test('cinq onglets, Aujourd’hui au milieu ; zones de 44 points, noms séparés, sur quatre formats d’iPhone', async ({ page }) => {
	// sans habit de fête : la frise des grandes fêtes ajoute 10 points
	await page.addInitScript(() => localStorage.setItem('hs-habits', 'non'));
	await ouvrir(page, '/lecture');
	await expect(page.locator('html')).not.toHaveAttribute('data-fete');
	await expect(barre(page).locator('.nom')).toHaveText(NOMS);
	for (const [width, height] of FORMATS) {
		await page.setViewportSize({ width, height });
		const m = await barre(page).evaluate((nav) => {
			const a = [...nav.querySelectorAll('a')].map((x) => x.getBoundingClientRect());
			const n = [...nav.querySelectorAll('.nom')].map((x) => x.getBoundingClientRect());
			const r = nav.querySelector('.medaillon')!.getBoundingClientRect();
			return {
				cible: Math.min(...a.map((x) => Math.min(x.width, x.height))),
				ecart: Math.min(n[0].left, innerWidth - n[4].right, ...n.slice(1).map((x, i) => x.left - n[i].right)),
				axe: Math.abs(r.left + r.width / 2 - innerWidth / 2),
				rond: Math.abs(r.width - r.height),
				hauteur: nav.getBoundingClientRect().height
			};
		});
		expect(m.cible, `${width}`).toBeGreaterThanOrEqual(44);
		expect(m.ecart, `${width}`).toBeGreaterThan(1);
		expect(m.axe, `${width}`).toBeLessThan(1);
		expect(m.rond, `${width}`).toBeLessThan(0.5);
		expect(m.hauteur, `${width}`).toBeLessThan(60);
	}
});

test('les perles se dorent avec les prières du jour, aussi loin d’Aujourd’hui et après un rechargement', async ({ page }) => {
	await ouvrir(page);
	await expect(barre(page).locator('.perle')).toHaveCount(12);
	await expect(page.locator('#avancee-du-jour')).toHaveText(/^0 sur \d+$/);
	await expect(dorees(page)).toHaveCount(0);
	await page.locator('li[id^="ligne-"] button.case').first().click();
	await expect(page.locator('#avancee-du-jour')).toHaveText(/^1 sur \d+$/);
	const n = await dorees(page).count();
	expect(n).toBeGreaterThan(0);
	// le même compte que le bilan du jour
	const compte = (await page.locator('#avancee-du-jour').textContent())!.replace(' sur ', ' / ');
	await expect(page.locator('details.bilan summary').first()).toContainText(compte);
	await onglet(page, 'Prières').click();
	await expect(page).toHaveURL(/\/prieres$/);
	await expect(dorees(page)).toHaveCount(n);
	// ouverte ailleurs que sur Aujourd'hui, la barre compte elle-même, et trouve pareil
	await page.goto('/calendrier');
	await expect(page.locator('#avancee-du-jour')).toHaveText(compte.replace(' / ', ' sur '), { timeout: 30_000 });
	await expect(dorees(page)).toHaveCount(n);
});

test('appui long : les raccourcis s’ouvrent sans changer de page ; on glisse, on lâche, la page s’ouvre', async ({ page }) => {
	await ouvrir(page, '/prieres');
	let doigt = await appuiLong(page, 'Calendrier');
	const liens = page.locator('.raccourcis a');
	await expect(liens).toHaveText(['Le mois', 'La semaine', 'L’année']);
	const cadre = (await page.locator('.raccourcis').boundingBox())!;
	expect(cadre.x).toBeGreaterThanOrEqual(0);
	expect(cadre.x + cadre.width).toBeLessThanOrEqual(page.viewportSize()!.width);
	await expect.poll(async () => (await liens.nth(1).boundingBox())!.height).toBeGreaterThanOrEqual(44);
	const r = (await liens.nth(1).boundingBox())!;
	await doigt.glisser(r.x + 40, r.y + r.height / 2);
	await expect(liens.nth(1)).toHaveClass(/vise/);
	await doigt.lever();
	await expect(page).toHaveURL(/\/calendrier\/semaine$/);
	await expect(page.locator('.raccourcis')).toHaveCount(0);
	// lâché sur l'onglet : le menu reste, la page n'a pas changé ; un toucher à côté le ferme
	doigt = await appuiLong(page, 'Lecture');
	await doigt.lever();
	await expect(page.locator('.raccourcis')).toBeVisible();
	await expect(page).toHaveURL(/\/calendrier\/semaine$/);
	await page.mouse.click(150, 120);
	await expect(page.locator('.raccourcis')).toHaveCount(0);
	// et le toucher simple marche toujours
	await onglet(page, 'Lecture').click();
	await expect(page).toHaveURL(/\/lecture$/);
});

test('tous les raccourcis mènent à une page de l’app', async ({ page }) => {
	await ouvrir(page, '/prieres');
	const adresses = new Set<string>();
	for (const nom of NOMS) {
		await onglet(page, nom).focus();
		await page.keyboard.press('ArrowUp');
		await expect(page.locator('.raccourcis a').first()).toBeFocused();
		for (const a of await page.locator('.raccourcis a').all()) adresses.add((await a.getAttribute('href'))!);
		await page.keyboard.press('Escape');
		await expect(onglet(page, nom)).toBeFocused();
	}
	expect(adresses.size).toBeGreaterThan(10);
	for (const a of adresses) {
		await page.goto(a);
		await expect(page.locator('main h1').first(), a).toBeVisible({ timeout: 60_000 });
		await expect(page.getByText('Page introuvable'), a).toHaveCount(0);
	}
});

test('la barre s’efface quand on descend, le médaillon la rappelle sans quitter la page', async ({ page }) => {
	await ouvrir(page, '/prieres');
	await descendre(page, 600);
	await expect(barre(page)).toHaveClass(/effacee/);
	await expect.poll(async () => (await onglet(page, 'Lecture').boundingBox())!.y).toBeGreaterThan(page.viewportSize()!.height - 30);
	// remonter un peu la ramène
	await descendre(page, -90);
	await expect(barre(page)).not.toHaveClass(/effacee/);
	await descendre(page, 400);
	await expect(barre(page)).toHaveClass(/effacee/);
	await page.waitForTimeout(400);
	const { width, height } = page.viewportSize()!;
	await page.mouse.click(width / 2, height - 14);
	await expect(barre(page)).not.toHaveClass(/effacee/);
	await expect(page).toHaveURL(/\/prieres$/);
	// un défilement voulu par l'app ne l'efface pas
	await page.evaluate(() => scrollTo(0, 0));
	await page.waitForTimeout(400);
	await page.evaluate(() => scrollTo(0, 900));
	await page.waitForTimeout(300);
	await expect(barre(page)).not.toHaveClass(/effacee/);
});

test('touché depuis Aujourd’hui, le médaillon mène à la prochaine prière', async ({ page }) => {
	await ouvrir(page);
	await page.locator('li[id^="ligne-"] button.case').first().click();
	await page.evaluate(() => scrollTo(0, 0));
	await onglet(page, 'Aujourd’hui').click();
	const suivante = page.locator('li[id^="ligne-"]:not(.fini)').first();
	await expect
		.poll(async () => {
			const r = (await suivante.boundingBox())!;
			return Math.abs(r.y + r.height / 2 - page.viewportSize()!.height / 2);
		})
		.toBeLessThan(45);
	await expect(page).toHaveURL(/\/$/);
});

test('mouvement réduit : ni soleil qui se lève, ni menu qui se déplie', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await ouvrir(page);
	expect(
		await barre(page)
			.locator('.soleil')
			.evaluate((e) => getComputedStyle(e).animationName)
	).toBe('none');
	expect(await barre(page).evaluate((e) => parseFloat(getComputedStyle(e).transitionDuration))).toBeLessThan(0.01);
	const doigt = await appuiLong(page, 'Lecture');
	expect(await page.locator('.raccourcis').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
	await doigt.lever();
});
