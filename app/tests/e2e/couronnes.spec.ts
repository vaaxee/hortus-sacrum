// Couronnes des quêtes : l'annonce, la page du Profil et ses cinq formes, les quêtes en cours. Versets : recompenses.test.ts.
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

test('l’annonce montre la couronne dans sa forme, et chacune une seule fois', async ({ page }) => {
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
	await expect(annonce.locator('.recompense')).toHaveAttribute('data-forme', 'medaille');
	await expect(annonce.locator('blockquote .fr')).toContainText('Alors Jésus fut conduit par l’Esprit dans le désert');
	await annonce.getByRole('button', { name: 'Deo gratias' }).click();
	// une carte par jour au plus : la seconde attend demain
	await expect(annonce).toHaveCount(0);
	await page.reload();
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1000);
	await expect(annonce).toHaveCount(0);
	await page.clock.setFixedTime(new Date('2026-12-25T10:00:00+01:00'));
	await page.reload();
	await expect(annonce).toContainText('Veilleur de Bethléem', { timeout: 60_000 });
	await expect(annonce.locator('.recompense')).toHaveAttribute('data-forme', 'image');
	await annonce.getByRole('button', { name: 'Deo gratias' }).click();
	await expect(annonce).toHaveCount(0);
	expect(await largeur()).toBe(voilee);
	await page.clock.setFixedTime(new Date('2026-12-26T10:00:00+01:00'));
	await page.reload();
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1000);
	await expect(annonce).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('mouvement réduit : la carte est là tout de suite', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await semer(page);
	await page.goto('/');
	const voile = page.locator('.voile-couronne');
	await expect(voile).toBeVisible({ timeout: 60_000 });
	expect(await voile.evaluate((f) => getComputedStyle(f).animationName)).toBe('none');
	// ni volets, ni éclat : l'objet est posé d'emblée
	await expect(voile.locator('.recompense')).not.toHaveAttribute('data-phase');
	expect(await voile.evaluate((f) => f.getAnimations({ subtree: true }).length)).toBe(0);
});

test('la réception : le retable s’ouvre une fois, sans débord, et la carte se ferme même pendant le mouvement', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-03-28T10:00:00+02:00'));
	await semerLigne(page, 'prog:chapelet', '2027-02-10', '2027-03-27');
	// une seule couronne nouvelle : le Carême
	await page.goto('/');
	const objet = annonceDe(page).locator('.recompense');
	await expect(annonceDe(page)).toContainText('Quarante jours au désert', { timeout: 60_000 });
	await expect(objet).toHaveAttribute('data-phase', /attend|joue/);
	const debords = await page.locator('.voile-couronne').evaluate(
		(v) =>
			new Promise<number>((ok) => {
				let pire = 0;
				const voir = () => {
					v.scrollLeft = 50;
					pire = Math.max(pire, v.scrollLeft, document.documentElement.scrollWidth - innerWidth);
					if (v.querySelector('[data-phase]')) requestAnimationFrame(voir);
					else ok(pire);
				};
				voir();
			})
	);
	expect(debords).toBe(0);
	await expect(objet.locator('.volets')).toHaveCount(0);
	// rouverte avant d'avoir été reçue, elle se referme pendant que les volets s'ouvrent
	await page.reload();
	await expect(objet).toHaveAttribute('data-phase', /attend|joue/, { timeout: 60_000 });
	await annonceDe(page).getByRole('button', { name: 'Deo gratias' }).click();
	await expect(annonceDe(page)).toHaveCount(0);
});

