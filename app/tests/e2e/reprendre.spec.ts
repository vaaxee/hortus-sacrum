// Reprendre une prière où on l'a laissée (src/lib/reprise.ts), et garder la ligne lue (src/lib/ligne-lue.ts).
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const MATIN = '/pratique/' + encodeURIComponent('prog:priere-du-matin');
const bouton = (page: Page) => page.getByRole('button', { name: /^Reprendre/ });
const defiler = (page: Page) => page.evaluate(() => window.scrollY);

async function ouvrir(page: Page, chemin: string, quand: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.install({ time: new Date(quand) });
	await page.goto(chemin);
	await expect(page.locator('.fait')).toBeVisible({ timeout: 60_000 });
}
/** Le paragraphe à la hauteur de lecture : son texte et sa position. */
const lu = (page: Page) =>
	page.evaluate(() => {
		const e = [...document.querySelectorAll('main .lecture > *')]
			.filter((x) => x.getClientRects().length && x.getBoundingClientRect().top <= 121)
			.at(-1)!;
		return { texte: e.textContent!, haut: e.getBoundingClientRect().top };
	});
/** Lit jusque-là, le temps que la place soit notée. */
async function lireJusqua(page: Page, y: number) {
	await page.evaluate((v) => window.scrollTo(0, v), y);
	await page.waitForTimeout(700);
	expect(await defiler(page)).toBeGreaterThan(y - 100);
	return lu(page);
}

test('la prière du matin quittée se reprend où on l’a laissée', async ({ page }) => {
	await ouvrir(page, MATIN, '2026-12-24T07:00:00+01:00');
	await expect(bouton(page)).toHaveCount(0);
	const avant = await lireJusqua(page, 3500);
	await page
		.locator('a.retour')
		.first()
		.evaluate((a: HTMLElement) => a.click());
	await page.locator('#ligne-prog\\:priere-du-matin a.titre').click();
	await expect(bouton(page)).toHaveText(/^Reprendre\sà : \S+/);
	expect(await defiler(page)).toBeLessThan(5);
	await bouton(page).click();
	await expect.poll(async () => (await lu(page)).texte).toBe(avant.texte);
	expect(Math.abs((await lu(page)).haut - avant.haut)).toBeLessThan(6);
	await expect(bouton(page)).toHaveCount(0);
});

test('une page rechargée (mise à jour) revient d’elle-même à la même ligne', async ({ page }) => {
	// l'heure réelle : une horloge simulée cache au navigateur que la page a été rechargée
	await page.goto(MATIN + '?date=2026-12-24');
	await expect(page.locator('.fait')).toBeVisible({ timeout: 60_000 });
	const avant = await lireJusqua(page, 3500);
	await page.reload();
	await expect(page.locator('.fait')).toBeVisible();
	await expect.poll(() => defiler(page)).toBeGreaterThan(1000);
	await page.waitForTimeout(500);
	const apres = await lu(page);
	expect(apres.texte).toBe(avant.texte);
	expect(Math.abs(apres.haut - avant.haut)).toBeLessThan(6);
	await expect(bouton(page)).toHaveCount(0);
});

test('après « Fait », puis le lendemain, rien n’est proposé', async ({ page }) => {
	await ouvrir(page, MATIN, '2026-12-24T07:00:00+01:00');
	await lireJusqua(page, 3000);
	await page.locator('.fait').getByRole('checkbox').click();
	await expect(page).toHaveURL(/\/(\?.*)?#ligne-/);
	await page.locator('#ligne-prog\\:priere-du-matin a.titre').click();
	await expect(page.locator('.fait')).toBeVisible();
	await expect(bouton(page)).toHaveCount(0);

	const soir = '/pratique/' + encodeURIComponent('prog:priere-du-soir');
	await page.goto(soir);
	await expect(page.locator('.fait')).toBeVisible();
	await lireJusqua(page, 2000);
	await page.clock.setSystemTime(new Date('2026-12-25T07:00:00+01:00'));
	await page.goto('/');
	await page.goto(soir);
	await expect(page.locator('.fait')).toBeVisible();
	await expect(bouton(page)).toHaveCount(0);
});

test('entrer dans le mode église et en sortir garde la ligne lue', async ({ page }) => {
	await ouvrir(page, MATIN, '2026-12-24T07:00:00+01:00');
	await lireJusqua(page, 2600);
	// un mot marqué sous les yeux, suivi d'une taille à l'autre
	const haut = () => page.evaluate(() => (window as unknown as { mot: Range }).mot.getBoundingClientRect().top);
	await page.evaluate(() => {
		for (let y = 120; y < innerHeight; y += 16) {
			const r = document.caretRangeFromPoint(innerWidth / 2, y);
			if (r?.startContainer.nodeType !== 3 || !r.startContainer.parentElement?.closest('.lecture')) continue;
			r.setStart(r.startContainer, Math.min(r.startOffset, (r.startContainer as Text).length - 1));
			r.setEnd(r.startContainer, r.startOffset + 1);
			(window as unknown as { mot: Range }).mot = r;
			return;
		}
	});
	const avant = await haut();
	const eglise = page.getByRole('button', { name: 'Mode église' });
	for (const etat of ['true', 'false']) {
		await eglise.evaluate((b: HTMLElement) => b.click());
		await expect(eglise).toHaveAttribute('aria-pressed', etat);
		await page.waitForTimeout(300);
		// à une ligne près : le texte ne se coupe pas aux mêmes mots d'une taille à l'autre
		expect(Math.abs((await haut()) - avant)).toBeLessThan(36);
	}
});

test('l’office rechargé garde le bréviaire, l’heure et la place', async ({ page }) => {
	await page.goto('/lecture/office');
	await page.getByRole('button', { name: 'Officium parvum' }).click();
	const vepres = page.getByRole('tab', { name: /Vêpres/ });
	await vepres.click();
	await page.waitForTimeout(300);
	await page.evaluate(() => window.scrollTo(0, 700));
	const y = await defiler(page);
	expect(y).toBeGreaterThan(300);
	await page.reload();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Officium parvum', { timeout: 60_000 });
	await expect(vepres).toHaveAttribute('aria-selected', 'true');
	await expect.poll(async () => Math.abs((await defiler(page)) - y)).toBeLessThan(5);
	// une ouverture nouvelle revient au bréviaire et à l'heure du moment
	await page.goto('/lecture/office');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Petit bréviaire du Sacré-Cœur');
});
