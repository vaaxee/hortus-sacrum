// La direction française, « le vitrail et le missel » (docs/conception/DIRECTION_FRANCAISE_2026-12-28.md) : choisie dans les
// réglages, missel du Grand Siècle en clair, verrière en arc brisé et titres en lettre de forme en sombre. Les directions
// latine et grecque n'en reçoivent rien, et la latine reste celle d'office. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

type Da = 'latine' | 'grecque' | 'francaise';
const CLARTES = ['jour', 'nuit'] as const;
const DEGRES = { ordinaire: '2027-01-12', deuxieme: '2027-02-02', premiere: '2026-12-25', nue: '2027-03-26' };
const LONGUE = '/prieres/' + encodeURIComponent('gautier1897:vie-vie-chretienne');
const PRIERE = '/prieres/' + encodeURIComponent('desgenettes:priere-salut-de-la-france');

/** `habits` : l'habit des grandes fêtes, éteint sauf demande, pour voir l'arche graduée de la direction elle-même. */
async function ouvrir(page: Page, da: Da | null, theme: string, habits: 'oui' | 'non' = 'non') {
	await page.addInitScript(
		([d, t, habits]) => {
			sessionStorage.setItem('accueil-vu', '1');
			if (d) localStorage.setItem('hs-da', d);
			localStorage.setItem('hs-theme', t!);
			localStorage.setItem('hs-habits', habits!);
		},
		[da, theme, habits]
	);
}
const pret = (page: Page) => expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
const pseudo = (page: Page, sel: string, quoi: string, prop: string) =>
	page
		.locator(sel)
		.first()
		.evaluate((e, [q, p]) => getComputedStyle(e, q).getPropertyValue(p), [quoi, prop] as const);

test('choisie dans les réglages, elle s’applique sans recharger et se garde ; la latine reste celle d’office', async ({ page }) => {
	await ouvrir(page, null, 'jour');
	await page.goto('/profil/application/apparence');
	const racine = page.locator('html');
	await expect(racine).toHaveAttribute('data-da', 'latine', { timeout: 60_000 });
	const choix = page.getByText('Française', { exact: true });
	await choix.scrollIntoViewIfNeeded();
	await choix.click();
	await expect(racine).toHaveAttribute('data-da', 'francaise');
	await expect(racine).toHaveAttribute('data-clarte', 'jour');
	expect(await page.evaluate(() => localStorage.getItem('hs-da'))).toBe('francaise');
	const autre = await page.context().newPage();
	await autre.goto('/prieres');
	await expect(autre.locator('html')).toHaveAttribute('data-da', 'francaise');
});

for (const theme of CLARTES)
	test(`${theme} : la forme de l’arche et son cadre disent le rang du jour`, async ({ page }) => {
		test.setTimeout(180_000);
		await ouvrir(page, 'francaise', theme);
		const cadres = new Set<string>();
		for (const [degre, date] of Object.entries(DEGRES)) {
			await page.goto(`/?date=${date}`);
			await pret(page);
			const arche = page.locator('.arche.pyle');
			await expect(arche).toHaveAttribute('data-solennite', degre);
			const masque = await arche.evaluate((e) => getComputedStyle(e).maskImage);
			if (theme === 'nuit') {
				expect(masque).toContain('svg');
				cadres.add(
					(await pseudo(page, '.arche.pyle', '::before', 'background-image')) +
						(await pseudo(page, '.arche.pyle', '::after', 'background-image'))
				);
			} else {
				expect(masque).toBe('none');
				cadres.add(
					(await pseudo(page, '.arche.pyle', '::after', 'content')) +
						(await pseudo(page, '.arche.pyle', '::after', 'background-image')) +
						(await pseudo(page, '.arche.pyle', '::after', 'box-shadow'))
				);
			}
			// rien ne déborde, et le nom du jour est dans l'axe
			const m = await arche.evaluate((e) => {
				const a = e.getBoundingClientRect();
				const h = e.querySelector('h1')!.getBoundingClientRect();
				return { axe: (h.left + h.right) / 2 - (a.left + a.right) / 2, page: document.documentElement.scrollWidth - innerWidth };
			});
			expect(Math.abs(m.axe)).toBeLessThan(1);
			expect(m.page).toBeLessThanOrEqual(0);
		}
		expect(cadres.size).toBe(4);
	});

