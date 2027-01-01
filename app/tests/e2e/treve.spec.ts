import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('seuil-habituel', 'supererogatoria');
	});
});

test('malade : l’essentiel seulement, puis tout revient', async ({ page }) => {
	const sorties: string[] = [];
	page.on('request', (r) => sorties.push(r.method() === 'GET' ? '' : (r.postData() ?? '')));
	await page.goto('/');
	const lignes = page.locator('[id^="ligne-"]');
	await expect(lignes.first()).toBeVisible({ timeout: 45_000 });
	const tout = await lignes.count();
	await page.goto('/profil/prieres');
	await page.getByRole('link', { name: 'Malade ou en voyage' }).click();
	await page.getByRole('button', { name: 'Malade' }).click();
	await expect(page.getByRole('status')).toContainText('jusqu’à ce que vous repreniez');
	await expect(page.getByRole('link', { name: /Prière d.un malade ou d.un affligé/ })).toBeVisible();
	await page.goto('/');
	await expect(page.getByText('l’essentiel suffit')).toBeVisible();
	expect(await lignes.count()).toBeLessThan(tout);
	await page.getByRole('link', { name: 'Changer' }).click();
	await page.getByRole('button', { name: 'Reprendre le programme entier' }).click();
	await expect(page.getByRole('status')).toHaveCount(0);
	await page.goto('/');
	await expect(lignes).toHaveCount(tout);
	await expect(page.getByText('l’essentiel suffit')).toHaveCount(0);
	expect(sorties.filter((s) => /malade|treve/i.test(s))).toEqual([]);
});

test('mon année de prière : un jour de maladie sans prière n’y est jamais dit manqué', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-02-10T10:00:00+01:00'));
	await page.goto('/historique');
	await expect(page.getByText('Votre année commence ici.')).toBeVisible({ timeout: 60_000 });
	// prié le 1er et le 5 ; malade du 2 au 4, rien de coché
	await page.evaluate(
		() =>
			new Promise<void>((ok, ko) => {
				localStorage.setItem('treves', JSON.stringify([{ genre: 'malade', de: '2027-02-02', a: '2027-02-04' }]));
				const r = indexedDB.open('hebdomada');
				r.onerror = () => ko(r.error);
				r.onsuccess = () => {
					const tr = r.result.transaction('coches', 'readwrite');
					tr.onerror = () => ko(tr.error);
					tr.oncomplete = () => (r.result.close(), ok());
					for (const date of ['2027-02-01', '2027-02-05'])
						tr.objectStore('coches').put({ elementId: 'prog:chapelet', date, rang: 0, horodatage: `${date}T08:00:00Z` });
				};
			})
	);
	const main = page.locator('main');
	await page.goto('/historique');
	await expect(main).toContainText('vous avez prié 2 jours', { timeout: 60_000 });
	await expect(main).not.toContainText(/manqu|malad|interromp/i);
	await page.goto('/historique?mois=2027-02');
	await expect(main.locator('.mois a')).toHaveCount(2, { timeout: 60_000 });
	// un jour malade se montre comme tout autre jour sans prière : un simple chiffre
	const jour = (n: string) => main.locator('.mois > div').filter({ hasText: new RegExp(`^${n}$`) });
	const forme = (n: string) => jour(n).evaluate((e) => [e.className, e.getAttribute('aria-label'), getComputedStyle(e).color]);
	expect(await forme('3')).toEqual(await forme('20'));
	await expect(main).not.toContainText(/manqu|malad|interromp/i);
});

test('en voyage : l’Itinéraire, en français de 1762, le latin entier sous le bouton', async ({ page }) => {
	await page.goto('/treve');
	await page.getByRole('button', { name: 'En voyage' }).click();
	await page.getByRole('link', { name: 'Itinéraire' }).click();
	const texte = page.locator('article.texte');
	await expect(texte).toContainText('Que le Seigneur tout-puissant & miséricordieux nous conduise en la voie de la paix', {
		timeout: 60_000
	});
	await expect(texte).not.toContainText('Benedíctus');
	await texte.getByRole('button', { name: 'Latin' }).click();
	await expect(texte).toContainText('ad dirigéndos pedes nostros in viam pacis');
	await expect(page.locator('main')).toContainText('1762');
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
