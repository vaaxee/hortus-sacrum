// Finitions de l'audit du 24 décembre 2026 : retour du téléphone, coches, polices, langue du latin, liens de l'office.
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const NOEL = '?date=2026-12-24';
async function aujourdhui(page: Page, suite = NOEL) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/' + suite);
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
}

test('le bouton retour du téléphone ferme la carte de communion sans quitter la page', async ({ page }) => {
	await aujourdhui(page);
	const carte = page.getByRole('dialog', { name: /^Carte de communion/ });
	for (const fermer of [() => page.goBack(), () => carte.getByRole('button', { name: 'Fermer' }).first().click()]) {
		await page.getByRole('button', { name: 'Communion', exact: true }).click();
		await expect(carte).toBeVisible();
		await fermer();
		await expect(carte).toHaveCount(0);
		await expect(page).toHaveURL(/\/\?date=2026-12-24$/);
	}
});

test('un touché de trop sur le médaillon n’efface pas les récitations ; la case les efface', async ({ page }) => {
	await aujourdhui(page);
	const m = page.locator('button.medaillon').first();
	const ligne = page.locator('li', { has: page.locator('button.medaillon') }).first();
	const n = Number((await m.getAttribute('aria-label'))!.match(/sur (\d+)/)![1]);
	for (let k = 1; k <= n; k++) {
		await m.click();
		await expect(m).toHaveAttribute('aria-label', new RegExp(`^${k} sur ${n}`));
	}
	await m.click({ force: true });
	await page.waitForTimeout(300);
	await expect(ligne.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
	await ligne.getByRole('checkbox').click();
	await expect(m).toHaveAttribute('aria-label', new RegExp(`^0 sur ${n}`));
	// le médaillon a son or, et non la couleur du texte
	expect(await m.evaluate((e) => getComputedStyle(e).color !== getComputedStyle(e.parentElement!).color)).toBe(true);
});

test('décocher une prière laisse sur sa page ; la cocher ramène à la liste', async ({ page }) => {
	const url = '/pratique/' + encodeURIComponent('prog:priere-du-soir') + NOEL;
	await page.goto(url);
	const fait = page.locator('.fait').getByRole('checkbox');
	await fait.click({ timeout: 60_000 });
	await expect(page).toHaveURL(/#ligne-/);
	await page.goto(url);
	await expect(fait).toHaveAttribute('aria-checked', 'true');
	await fait.click();
	await expect(fait).toHaveAttribute('aria-checked', 'false');
	await page.waitForTimeout(300);
	await expect(page).toHaveURL(/\/pratique\//);
});

test('les polices viennent de l’app, et de nulle part ailleurs', async ({ page }) => {
	const dehors: string[] = [];
	page.on('request', (r) => {
		if (/fonts\.g(oogleapis|static)\.com/.test(r.url())) dehors.push(r.url());
	});
	await aujourdhui(page);
	const chargees = await page.evaluate(async () => {
		const voulues = [
			'400 16px "EB Garamond"',
			'600 16px "Cormorant Garamond"',
			'500 16px Manrope',
			'400 16px Almendra',
			'400 16px "IM Fell English"'
		];
		const r = await Promise.all(voulues.map((v) => document.fonts.load(v)));
		return [...r.map((x) => x.length), (await document.fonts.load('16px Croix', '✠')).length];
	});
	expect(chargees).toEqual([1, 1, 1, 1, 1, 1]);
	expect(dehors).toEqual([]);
	expect((await page.request.get('/polices/OFL.txt')).ok()).toBe(true);
});

test('Lecture : chaque bréviaire s’ouvre par son lien, et son latin est annoncé comme du latin', async ({ page }) => {
	for (const [lien, titre] of [
		[/Bréviaire romain/, 'Bréviaire romain'],
		[/Officium parvum/, 'Officium parvum']
	] as const) {
		await page.goto('/lecture' + NOEL);
		await expect(page.getByText('en préparation')).toHaveCount(0);
		await page.getByRole('link', { name: lien }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(titre, { timeout: 60_000 });
		await expect(page).toHaveURL(/date=2026-12-24/);
		const lecture = page.locator('.office .lecture');
		await expect(lecture).toHaveAttribute('lang', 'la', { timeout: 60_000 });
		// le latin de l'office garde son romain
		expect(await lecture.evaluate((e) => getComputedStyle(e).fontStyle)).toBe('normal');
	}
});

test('à Pâques, « temps d’action de grâces »', async ({ page }) => {
	await aujourdhui(page, '?date=2027-03-28');
	await expect(page.locator('p.temps')).not.toContainText('action de grâces');
	await page.getByText('Bilan du jour').click();
	await page.getByText('Fins, objets, grâces, personnes, formes').click();
	await expect(page.locator('.contexte')).toBeVisible();
	await expect(page.locator('.contexte')).toContainText('temps d’action de grâces');
});

test('page introuvable : un vrai bouton de retour', async ({ page }) => {
	await page.goto('/nulle-part');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cette page n’existe pas', { timeout: 60_000 });
	await page.getByRole('link', { name: 'Revenir à aujourd’hui' }).click();
	await expect(page).toHaveURL(/\/$/);
});
