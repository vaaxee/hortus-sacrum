import { expect, test } from '@playwright/test';

/**
 * La page du jour imprimée (média « print ») : les encres du jour, même depuis le thème sombre, dans les trois directions ;
 * le nom de la fête garde sa marge sous l'arc, que la fête ait un habit ou non.
 */
const FETES: [string, string][] = [
	['Noël', '2026-12-25'],
	['la Transfiguration', '2027-08-06'],
	['la Visitation, sans habit', '2027-07-02'],
	['la Dédicace du Latran, sans habit', '2027-11-09']
];

for (const da of ['latine', 'grecque', 'francaise'])
	test(`impression, direction ${da} : encres foncées et nom à l’aise sous l’arc`, async ({ page }) => {
		test.setTimeout(180_000);
		await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
		await page.addInitScript((d) => {
			localStorage.setItem('hs-da', d);
			localStorage.setItem('hs-theme-heure', 'non');
			localStorage.setItem('hs-theme', 'nuit');
		}, da);
		for (const [fete, date] of FETES) {
			await page.emulateMedia({ media: 'screen' });
			await page.goto(`/?date=${date}`);
			await expect(page.locator('.arche h1')).toBeVisible({ timeout: 60_000 });
			await expect(page.locator('html')).toHaveAttribute('data-theme', 'nuit');
			await page.evaluate(() => document.fonts.ready);
			await page.emulateMedia({ media: 'print' });
			const { pales, marge } = await page.evaluate(() => {
				// luminance relative et contraste (WCAG) sur le papier blanc, l'opacité comptée
				const toile = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
				const contraste = (couleur: string) => {
					toile.fillStyle = '#fff';
					toile.fillRect(0, 0, 1, 1);
					toile.fillStyle = couleur;
					toile.fillRect(0, 0, 1, 1);
					const [r, v, b] = [...toile.getImageData(0, 0, 1, 1).data].map((c) => {
						const x = c / 255;
						return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
					});
					return 1.05 / (0.2126 * r + 0.7152 * v + 0.0722 * b + 0.05);
				};
				const arche = document.querySelector('.arche')!;
				const pales = new Set<string>();
				const marcheur = document.createTreeWalker(document.querySelector('.hs')!, NodeFilter.SHOW_TEXT);
				while (marcheur.nextNode()) {
					const e = marcheur.currentNode.parentElement!;
					const texte = marcheur.currentNode.textContent!.trim();
					// l'arche garde, sur son propre fond, la couleur liturgique du jour ; les boutons pleins, la leur
					if (!texte || !e.checkVisibility() || arche.contains(e) || e.closest('button.principal, .bouton.principal')) continue;
					const c = contraste(getComputedStyle(e).color);
					if (c < 3) pales.add(`${texte.slice(0, 30)} (${c.toFixed(1)})`);
				}
				const a = arche.getBoundingClientRect();
				const plage = document.createRange();
				plage.selectNodeContents(arche.querySelector('h1')!);
				const cintre = parseFloat(getComputedStyle(arche).borderTopLeftRadius) > 0 ? Math.min(a.width / 2, a.height) : 0;
				const marge = Math.min(
					...[...plage.getClientRects()].map((l) => {
						const bord = Math.min(l.left - a.left, a.right - l.right, l.top - a.top);
						const y = a.top + cintre - l.top;
						if (!cintre || y <= 0) return bord;
						const x = Math.max(a.left + a.width / 2 - l.left, l.right - a.left - a.width / 2);
						return Math.min(bord, cintre - Math.hypot(x, y));
					})
				);
				return { pales: [...pales], marge };
			});
			expect(pales, `${fete} : encres trop pâles sur le papier`).toEqual([]);
			if (da !== 'grecque') expect(marge, `${fete} : marge du nom`).toBeGreaterThan(14);
		}
	});
