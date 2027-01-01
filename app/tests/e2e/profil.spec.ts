// Le Profil (docs/conception/PROFIL_2027-01.md) : trois portes, les anciens liens, et « Mon année de prière » d'après les
// seules coches. Données fictives ; aucun texte religieux vérifié.
import { expect, test, type Page } from '@playwright/test';

const MAINTENANT = '2027-02-10T10:00:00+01:00';

async function ouvrir(page: Page, chemin: string) {
	await page.clock.setFixedTime(new Date(MAINTENANT));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(chemin);
}
/** Écrit dans la base de l'appareil, une fois l'app démarrée. */
async function poser(page: Page, tables: Record<string, object[]>) {
	await page.evaluate(
		(t) =>
			new Promise<void>((ok, ko) => {
				const r = indexedDB.open('hebdomada');
				r.onerror = () => ko(r.error);
				r.onsuccess = () => {
					const tr = r.result.transaction(Object.keys(t), 'readwrite');
					tr.onerror = () => ko(tr.error);
					tr.oncomplete = () => (r.result.close(), ok());
					for (const [nom, lignes] of Object.entries(t)) for (const l of lignes) tr.objectStore(nom).put(l);
				};
			}),
		tables
	);
}
const coche = (elementId: string, date: string, rang = 0) => ({ elementId, date, rang, horodatage: `${date}T08:00:00Z` });
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const surveiller = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};

const PORTES: Record<string, [string, RegExp][]> = {
	Moi: [
		['Mes sacrements', /\/profil\/moi\/sacrements$/],
		['Mes saints et mes fêtes', /\/saints$/],
		['Mes consécrations', /\/consecrations$/],
		['Mon jardin', /\/jardin$/],
		['Vos réponses', /\/reponses$/],
		['Mon tempérament', /\/temperament$/]
	],
	'Mes prières': [
		['Choisir mes prières', /\/prieres\/choisir$/],
		['Régler le programme', /\/programme$/],
		['Malade ou en voyage', /\/treve$/],
		['Mon année de prière', /\/historique$/],
		['Mes couronnes', /\/couronnes$/],
		['Imprimer', /\/imprimer$/]
	],
	'L’application': [
		['Compte et sauvegarde', /\/compte$/],
		['Rappels', /\/rappels$/],
		['Apparence', /\/apparence$/],
		['Sans réseau', /\/sans-reseau$/],
		['Corbeille', /\/corbeille$/]
	]
};
for (const [porte, rangs] of Object.entries(PORTES))
	test(`trois portes : « ${porte} » ouvre chacun de ses réglages en deux touchers`, async ({ page }) => {
		const erreurs = surveiller(page);
		await ouvrir(page, '/profil');
		const portes = page.getByRole('navigation', { name: 'Profil', exact: true }).getByRole('link');
		await expect(portes).toHaveCount(3, { timeout: 60_000 });
		for (const [rang, adresse] of rangs) {
			await page.goto('/profil');
			await portes.filter({ hasText: porte }).click();
			await page.locator('nav.rangs').getByRole('link', { name: rang }).click();
			await expect(page).toHaveURL(adresse);
			expect(await deborde(page)).toBeLessThanOrEqual(0);
		}
		expect(erreurs).toEqual([]);
	});

test('les anciens liens mènent toujours au bon endroit', async ({ page }) => {
	await ouvrir(page, '/profil#reglages');
	await expect(page).toHaveURL(/\/profil\/application$/, { timeout: 60_000 });
	for (const [ancien, neuf] of [
		['/reglages', /\/profil\/application$/],
		['/profil?x#reponses', /\/profil\/moi\/reponses$/],
		['/profil?y#temperament', /\/profil\/moi\/temperament$/],
		['/profil?w#prieres', /\/profil\/prieres\/choisir$/],
		['/profil?z#couronnes', /\/profil\/prieres\/couronnes$/],
		['/liste', /\/programme$/]
	] as const) {
		await page.goto(ancien);
		await expect(page).toHaveURL(neuf);
	}
	// le lien « mot de passe oublié » reçu par courriel revient sur /reglages : il va au compte
	await page.goto('/reglages?code=essai');
	await expect(page).toHaveURL(/\/profil\/application\/compte/);
	await expect(page.locator('#compte')).toBeVisible();
	await page.goto('/profil?compte=connexion#compte');
	await expect(page.locator('#compte').getByLabel('Adresse de courriel')).toBeFocused();
});

