// La solennité du jour se voit (docs/conception/SOLENNITE_2026-12-28.md) : un seul degré, calculé par `solennite()`
// (calendrier.ts), règle les ornements de l'arche dans les deux directions. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const JOURS = [
	['2026-12-25', 'premiere'], // Noël
	['2027-02-02', 'deuxieme'], // Purification
	['2027-01-12', 'ordinaire'], // semi-double en blanc
	['2027-02-14', 'ordinaire'], // 1er dimanche de Carême, de 1re classe, en violet
	['2027-03-26', 'nue'] // Vendredi saint
] as const;

/** Contraste du nom du jour sur le fond où il est posé : l'arche en latin, la page en grec (WCAG). */
const contraste = (page: Page, da: string) =>
	page.locator('.arche h1').evaluate((el, grec) => {
		const lum = (c: string) => {
			const x = document.createElement('canvas').getContext('2d')!;
			x.fillStyle = c;
			x.fillRect(0, 0, 1, 1);
			const [r, v, b] = [...x.getImageData(0, 0, 1, 1).data].map((n) => {
				const s = n / 255;
				return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * v + 0.0722 * b;
		};
		const fond = grec
			? getComputedStyle(document.documentElement).getPropertyValue('--hs-fond').trim()
			: getComputedStyle(el.closest('.arche')!).backgroundColor;
		const [a, b] = [lum(getComputedStyle(el).color), lum(fond)];
		return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
	}, da === 'grecque');

for (const da of ['latine', 'grecque'])
	for (const theme of ['jour', 'nuit'])
		test(`${da}, ${theme} : l’arche s’orne selon le rang du jour`, async ({ page }) => {
			test.setTimeout(180_000);
			await page.addInitScript(
				([d, t]) => {
					sessionStorage.setItem('accueil-vu', '1');
					localStorage.setItem('hs-da', d);
					localStorage.setItem('hs-theme', t);
					// ici, les ornements du rang seuls ; l'habit propre de la fête, posé par-dessus, a son test (habits.spec.ts)
					localStorage.setItem('hs-habits', 'non');
				},
				[da, theme]
			);
			for (const [date, degre] of JOURS) {
				await page.goto(`/?date=${date}`);
				const arche = page.locator('.arche');
				await expect(arche.locator('.illustration')).toBeVisible({ timeout: 60_000 });
				await expect(arche).toHaveAttribute('data-solennite', degre);
				const fete = degre === 'premiere' || degre === 'deuxieme';
				await expect(arche.locator('h1.fete')).toHaveCount(fete ? 1 : 0);
				if (da === 'latine') {
					// second filet : 2e et 1re classe ; pièces d'angle et laurier : 1re classe ; rien au Triduum
					expect(await arche.evaluate((e) => getComputedStyle(e, '::before').display !== 'none')).toBe(fete);
					await expect(arche.locator('.coin:visible')).toHaveCount(degre === 'premiere' ? 2 : 0);
					await expect(arche.locator('.rameau:visible')).toHaveCount(degre === 'premiere' ? 1 : 0);
					await expect(arche.locator('.pattee:visible')).toHaveCount(degre === 'nue' ? 0 : 2);
				} else {
					// tapis de fleurs ôté au Triduum ; ligne de base doublée en 1re classe
					const niche = arche.locator('.niche');
					const s = await niche.evaluate((e) => ({
						motif: getComputedStyle(e).borderImageSource,
						base: getComputedStyle(e, '::before').borderBottomStyle
					}));
					expect(s.motif.includes('svg')).toBe(degre !== 'nue');
					expect(s.base).toBe(degre === 'premiere' ? 'double' : 'solid');
					await expect(arche.locator('.coin:visible, .rameau:visible, .pattee:visible')).toHaveCount(0);
				}
				expect(await contraste(page, da)).toBeGreaterThanOrEqual(4.5);
				expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
			}
		});

test('le bandeau du haut : or pour Noël, blanc le Jeudi saint', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	for (const [date, jeton] of [
		['2026-12-25', '--hs-lit-or'],
		['2027-03-25', '--hs-lit-blanc']
	]) {
		await page.goto(`/?date=${date}`);
		await expect(page.locator('.arche .illustration')).toBeVisible({ timeout: 60_000 });
		expect(await page.locator('.bandeau').getAttribute('style')).toContain(`var(${jeton})`);
	}
});
