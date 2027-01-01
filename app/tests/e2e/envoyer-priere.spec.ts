// « Envoyer » une prière : le partage du téléphone, sinon la copie du lien ; le lien s'ouvre dans un navigateur neuf.
import { expect, test } from '@playwright/test';

const PAGE = '/prieres/' + encodeURIComponent('olier1856:resurrection-au-reveil');

test('le lien d’une prière se partage, ou se copie, et s’ouvre ailleurs', async ({ page, browser, baseURL }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { envois: unknown[]; partage: boolean };
		w.envois = [];
		Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: unknown) => void w.envois.push(d) });
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText: async (t: string) => void w.envois.push(t) }
		});
	});
	const envois = () => page.evaluate(() => (window as unknown as { envois: unknown[] }).envois);
	await page.goto(PAGE + '?date=2027-02-27');
	const bouton = page.getByRole('button', { name: 'Envoyer', exact: true });
	await expect(bouton).toBeVisible({ timeout: 60_000 });
	const titre = (await page.getByRole('heading', { level: 1 }).textContent())!.trim();
	await bouton.click();
	const url = new URL(PAGE, baseURL).href;
	await expect.poll(envois).toEqual([{ title: titre, url }]);

	// sans feuille de partage : le lien est copié, et l'écran le dit
	await page.evaluate(() => Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }));
	await bouton.click();
	await expect(page.getByRole('status')).toHaveText('Lien copié.');
	expect((await envois())[1]).toBe(url);

	// ni l'un ni l'autre : le lien se montre, à copier à la main
	await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
	await bouton.click();
	await expect(page.getByLabel('Lien à copier')).toHaveValue(url);

	// une copie personnelle n'existe qu'ici : elle n'a pas de bouton
	await page.getByRole('button', { name: 'Dupliquer' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('(copie)');
	await expect(bouton).toHaveCount(0);

	const ailleurs = await browser.newContext();
	const autre = await ailleurs.newPage();
	await autre.goto(url);
	await expect(autre.getByRole('heading', { level: 1 })).toHaveText(titre, { timeout: 60_000 });
	await ailleurs.close();
});
