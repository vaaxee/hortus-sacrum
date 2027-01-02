// Propre de France : la fête paraît à sa date, le Bréviaire ne montre pas un autre office ce jour-là, et un seul réglage rend le
// calendrier universel. Toutes les dates changées sont essayées par src/lib/propre-de-france.test.ts.
import { expect, test, type Page } from '@playwright/test';

const JEANNE = 'Ste Jeanne d’Arc, Vierge';
const ecouter = (page: Page) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	return erreurs;
};
const tient = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const titre = (page: Page) => page.getByRole('heading', { level: 1 });

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

for (const theme of ['jour', 'nuit'])
	test(`7 juin 2027, ${theme} : sainte Jeanne d’Arc, et l’Introït de sa messe avec son livre`, async ({ page }) => {
		const erreurs = ecouter(page);
		await page.addInitScript((t) => localStorage.setItem('hs-theme', t), theme);
		await page.addInitScript(() => localStorage.setItem('hs-theme-heure', 'non'));
		for (const chemin of ['/?date=2027-06-07', '/saint?date=2027-06-07']) {
			await page.goto(chemin);
			await expect(titre(page)).toHaveText(JEANNE, { timeout: 45_000 });
			await expect(page.getByText('cet ordre n’est pas certain')).toHaveCount(1);
			await expect(page.getByText('n’est pas encore dans l’app')).toHaveCount(0);
			expect(await tient(page)).toBe(true);
		}
		await page.goto('/?date=2027-06-07');
		const introit = page.locator('details.introit');
		await introit.locator('summary').click({ timeout: 45_000 });
		await expect(introit).toContainText('glorióse enim magnificátus est');
		await introit.getByRole('button', { name: 'Français' }).click();
		await expect(introit.getByText('Le Seigneur est ma force et ma louange').first()).toBeVisible();
		await expect(introit).toContainText('Ecclesiæ Carnutensis, 1921, p. 31 ; français : Propre du diocèse de Strasbourg, 1949, p. 50');
		await expect(introit).not.toContainText('Divinum Officium');
		expect(await tient(page)).toBe(true);
		expect(erreurs).toEqual([]);
	});