test('une consécration et un saint se posent et se retirent', async ({ page }) => {
	await ouvrir(page, '/profil/moi/consecrations');
	await page.getByRole('button', { name: 'Ajouter' }).click({ timeout: 60_000 });
	await page.getByLabel('Consécration', { exact: true }).fill('Consécration d’essai');
	await page.getByLabel('Date de la consécration').fill('2020-03-25');
	await page.getByRole('button', { name: 'Ajouter' }).click();
	await expect(page.getByText('25 mars 2020 · il y a 6 ans · rappel la veille')).toBeVisible();
	await page.goto('/fetes');
	await expect(page.getByText('Consécration d’essai')).toBeVisible();
	await page.goto('/profil/moi/consecrations');
	await page.getByRole('button', { name: 'Retirer Consécration d’essai' }).click();
	await expect(page.getByText('Consécration d’essai')).toHaveCount(0);

	await page.goto('/profil/moi/saints');
	const aimes = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Saints aimés' }) });
	await aimes.getByRole('button', { name: 'Ajouter' }).click({ timeout: 60_000 });
	await aimes.getByLabel('Saint', { exact: true }).fill('Saint d’essai');
	await aimes.getByLabel('Jour de sa fête').fill('2027-03-19');
	await aimes.getByRole('button', { name: 'Ajouter' }).click();
	await expect(aimes.getByText('19 mars · rappel la veille')).toBeVisible();
	await aimes.getByRole('button', { name: 'Retirer Saint d’essai' }).click();
	await expect(aimes.getByText('Saint d’essai')).toHaveCount(0);
});

test('mon année : vide, elle accueille ; remplie, elle part de ce qui a été prié', async ({ page }) => {
	test.setTimeout(150_000);
	const erreurs = surveiller(page);
	await ouvrir(page, '/historique');
	await expect(page.getByText('Votre année commence ici.')).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('main')).not.toContainText(/%|manqu|série/);

	await poser(page, {
		coches: [
			...['2026-11-30', '2026-12-08', '2027-02-01', '2027-02-02'].map((d) => coche('prog:chapelet', d)),
			...[0, 1, 2].map((r) => coche('prog:angelus', '2027-02-02', r)),
			coche('prog:priere-du-matin', '2027-02-02'),
			coche('jac:essai', '2027-02-03')
		],
		// le chapelet éteint depuis : ce qui a été prié reste
		programme: [{ id: 'prog:chapelet', actif: false, modifieLe: '2027-02-05T08:00:00Z' }]
	});
	await page.goto('/historique');
	const main = page.locator('main');
	await expect(main).toContainText('vous avez prié 5 jours', { timeout: 60_000 });
	const compte = (titre: string) => main.locator('.dites li').filter({ hasText: new RegExp(`^${titre}`) });
	await expect(compte('Chapelet')).toContainText('4 fois', { timeout: 60_000 });
	await expect(compte('Angélus')).toContainText('3 fois');
	await expect(compte('Jaculatoires')).toContainText('1 fois');
	// dix minutes, toujours dix ; ni pourcentage, ni jour manqué, ni deuxième année inventée
	await expect(main.locator('.dix i')).toHaveCount(10);
	await expect(main).not.toContainText(/%|manqu/);
	await expect(page.getByRole('heading', { name: 'Une année et l’autre' })).toHaveCount(0);
	// l'année s'arrête au mois où l'on est : novembre, décembre, janvier, février
	await expect(main.locator('.annee .ligne')).toHaveCount(4);
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	// un mois, puis un jour ; le retour du téléphone revient à l'année
	await main.getByRole('link', { name: 'février 2027, 3 jours de prière' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Février 2027');
	await main.getByRole('link', { name: 'mardi 2 février' }).click();
	await expect(main.locator('.dites li')).toHaveText([/Prière du matin/, /Angélus.*3 fois/, /^Chapelet/]);
	await page.goBack();
	await expect(main).toContainText('vous avez prié 5 jours');
	expect(erreurs).toEqual([]);
});

test('mon année : l’année d’avant se compare et se rouvre', async ({ page }) => {
	await ouvrir(page, '/historique');
	await expect(page.getByText('Votre année commence ici.')).toBeVisible({ timeout: 60_000 });
	await poser(page, { coches: ['2026-01-05', '2026-01-06', '2027-01-05'].map((d) => coche('prog:chapelet', d)) });
	await page.goto('/historique');
	await expect(page.getByRole('heading', { name: 'Une année et l’autre' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByLabel('janvier : 2, puis 1')).toBeVisible();
	await page.getByRole('link', { name: 'L’année 2025-2026' }).click();
	await expect(page.locator('main')).toContainText('De l’Avent 2025 à l’Avent 2026, vous avez prié 2 jours.');
	await page.getByRole('link', { name: 'Cette année' }).click();
	await expect(page.locator('main')).toContainText('vous avez prié 1 jour.');
});

test('texte agrandi sur un petit téléphone : rien ne déborde', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await ouvrir(page, '/profil');
	await expect(page.getByRole('navigation', { name: 'Profil', exact: true })).toBeVisible({ timeout: 60_000 });
	await poser(page, { coches: [coche('prog:chapelet', '2027-02-02'), coche('prog:salut-plaies', '2027-02-02')] });
	for (const chemin of [
		'/profil',
		'/profil/moi',
		'/profil/prieres',
		'/profil/prieres/choisir',
		'/profil/application',
		'/historique',
		'/historique?mois=2027-02&jour=2027-02-02'
	]) {
		await page.goto(chemin);
		await page.addStyleTag({ content: 'html{font-size:150%!important}' });
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		if (chemin === '/historique') await expect(page.locator('.dix')).toBeVisible({ timeout: 60_000 });
		expect(await deborde(page), chemin).toBeLessThanOrEqual(0);
	}
});
