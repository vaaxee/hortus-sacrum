// Le calendrier se lit sans la couleur : nom de la couleur écrit à côté du rang, pastilles cernées d'encre (3:1 au moins, WCAG 2.2,
// 1.4.11), or des fêtes de 1re classe nommé dans la clé de l'année, et un seul signe, ✦, pour les dates personnelles.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});
const ecouter = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};
const tient = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

/** Pour chaque pastille : la couleur écrite sur sa ligne, son fond, et le contraste de son contour avec la page. */
const pastilles = (page: Page) =>
	page.locator('.ordo tr:has(.pastille)').evaluateAll((lignes) => {
		const lum = (c: string) => {
			const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
			ctx.fillStyle = c;
			ctx.fillRect(0, 0, 1, 1);
			const [r, v, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((n) => {
				const x = n / 255;
				return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * v + 0.0722 * b;
		};
		const page = lum(getComputedStyle(document.documentElement).getPropertyValue('--hs-fond').trim());
		return lignes.map((tr) => {
			const p = tr.querySelector<HTMLElement>('.pastille')!;
			const c = getComputedStyle(p);
			const bord = lum(c.borderTopColor);
			return {
				rang: tr.querySelector<HTMLElement>('.r')!.textContent!.trim(),
				teinte: p.style.getPropertyValue('--pastille'),
				contour: (Math.max(bord, page) + 0.05) / (Math.min(bord, page) + 0.05),
				epais: parseFloat(c.borderTopWidth),
				muette: p.getAttribute('aria-hidden') === 'true' && !p.title
			};
		});
	});

for (const da of ['latine', 'grecque'])
	for (const theme of ['jour', 'nuit'])
		test(`${da}, ${theme} : chaque pastille est cernée, et sa couleur écrite`, async ({ page }) => {
			const erreurs = ecouter(page);
			await page.addInitScript(
				([d, t]) => {
					localStorage.setItem('hs-da', d);
					localStorage.setItem('hs-theme', t);
				},
				[da, theme]
			);
			const vues: Record<string, string[]> = {
				'/calendrier?m=2027-03': ['blanc', 'noir', 'rose', 'violet'],
				'/calendrier/semaine?d=2027-03-26': ['blanc', 'noir', 'violet']
			};
			for (const [vue, attendues] of Object.entries(vues)) {
				await page.goto(vue);
				await expect(page.locator('.ordo .r', { hasText: 'noir' })).toHaveText('double de 1re classe · noir', { timeout: 45_000 });
				await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
				const l = await pastilles(page);
				expect([...new Set(l.map((x) => x.rang.split(' · ')[1]))].sort()).toEqual(attendues);
				for (const x of l) {
					expect(x.contour, `${vue} ${x.rang}`).toBeGreaterThanOrEqual(3);
					expect(x.epais).toBeGreaterThanOrEqual(1);
					expect(x.muette).toBe(true);
					// la pastille et le mot disent la même chose ; l'or est un blanc de 1re classe
					const [rang, couleur] = x.rang.split(' · ');
					if (x.teinte === 'var(--hs-lit-or)') expect([rang, couleur]).toEqual(['double de 1re classe', 'blanc']);
					else expect(x.teinte).toBe(`var(--hs-lit-${couleur})`);
				}
				expect(await tient(page)).toBe(true);
			}
			expect(erreurs).toEqual([]);
		});

test('année, couleur du jour : la clé nomme toutes les couleurs des cases, l’or compris', async ({ page }) => {
	const erreurs = ecouter(page);
	await page.goto('/calendrier/annee?a=2026');
	const cle = page.getByRole('list', { name: 'Signes' });
	await expect(cle).toBeVisible({ timeout: 45_000 });
	await expect(cle).not.toContainText('blanc de 1re classe');
	await page.getByRole('group', { name: 'Couleur des cases' }).getByRole('button', { name: 'jour' }).click();
	await expect(cle.getByRole('listitem').filter({ hasText: 'or (blanc de 1re classe)' })).toHaveCount(1);
	const teintes = (sel: string) =>
		page.locator(sel).evaluateAll((l) => [...new Set(l.map((e) => (e as HTMLElement).style.getPropertyValue('--c').trim()))].sort());
	expect(await teintes('.cle .carre')).toEqual(await teintes('a.jour'));
	// Noël : or, et la couleur dite au lecteur d'écran comme à la souris
	const noel = page.locator('#j-2026-12-25');
	await expect(noel).toHaveAttribute('style', /--hs-lit-or/);
	await expect(noel).toHaveAccessibleName(/, blanc, 1re classe/);
	await expect(noel).toHaveAttribute('title', /, blanc$/);
	expect(await tient(page)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('une date personnelle porte le même signe partout', async ({ page }) => {
	test.setTimeout(120_000);
	const erreurs = ecouter(page);
	const titre = 'Date d’essai';
	await page.goto('/fetes');
	await page.getByRole('button', { name: 'Ajouter' }).first().click();
	await page.getByLabel('Nom').fill(titre);
	await page.getByLabel('Jour', { exact: true }).fill('25');
	await page.locator('label', { hasText: /^Mois/ }).locator('select').selectOption({ label: 'mars' });
	await page.getByRole('button', { name: 'Enregistrer' }).click();
	await expect(page.locator('.reglee')).toContainText([titre]);
	for (const [chemin, ligne] of [
		['/calendrier?m=2027-03', '.perso'],
		['/calendrier/semaine?d=2027-03-26', '.perso'],
		['/calendrier/annee?a=2026', '.date-perso'],
		['/?date=2027-03-25', 'p.perso'],
		['/imprimer/jour?date=2027-03-25', 'p.rub'],
		['/imprimer/mois?m=2027-03', '.perso']
	]) {
		await page.goto(chemin);
		const l = page.locator(ligne, { hasText: titre });
		await expect(l, chemin).toHaveCount(1, { timeout: 45_000 });
		expect((await l.textContent())!.replace(/\s+/g, ' ').trim(), chemin).toMatch(/^✦ (25 )?Date d’essai/);
	}
	expect(erreurs).toEqual([]);
});
