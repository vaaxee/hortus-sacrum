// Couronnes des quêtes : l'annonce (feuilles qui se posent), la liste du Profil, les quêtes en cours. Aucun texte religieux vérifié.
import { expect, test, type Page } from '@playwright/test';

/** Neuvaine de Noël achevée le 24, 40 jours d'Angélus, neuvaine à saint Étienne commencée : posées dans la base de l'appareil. */
async function semer(page: Page) {
	await page.clock.setFixedTime(new Date('2026-12-24T10:00:00+01:00'));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/profil/prieres/couronnes');
	await expect(page.locator('#couronnes')).toBeVisible({ timeout: 60_000 });
	await expect
		.poll(() => page.evaluate(async () => (await indexedDB.databases()).some((d) => d.name === 'hebdomada')), { timeout: 60_000 })
		.toBe(true);
	await page.waitForTimeout(1500);
	await page.evaluate(
		() =>
			new Promise<void>((ok, ko) => {
				const jour = (de: string, n: number) => new Date(Date.parse(de + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
				const pratique = (id: string, titre: string, debut: string) => ({
					id,
					titre,
					type: 'neuvaine',
					regle: { genre: 'consecutifs', debut, nombre: 9, jourSemaine: null },
					textes: [],
					promesses: '',
					indulgence: '',
					source: {},
					notes: '',
					active: true,
					origine: 'personnel'
				});
				const r = indexedDB.open('hebdomada');
				r.onerror = () => ko(r.error);
				r.onsuccess = () => {
					const t = r.result.transaction(['coches', 'faits', 'pratiques'], 'readwrite');
					t.onerror = () => ko(t.error);
					t.oncomplete = () => (r.result.close(), ok());
					const horodatage = '2026-12-24T08:00:00Z';
					t.objectStore('pratiques').put(pratique('e2e:noel', 'Neuvaine de Noël', '2026-12-16'));
					t.objectStore('pratiques').put(pratique('e2e:cours', 'Neuvaine en cours', '2026-12-21'));
					for (let i = 0; i < 9; i++) t.objectStore('faits').add({ pratiqueId: 'e2e:noel', date: jour('2026-12-16', i), horodatage });
					for (let i = 0; i < 3; i++) t.objectStore('faits').add({ pratiqueId: 'e2e:cours', date: jour('2026-12-21', i), horodatage });
					for (let i = 0; i < 40; i++)
						t.objectStore('coches').add({ elementId: 'prog:angelus', date: jour('2026-10-23', i), rang: 0, horodatage });
				};
			})
	);
}
const sansDebord = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('l’annonce pose les feuilles, puis chaque couronne ne se montre qu’une fois', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await semer(page);
	await page.goto('/');
	const annonce = page.getByRole('dialog', { name: /^Couronne achevée/ });
	await expect(annonce).toContainText('Compagnon du désert', { timeout: 60_000 });
	await expect(annonce).toContainText('au 1er décembre 2026');
	// derrière le voile, la page garde sa largeur (la table de gauche laisse sa place)
	const largeur = () =>
		page
			.locator('main')
			.first()
			.evaluate((m) => m.getBoundingClientRect().width);
	const voilee = await largeur();
	const duree = await annonce.locator('.hs-couronne').evaluate((s) =>
		Math.max(
			...[...s.querySelectorAll('.pose')].map((p) => {
				const c = getComputedStyle(p);
				return c.animationName === 'none' ? 0 : parseFloat(c.animationDelay) + parseFloat(c.animationDuration);
			})
		)
	);
	expect(duree).toBeGreaterThan(0.5);
	expect(duree).toBeLessThan(1.2);
	await annonce.getByRole('button', { name: 'Deo gratias' }).click();
	await expect(annonce).toContainText('Veilleur de Bethléem');
	await annonce.getByRole('button', { name: 'Deo gratias' }).click();
	await expect(annonce).toHaveCount(0);
	expect(await largeur()).toBe(voilee);
	await page.reload();
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await expect(annonce).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('mouvement réduit : la couronne est là tout de suite', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await semer(page);
	await page.goto('/');
	const feuille = page.locator('.voile-couronne .hs-couronne .pose').first();
	await expect(feuille).toBeVisible({ timeout: 60_000 });
	expect(await feuille.evaluate((f) => getComputedStyle(f).animationName)).toBe('none');
});

test('Mes couronnes : une couronne par quête, celles en cours au trait avec leur compte, sans débord à 150 %', async ({ page }) => {
	await semer(page);
	for (const grecque of [false, true]) {
		await page.evaluate((g) => localStorage.setItem('hs-da', g ? 'grecque' : 'latine'), grecque);
		await page.reload();
		const liste = page.locator('#couronnes');
		const noel = liste.getByRole('button', { name: /Veilleur de Bethléem/ });
		await expect(noel).toBeVisible({ timeout: 60_000 });
		await expect(noel).toContainText('Neuvaine de Noël, 9 sur 9');
		await expect(noel.locator('.hs-couronne:not(.esquisse)')).toHaveCount(1);
		// ce qui est en chemin ne se montre qu'à qui l'ouvre
		const enCours = liste.locator('li', { hasText: 'Neuvaine en cours' });
		await expect(enCours).toBeHidden();
		await liste.getByText('En chemin').click();
		await expect(enCours).toContainText('3 sur 9');
		await expect(enCours.locator('.hs-couronne.esquisse')).toHaveCount(1);
		await noel.click();
		await expect(liste.locator('article.carte .hs-couronne')).toBeVisible();
		// dans le Profil, rien ne bouge : l'apparition est réservée à l'annonce
		await expect(liste.locator('.hs-couronne.posee')).toHaveCount(0);
		await page.addStyleTag({ content: 'html{font-size:150%!important}' });
		expect(await sansDebord(page)).toBeLessThanOrEqual(0);
		expect(await liste.evaluate((s) => [...s.querySelectorAll('.mots')].every((m) => m.scrollWidth <= m.clientWidth + 1))).toBe(true);
	}
});