for (const theme of CLARTES)
	test(`${theme} : une grande fête pose son cadre sur l’arche, en arc brisé la nuit`, async ({ page }) => {
		await ouvrir(page, 'francaise', theme, 'oui');
		await page.goto('/?date=2026-12-25');
		await pret(page);
		await expect(page.locator('html')).toHaveAttribute('data-fete', 'noel');
		const arche = page.locator('.arche.pyle.en-fete');
		await expect(arche.locator('.cadre-fete svg.fr-nuit')).toBeVisible({ visible: theme === 'nuit' });
		await expect(arche.locator('.cadre-fete svg.fr-jour')).toBeVisible({ visible: theme === 'jour' });
		expect(await arche.evaluate((e) => getComputedStyle(e).maskImage)).toBe('none');
		expect(await pseudo(page, '.arche.pyle', '::after', 'content')).toBe('none');
		const m = await arche.evaluate((e) => {
			const a = e.getBoundingClientRect();
			const c = [...e.querySelectorAll('.cadre-fete svg')].map((s) => s.getBoundingClientRect()).find((r) => r.width)!;
			return { axe: (c.left + c.right) / 2 - (a.left + a.right) / 2, page: document.documentElement.scrollWidth - innerWidth };
		});
		expect(Math.abs(m.axe)).toBeLessThan(1);
		expect(m.page).toBeLessThanOrEqual(0);
	});

test('la lettre de forme ne sert qu’aux titres et aux lettrines, en sombre ; le texte reste en EB Garamond', async ({ page }) => {
	test.setTimeout(120_000);
	await ouvrir(page, 'francaise', 'nuit');
	await page.goto(PRIERE);
	const p = page.locator('article.texte .lecture > p').first();
	await expect(p).toBeVisible({ timeout: 60_000 });
	const famille = (sel: string) =>
		page
			.locator(sel)
			.first()
			.evaluate((e) => getComputedStyle(e).fontFamily);
	expect(await famille('h1')).toContain('Pirata One');
	expect(await pseudo(page, 'article.texte .lecture > p', '::first-letter', 'font-family')).toContain('Pirata One');
	expect(await famille('article.texte .lecture > p')).toMatch(/^"?EB Garamond/);
	await page.evaluate(() => document.fonts.ready);
	expect(await page.evaluate(() => document.fonts.check('32px "Pirata One"'))).toBe(true);
	// une phrase entière prise pour titre se lit en romain
	await page.goto(LONGUE);
	await expect(page.locator('h1.long')).toBeVisible({ timeout: 60_000 });
	expect(await famille('h1.long')).not.toContain('Pirata One');
	expect(await page.locator('h1.long').evaluate((e) => getComputedStyle(e).textTransform)).toBe('none');
});

test('en clair, ni lettre de forme ni police de plus à charger', async ({ page }) => {
	const polices: string[] = [];
	page.on('request', (r) => {
		if (r.url().includes('pirataone')) polices.push(r.url());
	});
	await ouvrir(page, 'francaise', 'jour');
	await page.goto(PRIERE);
	await expect(page.locator('article.texte .lecture > p').first()).toBeVisible({ timeout: 60_000 });
	expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/^"?EB Garamond/);
	expect(polices).toEqual([]);
});

for (const da of ['latine', 'grecque'] as const)
	test(`${da} : aucun motif français ne paraît`, async ({ page }) => {
		await ouvrir(page, da, 'nuit');
		await page.goto('/?date=2026-12-25');
		await pret(page);
		await expect(page.locator('.lisiere').first()).toBeHidden();
		await expect(page.locator('.arc.da-francaise').first()).toBeHidden();
		expect(await page.locator('.arche.pyle').evaluate((e) => getComputedStyle(e).maskImage)).toBe('none');
	});

test('imprimée depuis le sombre, la page prend l’encre du clair', async ({ page }) => {
	await ouvrir(page, 'francaise', 'nuit');
	await page.goto(PRIERE);
	const p = page.locator('article.texte .lecture > p').first();
	await expect(p).toBeVisible({ timeout: 60_000 });
	await page.emulateMedia({ media: 'print' });
	expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(29, 26, 21)');
	expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).fontFamily)).not.toContain('Pirata One');
});
