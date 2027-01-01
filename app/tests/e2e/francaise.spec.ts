// La direction française, « saint Louis et Louis XIV » (docs/conception/DIRECTION_FRANCAISE_2026-12-31.md) : choisie dans les
// réglages, cadre doré de Versailles en clair, voûte de la Sainte-Chapelle en sombre. Les directions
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
const style = (page: Page, sel: string, prop: string) =>
	page
		.locator(sel)
		.first()
		.evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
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
	test(`${theme} : le décor de l’image du jour dit le rang`, async ({ page }) => {
		test.setTimeout(180_000);
		await ouvrir(page, 'francaise', theme);
		const cadres = new Set<string>();
		for (const [degre, date] of Object.entries(DEGRES)) {
			await page.goto(`/?date=${date}`);
			await pret(page);
			const arche = page.locator('.arche.pyle');
			await expect(arche).toHaveAttribute('data-solennite', degre);
			await expect(arche.locator('.illustration.pleine img')).toBeVisible();
			const niche = '.arche.pyle .illustration.pleine .niche';
			cadres.add((await style(page, niche, 'box-shadow')) + (await style(page, niche, 'border-image-source')));
			// le Triduum n'a ni moulure ni voûte
			if (theme === 'jour') expect((await style(page, niche, 'border-image-source')).includes('cadre')).toBe(degre !== 'nue');
			else expect((await pseudo(page, '.arche.pyle', '::before', 'display')) === 'block').toBe(degre !== 'nue');
			// une seule frise sous le nom : celle du clair ou celle du sombre
			if (degre === 'premiere') await expect(arche.locator('.rameau .bande').filter({ visible: true })).toHaveCount(1);
			// rien ne déborde, l'image et le nom du jour sont dans l'axe
			const m = await arche.evaluate((e) => {
				const axe = (x: Element) => {
					const r = x.getBoundingClientRect();
					return (r.left + r.right) / 2;
				};
				const a = axe(e);
				return {
					nom: axe(e.querySelector('h1')!) - a,
					image: axe(e.querySelector('.niche')!) - a,
					page: document.documentElement.scrollWidth - innerWidth
				};
			});
			expect(Math.abs(m.nom)).toBeLessThan(1);
			expect(Math.abs(m.image)).toBeLessThan(1);
			expect(m.page).toBeLessThanOrEqual(0);
		}
		expect(cadres.size).toBe(4);
	});

for (const theme of CLARTES)
	test(`${theme} : une grande fête pose son cadre sur l’arche, à la place du décor`, async ({ page }) => {
		await ouvrir(page, 'francaise', theme, 'oui');
		await page.goto('/?date=2026-12-25');
		await pret(page);
		await expect(page.locator('html')).toHaveAttribute('data-fete', 'noel');
		const arche = page.locator('.arche.pyle.en-fete');
		await expect(arche.locator('.cadre-fete svg')).toBeVisible();
		expect(await pseudo(page, '.arche.pyle', '::before', 'background-image')).toBe('none');
		expect(await style(page, '.arche.pyle .niche', 'border-image-source')).toBe('none');
		const m = await arche.evaluate((e) => {
			const a = e.getBoundingClientRect();
			const c = [...e.querySelectorAll('.cadre-fete svg')].map((s) => s.getBoundingClientRect()).find((r) => r.width)!;
			return { axe: (c.left + c.right) / 2 - (a.left + a.right) / 2, page: document.documentElement.scrollWidth - innerWidth };
		});
		expect(Math.abs(m.axe)).toBeLessThan(1);
		expect(m.page).toBeLessThanOrEqual(0);
	});

for (const theme of CLARTES)
	test(`${theme} : titres et lettrine en Cormorant Garamond, le texte en EB Garamond`, async ({ page }) => {
		await ouvrir(page, 'francaise', theme);
		await page.goto(PRIERE);
		const texte = 'article.texte .lecture > p';
		await expect(page.locator(texte).first()).toBeVisible({ timeout: 60_000 });
		expect(await style(page, 'h1', 'font-family')).toMatch(/^"?Cormorant Garamond/);
		expect(await style(page, texte, 'font-family')).toMatch(/^"?EB Garamond/);
		// un J descend sous la ligne : plus petit, il ne touche pas la ligne suivante
		await expect(page.locator('article.texte .lecture').first()).toHaveClass(/queue/);
		const corps = parseFloat(await style(page, texte, 'font-size'));
		expect(parseFloat(await pseudo(page, texte, '::first-letter', 'font-size')) / corps).toBeCloseTo(2.7, 1);
		// une phrase entière prise pour titre se lit en romain
		await page.goto(LONGUE);
		await expect(page.locator('h1.long')).toBeVisible({ timeout: 60_000 });
		expect(await style(page, 'h1.long', 'font-family')).toMatch(/^"?EB Garamond/);
	});

test('fin de page : la vigne et le blé en latine et en française, la palmette en grecque ; plus de tête ailée', async ({ browser }) => {
	for (const da of ['latine', 'francaise', 'grecque'] as const) {
		const page = await browser.newPage();
		await ouvrir(page, da, 'jour');
		await page.goto(PRIERE);
		const cul = page.locator('.cul');
		await cul.scrollIntoViewIfNeeded({ timeout: 60_000 });
		const pampre = cul.locator('img.pampre');
		if (da === 'grecque') {
			await expect(pampre).toBeHidden();
			await expect(cul.locator('svg')).toBeVisible();
		} else {
			await expect(pampre).toBeVisible();
			await expect.poll(() => pampre.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
			await expect(cul.locator('svg')).toBeHidden();
		}
		await page.close();
	}
});

for (const da of ['latine', 'grecque'] as const)
	test(`${da} : aucun motif français ne paraît`, async ({ page }) => {
		await ouvrir(page, da, 'nuit');
		await page.goto('/?date=2026-12-25');
		await pret(page);
		await expect(page.locator('.lisiere').first()).toBeHidden();
		await expect(page.locator('.arc.da-francaise').first()).toBeHidden();
		expect(await pseudo(page, '.arche.pyle', '::before', 'background-image')).toBe('none');
	});

test('imprimée depuis le sombre, la page prend l’encre du clair', async ({ page }) => {
	await ouvrir(page, 'francaise', 'nuit');
	await page.goto(PRIERE);
	const p = page.locator('article.texte .lecture > p').first();
	await expect(p).toBeVisible({ timeout: 60_000 });
	await page.emulateMedia({ media: 'print' });
	expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(29, 26, 21)');
});
