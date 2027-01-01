// Première visite, réseau lent ou absent : l'app dit toujours où elle en est, et ne dit rien de faux.
import { expect, test, type Page } from '@playwright/test';

const surveiller = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};
const attente = (page: Page) => page.locator('#attente');
const sansAccueil = (page: Page) => page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));

test('l’attente se montre avant tout script, puis laisse la place au premier écran', async ({ page }) => {
	const erreurs = surveiller(page);
	let laisser = () => {};
	const barriere = new Promise<void>((r) => (laisser = r));
	await page.route('**/_app/immutable/**/*.js', async (r) => (await barriere, r.continue()));
	await page.goto('/', { waitUntil: 'commit' });
	await expect(attente(page).getByText('Hortus Sacrum')).toBeVisible();
	await expect(attente(page).getByText('Un instant, votre journée de prière se prépare.')).toBeVisible();
	await expect(attente(page).getByText('La première fois, les prières se téléchargent')).toBeVisible();
	await expect(attente(page).getByText('Le chargement s’est interrompu')).toBeHidden();
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	laisser();
	await expect(page.getByRole('heading', { name: 'Bienvenue dans Hortus Sacrum' })).toBeVisible({ timeout: 90_000 });
	await expect(attente(page)).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('à la première visite, le téléchargement hors ligne attend que l’app soit ouverte', async ({ page }) => {
	let laisser = () => {};
	const barriere = new Promise<void>((r) => (laisser = r));
	await page.route('**/data/prieres/textes/jour.json', async (r) => (await barriere, r.continue()));
	await page.goto('/');
	await expect(attente(page)).toBeVisible();
	await page.waitForTimeout(1000);
	const enregistres = () => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
	expect(await enregistres()).toBe(0);
	laisser();
	await expect.poll(enregistres, { timeout: 90_000 }).toBe(1);
});

test('la journée s’ouvre sans attendre toutes les prières ; leur liste, elle, ne se montre qu’entière', async ({ page }) => {
	await sansAccueil(page);
	let coupe = true;
	await page.route('**/data/prieres/textes/suite-*.json', (r) => (coupe ? r.abort() : r.continue()));
	await page.goto('/');
	await expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });
	await page.getByRole('link', { name: 'Prières', exact: true }).filter({ visible: true }).first().click();
	await expect(page.getByText('Une partie des prières n’est pas encore sur cet appareil', { exact: false })).toBeVisible();
	coupe = false;
	await page.getByRole('button', { name: 'Réessayer' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Prières' })).toBeVisible();
});

test('la suite des prières ne part qu’une fois l’accueil à l’écran : elle ne retient pas l’attente', async ({ page }) => {
	await sansAccueil(page);
	const enAttente: boolean[] = [];
	await page.route('**/data/prieres/textes/suite-*.json', async (r) => {
		enAttente.push(await page.evaluate(() => !!document.getElementById('attente')));
		await r.continue();
	});
	await page.goto('/');
	await expect.poll(() => enAttente.length, { timeout: 60_000 }).toBeGreaterThan(0);
	expect(enAttente).not.toContain(true);
});

test.describe('appareil déjà servi', () => {
	test.use({ serviceWorkers: 'block' });
	test('des prières nouvelles refusées par le serveur : toutes ses pages restent', async ({ page }) => {
		await sansAccueil(page);
		await page.goto('/prieres');
		await expect(page.getByRole('heading', { level: 1, name: 'Prières' })).toBeVisible({ timeout: 60_000 });
		// deux textes de plus dans la livraison suivante : l'un du jour, qui arrive, l'autre de la suite, refusé
		await page.route('**/data/prieres/sources-manifeste.json', async (r) => {
			const m = await (await r.fetch()).json();
			for (const [id, lot] of Object.entries({ 'nouveau-du-jour': 'jour', nouveau: 'suite-0' })) [m.pieces[id], m.lot[id]] = [0, lot];
			await r.fulfill({ json: m });
		});
		await page.route('**/data/prieres/textes/jour.json', async (r) => {
			const l = await (await r.fetch()).json();
			await r.fulfill({ json: { pieces: [...l.pieces, { ...l.pieces[0], id: 'nouveau-du-jour' }] } });
		});
		let refus = 0;
		await page.route('**/data/prieres/textes/suite-0.json', (r) => (refus++, r.fulfill({ status: 503 })));
		for (let fois = 1; fois <= 2; fois++) {
			await page.reload();
			await expect.poll(() => refus, { timeout: 30_000 }).toBeGreaterThanOrEqual(fois);
			await expect(page.getByRole('heading', { level: 1, name: 'Prières' })).toBeVisible();
			await expect(page.getByText('Une partie des prières n’est pas encore sur cet appareil', { exact: false })).toHaveCount(0);
		}
	});
});

test('livret coupé au premier lancement : l’app le dit, et « Réessayer » reprend tout du début', async ({ page }) => {
	await sansAccueil(page);
	let coupe = true;
	await page.route('**/data/prieres/jardin.json', (r) => (coupe ? r.abort() : r.continue()));
	await page.goto('/prieres');
	await expect(page.getByText('Les prières du livret n’ont pas pu être chargées')).toBeVisible({ timeout: 60_000 });
	coupe = false;
	await page.getByRole('button', { name: 'Réessayer' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Prières' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Les prières du livret n’ont pas pu être chargées')).toHaveCount(0);
});

test('un fichier de l’app qui n’arrive pas : l’attente le dit, et propose de recharger', async ({ page }) => {
	await page.route('**/_app/immutable/entry/app.*.js', (r) => r.abort());
	await page.goto('/');
	await expect(attente(page).getByText('Le chargement s’est interrompu')).toBeVisible();
	await expect(attente(page).getByText('Un instant')).toBeHidden();
	await page.unroute('**/_app/immutable/entry/app.*.js');
	await attente(page).getByRole('link', { name: 'rechargez la page' }).click();
	await expect(attente(page)).toHaveCount(0, { timeout: 90_000 });
});

test.describe('iPhone', () => {
	test.use({
		isMobile: true,
		hasTouch: true,
		userAgent:
			'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
	});
	for (const [width, height] of [
		[393, 650],
		[375, 560],
		[320, 568]
	])
		test(`${width} x ${height} : le bouton principal est à l’écran sans défiler, la consigne dit les trois points`, async ({ page }) => {
			await page.setViewportSize({ width, height });
			await page.goto('/');
			const bouton = page.getByRole('button', { name: 'Continuer quand même' });
			await expect(bouton).toBeVisible({ timeout: 90_000 });
			await expect(bouton).toBeInViewport({ ratio: 1 });
			await expect(page.getByText('touchez d’abord les trois points (•••) ou le menu de la page')).toBeVisible();
			// en bas de page, tous les gestes se touchent
			await page.getByRole('button', { name: 'Plus tard' }).scrollIntoViewIfNeeded();
			for (const nom of ['Continuer quand même', 'J’ai déjà un compte', 'Plus tard'])
				await expect(page.getByRole('button', { name: nom })).toBeInViewport({ ratio: 1 });
			await bouton.click();
			await expect(page.getByText('1 sur 4', { exact: true })).toBeVisible();
		});
});

test('« Votre journée » et la liste du jour donnent le même compte', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-02-25T09:00:00+01:00'));
	await page.goto('/');
	const parcours = page.getByRole('dialog', { name: 'Première ouverture' });
	await parcours.getByRole('button', { name: 'Commencer' }).click({ timeout: 90_000 });
	await parcours.getByRole('radio', { name: /^Tout/ }).check();
	await parcours.getByRole('button', { name: 'Garder ainsi' }).click();
	const phrase = await parcours.getByText('avec les lectures').innerText();
	const annonce = /(\d+) lignes à cocher/.exec(phrase)![1];
	await parcours.getByRole('button', { name: 'Entrer au jardin' }).click();
	await expect(page.locator('.bilan > summary')).toContainText(`0 / ${annonce}`);
});

test('un livre pas encore téléchargé, sans réseau : le dire, puis le montrer quand le réseau revient', async ({ page }) => {
	await sansAccueil(page);
	await page.goto('/');
	await expect(page.locator('main[data-prete]')).toBeVisible({ timeout: 90_000 });
	// les fichiers à la demande ne répondent pas ; le reste de l'app est là
	const coupes = /\/data\/(recueils|office)\//;
	await page.context().route(coupes, (r) => r.abort());
	await page.evaluate(async () => {
		for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
		for (const c of await caches.keys()) await caches.delete(c);
	});
	const avis = page.getByText('n’est pas encore sur cet appareil', { exact: false });
	for (const [chemin, faux] of [
		['/meditation?date=2027-01-20', 'Pas de méditation pour ce jour'],
		['/lecture/office?breviaire=romain&date=2027-01-20', 'n’est calculé que pour'],
		['/saint?date=2027-01-20', 'n’ont pas ici de traduction'],
		['/mois?date=2027-03-10', 'Pas encore de recueil ancien']
	]) {
		await page.goto(chemin);
		await expect(avis.first(), chemin).toBeVisible({ timeout: 30_000 });
		await expect(page.getByText(faux), chemin).toHaveCount(0);
	}
	await page.goto('/meditation?date=2027-01-20');
	await expect(avis.first()).toBeVisible();
	await page.context().unroute(coupes);
	await page.getByRole('button', { name: 'Réessayer' }).click();
	await expect(avis).toHaveCount(0);
	await expect(page.locator('article.texte .lecture').first()).toBeVisible();
	// hors de l'année calculée, la phrase d'avant reste vraie
	await page.goto('/lecture/office?breviaire=romain&date=2028-06-01');
	await expect(page.getByText('n’est calculé que pour l’année liturgique 2026-2027')).toBeVisible();
});

test('le Profil dit quand tout est téléchargé', async ({ page }) => {
	test.setTimeout(150_000);
	const erreurs = surveiller(page);
	await sansAccueil(page);
	await page.goto('/profil/application/sans-reseau');
	const etat = page.locator('[data-test="hors-ligne"]');
	await expect(etat).toBeVisible({ timeout: 60_000 });
	await expect(etat).toHaveText(/Tout est sur cet appareil/, { timeout: 120_000 });
	expect(erreurs).toEqual([]);
});

test('hors du calendrier livré : une phrase, et le chemin du retour', async ({ page }) => {
	const erreurs = surveiller(page);
	await sansAccueil(page);
	for (const chemin of ['/?date=2025-11-29', '/?date=2031-11-30', '/imprimer/jour?date=2031-12-25']) {
		await page.goto(chemin);
		await expect(page.getByText('Le calendrier de l’app va du 30 novembre 2025 au 29 novembre 2031.'), chemin).toBeVisible({
			timeout: 60_000
		});
		await expect(page.getByRole('link', { name: 'Revenir à aujourd’hui' })).toBeVisible();
	}
	await page.goto('/?date=2025-11-30');
	await expect(page.locator('main[data-prete]')).toBeVisible({ timeout: 60_000 });
	// le fichier de l'année d'avant ou d'après n'existe pas : le serveur répond 404, et c'est tout ce que dit la console
	expect(erreurs.filter((e) => !e.includes('404'))).toEqual([]);
});

test('fiche du jour : une seule feuille A5', async ({ page }) => {
	test.setTimeout(120_000);
	await sansAccueil(page);
	for (const date of ['2026-12-29', '2026-12-30', '2027-01-01', '2027-04-11', '2027-09-20']) {
		await page.goto(`/imprimer/jour?date=${date}`);
		await expect(page.locator('.fiche li').first()).toBeVisible({ timeout: 60_000 });
		await page.evaluate(() => document.fonts.ready);
		await expect(page.locator('.fiche')).toContainText('La roue du jour');
		const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
		expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)?.length, date).toBe(1);
	}
});
