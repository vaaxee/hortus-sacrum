// Les trois offrandes avant le Laudate Dominum (décision du 26 déc. 2026) : celle de la récitation à venir, selon les cases.
import { expect, test } from '@playwright/test';

const ANGELUS = '/pratique/' + encodeURIComponent('prog:angelus');
const FORMULES = ["je prends l'enfant Jésus par la main", "l'Époux de mon âme", 'toute sa très parfaite vie'];

for (const [nom, date] of [
	['Angélus', '2027-01-12'],
	['Regina cæli', '2027-04-06']
])
	test(`${nom} : l’offrande suit les récitations cochées, sans déplacer la page`, async ({ page }) => {
		await page.goto(`${ANGELUS}?date=${date}`);
		const o = page.locator('.offrande');
		await expect(o).toHaveCount(3);
		const seule = async (k: number) => {
			for (const [i, f] of FORMULES.entries()) await expect(o.filter({ hasText: f })).toBeVisible({ visible: i === k });
		};
		const psaume = page.getByText('Laudate Dominum, omnes gentes; laudate eum');
		// depuis le haut de la page : son glissement d'entrée ne compte pas
		const haut = () => psaume.evaluate((e) => Math.round(e.getBoundingClientRect().top - e.closest('main')!.getBoundingClientRect().top));
		await seule(0);
		// juste avant le psaume, et dite composée
		const y = await haut();
		expect(
			await o.first().evaluate((e) => Math.round(e.getBoundingClientRect().bottom - e.closest('main')!.getBoundingClientRect().top))
		).toBeLessThanOrEqual(y);
		await expect(page.getByText('ce ne sont pas les paroles du livre')).toBeVisible();
		const fait = page.getByRole('checkbox', { name: /Angélus : fait/ });
		await fait.click();
		await seule(1);
		expect(await haut()).toBe(y);
		await fait.click();
		await seule(2);
		expect(await haut()).toBe(y);
		await fait.click();
		await expect(page).toHaveURL(/#ligne-prog:angelus/);
		await page.goto(`${ANGELUS}?date=${date}`);
		await seule(2);
		await page.emulateMedia({ media: 'print' });
		for (const f of FORMULES) await expect(o.filter({ hasText: f })).toBeVisible();
	});
