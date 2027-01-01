import { expect, test } from '@playwright/test';

test('carnet de grâces : gardé ici, rappelé un an après sans être redit, jamais envoyé', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const sorties: string[] = [];
	page.on('request', (r) => sorties.push(r.url() + (r.postData() ?? '')));
	await page.goto('/profil/moi');
	await page.getByRole('link', { name: /Carnet de grâces/ }).click();
	await page.getByRole('button', { name: 'Écrire une grâce reçue' }).click({ timeout: 60_000 });
	await page.getByLabel('La grâce reçue').fill('Merci secret');
	await page.getByLabel('Le jour').fill('2026-02-20');
	await page.getByRole('button', { name: 'Garder' }).click();
	await expect(page.getByText('Merci secret')).toBeVisible();

	await page.goto('/?date=2027-02-20');
	await expect(page.getByText('Il y a un an, vous avez noté une grâce.')).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Merci secret')).toHaveCount(0);
	await page.goto('/?date=2027-02-21');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('vous avez noté une grâce')).toHaveCount(0);

	await page.goto('/profil/moi/graces?date=2027-02-20');
	await expect(page.getByRole('heading', { name: 'Il y a un an' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByRole('link', { name: 'Te Deum' })).toBeVisible();
	page.on('dialog', (d) => d.accept());
	await page.getByRole('button', { name: /Ôter la grâce/ }).click();
	await expect(page.getByText('Merci secret')).toHaveCount(0);
	expect(sorties.filter((s) => /secret/.test(s))).toEqual([]);
});

test('import : un fichier au carnet vide se rattrape ; un appareil plein le dit et garde le carnet', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const graces = () => page.evaluate(() => localStorage.getItem('graces') ?? '');
	const fichier = (liste: unknown[]) => ({
		name: 'x.json',
		mimeType: 'application/json',
		buffer: Buffer.from(JSON.stringify({ format: 'hebdomada', version: 1, date: '2026-12-31', tables: { notes: [] }, graces: liste }))
	});
	await page.goto('/profil/application/compte');
	await page.evaluate(() => localStorage.setItem('graces', JSON.stringify([{ date: '2026-02-20', texte: 'Grâce gardée' }])));
	const choisir = (l: unknown[]) => page.locator('input[type=file]').setInputFiles(fichier(l), { timeout: 60_000 });
	await choisir([]);
	await page.getByRole('button', { name: 'Tout remplacer' }).click();
	await expect(page.getByText('Import terminé')).toBeVisible({ timeout: 60_000 });
	expect(await graces()).toBe('');
	await page.getByRole('button', { name: 'Revenir à l’état d’avant' }).click();
	await expect(page.getByText('Tout est revenu comme avant l’import.')).toBeVisible({ timeout: 60_000 });
	expect(await graces()).toContain('Grâce gardée');

	await page.evaluate(() => {
		const ecrire = Storage.prototype.setItem;
		Storage.prototype.setItem = function (k: string, v: string) {
			if (k === 'graces') throw new DOMException('plein', 'QuotaExceededError');
			ecrire.call(this, k, v);
		};
	});
	await choisir([{ date: '2026-03-01', texte: 'Du fichier' }]);
	await page.getByRole('button', { name: 'Tout remplacer' }).click();
	await expect(page.getByText('le carnet de grâces du fichier n’a pas pu être gardé')).toBeVisible({ timeout: 60_000 });
	expect(await graces()).toContain('Grâce gardée');
});
