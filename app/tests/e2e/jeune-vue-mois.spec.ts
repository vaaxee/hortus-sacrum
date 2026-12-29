// Vue Mois du calendrier : jeûnes et abstinences lus dans le calendrier (jeune_abstinence), une ligne par libellé ; plus de
// phrase écrite en dur. Le groupement est vérifié sur toute l'année par src/lib/calendrier.test.ts (observances).
import { expect, test, type Page } from '@playwright/test';

async function mois(page: Page, m: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(`/calendrier?m=${m}`);
	await expect(page.locator('.jeunes p').first()).toBeVisible({ timeout: 60_000 });
	return page.locator('.jeunes p');
}
const texte = async (page: Page, m: string) => (await (await mois(page, m)).allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());

test('décembre 2026 : jeûne avec abstinence et abstinence séparés, rien le vendredi de Noël', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	const lignes = await texte(page, '2026-12');
	expect(lignes.map((l) => l.toLowerCase())).toEqual([
		'jeûne et abstinence 16 (mer.), 18 (ven.), 19 (sam.), 24 (jeu.).',
		'abstinence 4 (ven.), 11 (ven.).'
	]);
	await expect(page.locator('.jeunes')).not.toContainText('tous les vendredis');
	await expect(page.locator('.jeunes')).not.toContainText('25');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('janvier et mars 2027 : les libellés nuancés du calendrier gardent leur ligne', async ({ page }) => {
	const janvier = await texte(page, '2027-01');
	expect(janvier[0]).toMatch(/^Abstinence \(sauf là où la Circoncision est fête de précepte\) 1 \(ven\.\)\.$/i);
	expect(janvier[1]).toMatch(/^Abstinence 8 \(ven\.\), 15 \(ven\.\), 22 \(ven\.\), 29 \(ven\.\)\.$/i);
	const mars = await texte(page, '2027-03');
	expect(mars).toHaveLength(3);
	// la date et son jour ne se séparent pas en fin de ligne
	expect(await page.locator('.jeunes').textContent()).toContain('12\u00a0(ven.)');
	expect(mars[1]).toMatch(/^Jeûne et abstinence jusqu’à midi 27 \(sam\.\)\.$/i);
	expect(mars[2]).toMatch(/^Jeûne 1 \(lun\.\)/i);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