test('Mes couronnes : chaque couronne dans sa forme, celles en chemin au trait, la carte que le retour referme, sans débord à 150 %', async ({
	page
}) => {
	await semer(page);
	for (const style of ['latine', 'grecque', 'francaise']) {
		await page.evaluate((s) => localStorage.setItem('hs-da', s), style);
		await page.reload();
		const liste = page.locator('#couronnes');
		const noel = liste.getByRole('button', { name: /Veilleur de Bethléem/ });
		await expect(noel).toBeVisible({ timeout: 60_000 });
		await expect(noel.locator('.recompense')).toHaveAttribute('data-forme', 'image');
		await expect(liste.getByRole('button', { name: /Compagnon du désert/ })).toContainText('Angélus, 40 jours');
		// peu de couronnes : une seule suite, sans titre de forme
		await expect(liste.locator('.rang')).toHaveCount(0);
		// ce qui est en chemin ne se montre qu'à qui l'ouvre
		const enCours = liste.locator('li', { hasText: 'Neuvaine en cours' });
		await expect(enCours).toBeHidden();
		await liste.getByText('En chemin').click();
		await expect(enCours).toContainText('3 sur 9');
		await expect(enCours.locator('.hs-couronne')).toHaveCount(1);
		await page.addStyleTag({ content: 'html{font-size:150%!important}' });
		expect(await sansDebord(page)).toBeLessThanOrEqual(0);
		await noel.click();
		const carte = page.getByRole('dialog', { name: 'Veilleur de Bethléem' });
		await expect(carte).toContainText('Neuvaine de Noël, 9 sur 9');
		await expect(carte).toContainText('L’Adoration des bergers, Anton Raphael Mengs');
		await expect(carte.getByRole('button', { name: 'Fermer' })).toBeVisible();
		expect(await carte.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
		await page.goBack();
		await expect(carte).toHaveCount(0);
		await expect(noel).toBeFocused();
	}
});

test('au-delà de cinq couronnes : une rangée par forme, les trois dernières, et le nombre ouvre les autres', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-12-31T10:00:00+01:00'));
	await semerLigne(page, 'lec:meditation', '2027-01-01', '2027-12-30');
	await page.goto('/profil/prieres/couronnes');
	const rang = page.getByRole('region', { name: 'Couronnes des mois' });
	await expect(rang.getByRole('button')).toHaveCount(3, { timeout: 60_000 });
	// rien n'annonce les formes encore vides
	await expect(page.locator('.rang h2')).toHaveText(['Médailles', 'Retables', 'Images', 'Enluminures', 'Couronnes des mois']);
	await rang.getByRole('link', { name: 'Couronnes des mois : voir les 11' }).click();
	await expect(page.locator('h1')).toHaveText('Couronnes des mois');
	await expect(page.locator('#couronnes').getByRole('button')).toHaveCount(11);
	await page.getByRole('button', { name: /Rosiériste de Marie/ }).click();
	const carte = page.getByRole('dialog', { name: 'Rosiériste de Marie' });
	await expect(carte.locator('.recompense')).toHaveAttribute('data-forme', 'couronne');
	// toutes les images de la carte sont là
	await expect.poll(() => carte.evaluate((d) => [...d.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
	await page.keyboard.press('Escape');
	await expect(carte).toHaveCount(0);
	await expect(page.locator('h1')).toHaveText('Couronnes des mois');
});

/** Une ligne cochée chaque jour de `de` à `a` (compris), posée dans la base avant d'ouvrir Aujourd'hui. */
async function semerLigne(page: Page, elementId: string, de: string, a: string) {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/profil/prieres/couronnes');
	await expect(page.locator('#couronnes')).toBeVisible({ timeout: 60_000 });
	await page.evaluate(
		([id, debut, fin]) =>
			new Promise<void>((ok, ko) => {
				const r = indexedDB.open('hebdomada');
				r.onerror = () => ko(r.error);
				r.onsuccess = () => {
					const t = r.result.transaction('coches', 'readwrite');
					t.onerror = () => ko(t.error);
					t.oncomplete = () => (r.result.close(), ok());
					for (let j = Date.parse(debut); j <= Date.parse(fin); j += 864e5)
						t.objectStore('coches').add({ elementId: id, date: new Date(j).toISOString().slice(0, 10), rang: 0, horodatage: debut });
				};
			}),
		[elementId, de, a]
	);
}
const annonceDe = (page: Page) => page.getByRole('dialog', { name: /^Couronne achevée/ });

test('le quarantième jour, coché ici ou dans un autre onglet, donne la couronne aussitôt ; ôté, il la reprend', async ({
	page,
	context
}) => {
	await page.clock.setFixedTime(new Date('2026-12-24T10:00:00+01:00'));
	await semerLigne(page, 'prog:chapelet', '2026-11-15', '2026-12-23');
	await page.goto('/');
	const chapelet = (p: Page) => p.locator('#ligne-prog\\:chapelet').getByRole('checkbox').first();
	await expect(chapelet(page)).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1500);
	await expect(annonceDe(page)).toHaveCount(0);

	const autre = await context.newPage();
	await autre.clock.setFixedTime(new Date('2026-12-24T10:00:00+01:00'));
	await autre.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await autre.goto('/');
	await chapelet(autre).click();
	await expect(annonceDe(autre)).toContainText('Compagnon du désert');
	// l'autre onglet, resté ouvert, l'apprend sans être rechargé
	await expect(annonceDe(page)).toContainText('Compagnon du désert');
	await autre.close();
	await annonceDe(page).getByRole('button', { name: 'Deo gratias' }).click();
	await expect(annonceDe(page)).toHaveCount(0);

	// décochée, puis recochée : la couronne se retire de la liste, et ne s'annonce pas une seconde fois
	const mesCouronnes = async (n: number) => {
		await page.goto('/profil/prieres/couronnes');
		await expect(page.locator('#couronnes').getByRole('button', { name: /Compagnon du désert/ })).toHaveCount(n, { timeout: 60_000 });
		await page.goto('/');
		await expect(chapelet(page)).toBeVisible({ timeout: 60_000 });
	};
	await mesCouronnes(1);
	await chapelet(page).click();
	await expect(chapelet(page)).toHaveAttribute('aria-checked', 'false');
	await mesCouronnes(0);
	await chapelet(page).click();
	await expect(chapelet(page)).toHaveAttribute('aria-checked', 'true');
	await page.waitForTimeout(800);
	await expect(annonceDe(page)).toHaveCount(0);
	await mesCouronnes(1);
});

test('ce que l’historique donnait déjà tient en une seule carte ; une dévotion garde un seul objet, avec ses étapes', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2028-03-10T10:00:00+01:00'));
	await semerLigne(page, 'prog:priere-du-matin', '2027-01-01', '2028-02-29');
	await page.goto('/');
	const resume = page.getByRole('dialog', { name: 'Ce que vous avez reçu' });
	await expect(resume.locator('li', { hasText: 'Sentinelle du matin' })).toHaveCount(1, { timeout: 60_000 });
	await expect(resume.locator('li', { hasText: 'Sentinelle du matin' })).toContainText('Prière du matin, 365 jours');
	expect(await resume.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
	await resume.getByRole('button', { name: 'Deo gratias' }).click();
	await expect(resume).toHaveCount(0);
	await page.reload();
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1000);
	await expect(page.locator('.voile-couronne')).toHaveCount(0);
	await page.goto('/profil/prieres/couronnes?forme=medaille');
	const matin = page.locator('#couronnes').getByRole('button', { name: /Sentinelle du matin/ });
	await expect(matin).toHaveCount(1, { timeout: 60_000 });
	await matin.click();
	await expect(page.getByRole('dialog', { name: 'Sentinelle du matin' })).toContainText('100 jours, 10 avril 2027');
});

test('une couronne cachée : rien ne l’annonce, puis elle est là ; cartes éteintes, la page la garde quand même', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2028-02-28T10:00:00+01:00'));
	await semerLigne(page, 'prog:chapelet', '2028-02-25', '2028-02-28');
	await page.goto('/profil/prieres/couronnes');
	await expect(page.locator('#couronnes')).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1000);
	await expect(page.locator('#couronnes')).not.toContainText(/cach|secr|Le jour donné en plus|29 février/i);
	await semerLigne(page, 'prog:chapelet', '2028-02-29', '2028-02-29');
	await page.clock.setFixedTime(new Date('2028-02-29T10:00:00+01:00'));
	await page.goto('/profil/prieres/couronnes');
	await expect(page.locator('#couronnes').getByRole('button', { name: /Le jour donné en plus/ })).toBeVisible({ timeout: 60_000 });
	await page.getByText('Comment on les reçoit').click();
	await page.getByRole('checkbox', { name: /Montrer une carte/ }).uncheck();
	await page.reload();
	await page.getByText('Comment on les reçoit').click();
	await expect(page.getByRole('checkbox', { name: /Montrer une carte/ })).not.toBeChecked();
	await page.goto('/');
	await expect(page.locator('main ul li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(1000);
	await expect(page.locator('.voile-couronne')).toHaveCount(0);
});

test('le mois s’achève à minuit, l’app étant ouverte : sa couronne vient avec le jour nouveau', async ({ page }) => {
	await page.clock.install({ time: new Date('2026-11-30T23:58:00+01:00') });
	await semerLigne(page, 'lec:meditation', '2026-11-01', '2026-11-30');
	await page.goto('/');
	await expect(page.locator('.jour .date')).toContainText('30 novembre', { timeout: 60_000 });
	await page.clock.runFor(2_000);
	await expect(annonceDe(page)).toHaveCount(0);
	await page.clock.runFor(150_000);
	await expect(page.locator('.jour .date')).toContainText('1 décembre');
	await page.clock.runFor(1_000);
	await expect(annonceDe(page)).toContainText('Ami des âmes du purgatoire');
});
