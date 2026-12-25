// La lecture au téléphone (audit du 24 décembre, m4) : fer à gauche, sans grands blancs entre les mots ; justifiée en page
// large et sur le papier. Mesures : docs/audits/LECTURE_TELEPHONE_2026-12-25.md.
import { expect, test, type Page } from '@playwright/test';

const MATIN = '/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2027-01-13';

/** Les espaces à l'intérieur des lignes du texte : le plus large, rapporté à l'espace normale de la police. */
const plusGrandBlanc = (page: Page) =>
	page.evaluate(() => {
		const cv = document.createElement('canvas').getContext('2d')!;
		const r = document.createRange();
		let max = 0;
		for (const p of document.querySelectorAll('.lecture p:not(.verset)')) {
			const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
			for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
				const cs = getComputedStyle(n.parentElement!);
				cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
				const normale = cv.measureText(' ').width;
				for (let i = 0; i < n.length; i++) {
					if (n.data[i] !== ' ') continue;
					r.setStart(n, i);
					r.setEnd(n, i + 1);
					max = Math.max(max, r.getBoundingClientRect().width / normale);
				}
			}
		}
		return max;
	});

for (const [nom, taille] of [
	['normal', '100%'],
	['agrandi de moitié', '150%']
])
	test(`texte ${nom} : aucun grand blanc entre les mots au téléphone`, async ({ page }, info) => {
		test.skip(info.project.name !== 'telephone', 'au bureau, le texte reste justifié');
		await page.goto(MATIN);
		await page.addStyleTag({ content: `html { font-size: ${taille}; }` });
		await expect(page.locator('.lecture p').first()).toBeVisible();
		await page.evaluate(() => document.fonts.ready);
		expect(await plusGrandBlanc(page)).toBeLessThan(1.2);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	});

test('fer à gauche au téléphone, justifié en page large et à l’impression', async ({ page }, info) => {
	const tel = info.project.name === 'telephone';
	const appui = (sel: string) =>
		page
			.locator(sel)
			.first()
			.evaluate((e) => getComputedStyle(e).textAlign);
	await page.goto(MATIN);
	const p = 'section.priere .lecture p:not(.verset):not(:has(br))';
	await expect(page.locator(p).first()).toBeAttached();
	expect(await appui(p)).toBe(tel ? 'start' : 'justify');
	await page.emulateMedia({ media: 'print' });
	expect(await appui(p)).toBe('justify');
	await page.emulateMedia({ media: 'screen' });
	await page.goto('/recueils?r=mois-purgatoire&n=0');
	await expect(page.locator('.lecture p').first()).toBeAttached();
	expect(await appui('.lecture p')).toBe(tel ? 'start' : 'justify');
});

test('un paragraphe tout latin d’une méditation est annoncé, et coupé, en latin', async ({ page }) => {
	await page.goto('/recueils?r=chaignon&n=103');
	await expect(page.locator('.lecture p[lang="la"]', { hasText: 'omnibus dico' })).toBeAttached();
});