test('les solennités remises au dimanche : une ligne, et l’office du dimanche demeure', async ({ page }) => {
	const erreurs = ecouter(page);
	for (const [date, office, ligne] of [
		['2027-01-10', 'Sainte Famille', 'En France, solennité de l’Épiphanie, remise à ce dimanche.'],
		['2027-05-09', 'Dimanche dans l’octave de l’Ascension', 'En France, solennité de sainte Jeanne d’Arc, célébrée ce dimanche.'],
		['2027-05-30', '2e dimanche après la Pentecôte', 'En France, solennité de la Fête-Dieu, remise à ce dimanche.'],
		['2027-07-04', '7e dimanche après la Pentecôte', 'En France, solennité des saints Pierre et Paul, remise à ce dimanche.']
	]) {
		await page.goto('/?date=' + date);
		await expect(page.getByText(ligne)).toHaveCount(1, { timeout: 45_000 });
		await expect(titre(page)).toContainText(office);
		expect(await tient(page)).toBe(true);
	}
	await page.goto('/?date=2027-05-31');
	await expect(titre(page)).toBeVisible({ timeout: 45_000 });
	await expect(page.getByText('remise à ce dimanche')).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

test('le Bréviaire romain : sainte Jeanne d’Arc dès les vêpres du 6, en latin et en français, avec ses livres', async ({ page }) => {
	const erreurs = ecouter(page);
	const livre = page.locator('[data-test="source-de-france"]');
	await page.goto('/lecture/office?date=2027-06-06&breviaire=romain&heure=vepres');
	await expect(page.getByText('Ecce Joánna').first()).toBeVisible({ timeout: 45_000 });
	await expect(livre).toContainText('p. 28-39');
	await page.goto('/lecture/office?date=2027-06-07&breviaire=romain&heure=laudes');
	await expect(page.getByText('Hóstium victrix').first()).toBeVisible({ timeout: 45_000 });
	await page.getByRole('button', { name: 'Français' }).click();
	await expect(page.getByText('Victorieuse des ennemis, ô Jeanne')).toBeVisible();
	await expect(livre).toContainText(/p\. 28-39\.\s+Français : .*19 septembre 1936/);
	await expect(page.getByText('La traduction des leçons est sur')).toHaveCount(0);
	await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	expect(await tient(page)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('saint Remi : ses vêpres le 30 septembre, ses leçons le 1er, en latin et en français', async ({ page }) => {
	const erreurs = ecouter(page);
	const livre = page.locator('[data-test="source-de-france"]');
	await page.goto('/lecture/office?date=2027-09-30&breviaire=romain&heure=vepres');
	await expect(page.getByText('ut beáti Remígii').first()).toBeVisible({ timeout: 45_000 });
	await expect(page.getByText('O Doctor óptime').first()).toBeVisible();
	await expect(livre).toContainText('p. 25-28');
	await page.goto('/saint?date=2027-10-01');
	await expect(page.getByText('Ses leçons propres se lisent à Matines, en latin et en français')).toBeVisible({ timeout: 45_000 });
	await page.getByRole('link', { name: 'Ouvrir Matines' }).click();
	await expect(page.getByText('Mitis depóne colla').first()).toBeVisible({ timeout: 45_000 });
	await page.getByRole('button', { name: 'Français' }).click();
	await expect(page.getByText('Deviens doux, fier Sicambre')).toBeVisible();
	await expect(livre).toContainText(/Français : .*19 septembre 1936, p\. \[21\]-\[24\]/);
	await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	expect(await tient(page)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('sainte Thérèse : vêpres le 2 octobre, l’office le 3, les leçons et l’oraison en français', async ({ page }) => {
	const erreurs = ecouter(page);
	const livre = page.locator('[data-test="source-de-france"]');
	await page.goto('/lecture/office?date=2027-10-02&breviaire=romain&heure=vepres');
	await expect(page.getByText('Nomen decúsque cóncinant').first()).toBeVisible({ timeout: 45_000 });
	await expect(page.getByText('Sancti Angeli, custódes nostri').first()).toBeVisible();
	await expect(livre).toContainText('p. 28-40');
	await page.goto('/lecture/office?date=2027-10-03&breviaire=romain&heure=matines');
	await expect(page.getByText('Ego flos campi').first()).toBeVisible({ timeout: 45_000 });
	await page.getByRole('button', { name: 'Français' }).click();
	await expect(page.getByText('de répandre sur la terre une pluie continuelle de roses')).toBeVisible();
	await expect(livre).toContainText(/Français : .*Hugueny.*1934, p\. 76 et 86-92/);
	await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	expect(await tient(page)).toBe(true);
	await page.goto('/saint?date=2027-10-03');
	await expect(titre(page)).toContainText('Thérèse', { timeout: 45_000 });
	expect(await tient(page)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('saint Denis : vêpres le 8 octobre, l’office le 9 avec saint Jean Léonardi, et le français', async ({ page }) => {
	const erreurs = ecouter(page);
	const livre = page.locator('[data-test="source-de-france"]');
	await page.goto('/lecture/office?date=2027-10-08&breviaire=romain&heure=vepres');
	await expect(page.getByText('Deus, qui hodiérna die beátum Dionýsium').first()).toBeVisible({ timeout: 45_000 });
	await expect(page.getByText('S. Birgittæ Viduæ').first()).toBeVisible();
	await expect(livre).toContainText('p. 44-49');
	await page.goto('/lecture/office?date=2027-10-09&breviaire=romain&heure=matines');
	await expect(page.getByText('unus ex Areopagítis judícibus').first()).toBeVisible({ timeout: 45_000 });
	await expect(page.getByText('Joánnes Leonárdi non longe').first()).toBeVisible();
	await page.getByRole('button', { name: 'Français' }).click();
	await expect(page.getByText('La tradition rapporte de lui, qu')).toBeVisible();
	await expect(livre).toContainText(/Français : .*Hugueny.*1934, p\. 6-9/);
	await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	expect(await tient(page)).toBe(true);
	expect(erreurs).toEqual([]);
});

test.describe('une fête dont l’office manque', () => {
	test.use({ serviceWorkers: 'block' });
	test('rien ce jour-là, un mot la veille, les heures les autres jours', async ({ page }) => {
		const denis = 'Ss. Denis, Évêque, Rustique';
		await page.route(/breviaire-france\/2026-2027\/10-0[89]\.json/, (r) => r.fulfill({ status: 404 }));
		await page.goto('/lecture/office?date=2027-10-09&breviaire=romain');
		await expect(page.locator('[data-test="office-a-venir"]')).toContainText(denis, { timeout: 45_000 });
		expect(await tient(page)).toBe(true);
		await page.goto('/lecture/office?date=2027-10-08&breviaire=romain');
		await expect(page.locator('[data-test="manque-de-france"]')).toContainText(`Demain, fête propre à la France : ${denis}`, {
			timeout: 45_000
		});
		await page.goto('/lecture/office?date=2027-06-09&breviaire=romain');
		await expect(page.getByText('Matines').first()).toBeVisible({ timeout: 45_000 });
		await expect(page.locator('[data-test="manque-de-france"], [data-test="office-a-venir"]')).toHaveCount(0);
	});
});

test('sainte Geneviève : sa mémoire aux vêpres du 2 janvier et à Laudes du 3, avec son livre', async ({ page }) => {
	const erreurs = ecouter(page);
	for (const [date, heure] of [
		['2027-01-02', 'vepres'],
		['2027-01-03', 'laudes'],
		['2027-01-03', 'matines']
	]) {
		await page.goto(`/lecture/office?date=${date}&breviaire=romain&heure=${heure}`);
		await expect(page.getByText(/S\. Genovefæ Virginis/).first()).toBeVisible({ timeout: 45_000 });
		await expect(page.locator('[data-test="source-de-france"]')).toContainText('Rotomagensis');
		await expect(page.locator('[data-test="manque-de-france"]')).toHaveCount(0);
		expect(await tient(page)).toBe(true);
	}
	expect(erreurs).toEqual([]);
});

test('sainte Clotilde : sa mémoire en latin et en français, aux vêpres du 2 juin et à Laudes du 3', async ({ page }) => {
	const erreurs = ecouter(page);
	for (const [date, heure, francais] of [
		['2027-06-02', 'vepres', /Vous êtes l.honneur de notre peuple/],
		['2027-06-03', 'laudes', /Lorsque Clotilde eut invoqué Dieu/]
	] as const) {
		await page.goto(`/lecture/office?date=${date}&breviaire=romain&heure=${heure}`);
		await expect(page.getByText(/S\. Clotildis Reginæ/).first()).toBeVisible({ timeout: 45_000 });
		const bouton = page.getByRole('button', { name: 'Français' });
		if ((await bouton.getAttribute('aria-pressed')) !== 'true' && (await bouton.getAttribute('aria-expanded')) !== 'true')
			await bouton.click();
		await expect(page.getByText(francais)).toBeVisible();
		await expect(page.getByText(/regardez favorablement la nation française/)).toBeVisible();
		await expect(page.locator('[data-test="source-de-france"]')).toContainText('Desclée De Brouwer');
		await expect(page.locator('[data-test="manque-de-france"]')).toHaveCount(0);
		expect(await tient(page)).toBe(true);
	}
	expect(erreurs).toEqual([]);
});

test('le réglage : une case, et le calendrier universel revient, puis la France', async ({ page }) => {
	const erreurs = ecouter(page);
	await page.goto('/profil/application');
	await page.getByRole('link', { name: /Calendrier.*fêtes de la France/ }).click();
	const boite = page.getByRole('checkbox', { name: 'Fêtes propres à la France' });
	await expect(boite).toBeChecked();
	expect(await tient(page)).toBe(true);
	await boite.uncheck();
	await page.goto('/?date=2027-06-07');
	await expect(titre(page)).toContainText('octave du Sacré-Cœur', { timeout: 45_000 });
	await page.goto('/calendrier/semaine?d=2027-06-07');
	await expect(page.locator('.ordo')).toContainText('octave du Sacré-Cœur', { timeout: 45_000 });
	await expect(page.locator('.ordo')).not.toContainText('Jeanne d’Arc');
	await page.goto('/profil/application/calendrier');
	await boite.check();
	await page.goto('/calendrier/semaine?d=2027-06-07');
	await expect(page.locator('.ordo')).toContainText(JEANNE, { timeout: 45_000 });
	expect(erreurs).toEqual([]);
});

test('une fête déjà ajoutée à la main : une seule ligne avec la France, et elle est gardée', async ({ page }) => {
	test.setTimeout(90_000);
	const erreurs = ecouter(page);
	const MIENNE = 'Sainte Jeanne d’Arc, ma patronne';
	await page.goto('/?date=2028-05-30');
	await expect(titre(page)).toHaveText(JEANNE, { timeout: 45_000 });
	await page.evaluate(async (titre) => {
		const db = await new Promise<IDBDatabase>((ok) => {
			const r = indexedDB.open('hebdomada');
			r.onsuccess = () => ok(r.result);
		});
		const tx = db.transaction(['fetes'], 'readwrite');
		const d = '2027-01-02T00:00:00.000Z';
		tx.objectStore('fetes').put({ id: 'essai', genre: 'saint', titre, mois: 5, jour: 30, creeLe: d, modifieLe: d });
		await new Promise((ok) => (tx.oncomplete = ok));
		db.close();
	}, MIENNE);
	// chaque écran, avec la France puis sans elle : la fête personnelle se tait, puis revient
	const ECRANS: [string, string][] = [
		['/?date=2028-05-30', 'h1'],
		['/calendrier/semaine?d=2028-05-30', '.ordo'],
		['/calendrier?m=2028-05', '.ordo'],
		['/calendrier/annee?a=2027', '.deuxieme']
	];
	for (const france of ['oui', 'non']) {
		await page.evaluate((v) => localStorage.setItem('calendrier-france', v), france);
		for (const [chemin, repere] of ECRANS) {
			await page.goto(chemin);
			await expect(page.locator(repere).first()).toBeVisible({ timeout: 45_000 });
			if (france === 'oui') await expect(page.getByText(JEANNE).first(), chemin).toBeVisible({ timeout: 45_000 });
			if (france === 'oui') await expect(page.getByText(MIENNE), chemin).toHaveCount(0);
			// la vue Année la nomme sous son mois et dans la liste des dates personnelles
			else await expect(page.getByText(MIENNE).first(), chemin).toBeVisible();
		}
		await page.goto('/fetes');
		await expect(page.getByText(MIENNE).first()).toBeVisible({ timeout: 45_000 });
	}
	expect(erreurs).toEqual([]);
});
