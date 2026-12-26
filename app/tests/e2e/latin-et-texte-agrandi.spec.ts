// Deux réglages de lecture. Le latin s'écrit avec ses u : la police ne les change pas en v (EB Garamond le faisait pour
// lang="la"). Et le texte agrandi de moitié tient au téléphone, sans page élargie ni noms d'onglets qui se touchent.
import { expect, test, type Page } from '@playwright/test';

const DIRECTIONS = ['latine', 'grecque'] as const;
const ouvrir = (page: Page, d: string) =>
	page.addInitScript((d) => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('hs-da', d);
	}, d);

test('le latin garde ses u, en romain, en italique, en capitales et en petites capitales', async ({ page }, info) => {
	test.skip(info.project.name !== 'bureau-clair', 'la police ne dépend pas de l’écran');
	await ouvrir(page, 'latine');
	await page.goto('/');
	await expect(page.locator('main h1').first()).toBeVisible({ timeout: 60_000 });
	await page.evaluate(() => {
		const d = document.createElement('div');
		d.id = 'essai';
		d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;color:#000;overflow:auto';
		document.body.append(d);
	});
	const familles = ['var(--hs-lecture)', 'var(--hs-titre)', 'var(--hs-accent)', 'var(--hs-imprime)', 'Caudex'];
	for (const famille of familles)
		for (const graisse of [400, 500, 600])
			for (const style of ['normal', 'italic'])
				for (const caps of ['normal', 'all-small-caps', 'small-caps']) {
					const images: Buffer[] = [];
					for (const lang of ['la', 'fr']) {
						await page.evaluate(
							async ([famille, graisse, style, caps, lang]) => {
								document.getElementById('essai')!.innerHTML =
									`<p lang="${lang}" style="margin:0;font:${style} ${graisse} 28px ${famille};font-variant-caps:${caps};width:520px">` +
									'Benedícta tu in muliéribus, vivus uva 1571 — AD MATUTINUM</p>';
								await document.fonts.ready;
							},
							[famille, graisse, style, caps, lang] as const
						);
						images.push(await page.locator('#essai p').screenshot());
					}
					expect(images[0].equals(images[1]), `${famille} ${graisse} ${style} ${caps}`).toBe(true);
				}
});

for (const d of DIRECTIONS)
	test(`texte agrandi de moitié au téléphone, direction ${d} : rien ne déborde, les noms des onglets ne se touchent pas`, async ({
		page
	}, info) => {
		test.skip(info.project.name !== 'telephone', 'la barre d’onglets est celle du téléphone');
		test.setTimeout(120_000);
		await ouvrir(page, d);
		for (const chemin of [
			'/?date=2026-12-26',
			'/lecture',
			'/calendrier?date=2026-09-01',
			'/saint?date=2026-12-26',
			'/fetes',
			'/recueils'
		]) {
			await page.goto(chemin);
			await expect(page.locator('main h1').first()).toBeVisible({ timeout: 60_000 });
			await page.addStyleTag({ content: 'html{font-size:150%!important}' });
			for (const width of [320, 360, 412]) {
				await page.setViewportSize({ width, height: 840 });
				await expect
					.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), {
						message: `${chemin} à ${width} px`
					})
					.toBeLessThanOrEqual(0);
				const ecart = await page.locator('.onglets .nom').evaluateAll((noms) => {
					const r = noms.map((n) => n.getBoundingClientRect());
					return Math.min(r[0].left, innerWidth - r[r.length - 1].right, ...r.slice(1).map((x, i) => x.left - r[i].right));
				});
				expect(ecart, `onglets de ${chemin} à ${width} px`).toBeGreaterThan(1);
			}
		}
	});
