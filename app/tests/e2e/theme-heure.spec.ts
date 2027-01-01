// Clair ou sombre selon l'heure (src/lib/theme-heure.ts) : allumée d'office, sombre à 17 h, clair à 7 h, sur une horloge
// simulée. Les trois projets éteignent la bascule (playwright.config.ts) ; ce fichier la laisse comme l'app la livre.
// Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });
// chaque test ouvre une app neuve, qui sème sa base, parfois deux fois (rechargement)
test.describe.configure({ timeout: 120_000 });

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
async function ouvrir(page: Page, quand: string, garde: Record<string, string> = {}, chemin = '/profil/application/apparence') {
	await page.addInitScript((g) => {
		sessionStorage.setItem('accueil-vu', '1');
		// une seule fois : un rechargement garde ce que la page a réglé
		if (!sessionStorage.getItem('pose')) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v);
		sessionStorage.setItem('pose', '1');
	}, garde);
	await page.clock.install({ time: new Date(quand) });
	await page.goto(chemin);
	await pret(page, chemin);
}
/** L'app a démarré (première ouverture : elle sème d'abord sa base). */
const pret = (page: Page, chemin = '/profil/application/apparence') =>
	expect(chemin === '/' ? page.locator('li[id^="ligne-"]').first() : page.getByRole('group', { name: 'Thème' })).toBeVisible({
		timeout: 60_000
	});
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme ?? 'appareil');
const attendre = (page: Page, t: string) => expect.poll(() => theme(page)).toBe(t);
const fond = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const garde = (page: Page, cle: string) => page.evaluate((k) => localStorage.getItem(k), cle);
/** Le thème posé avant le premier affichage (script de app.html), relevé avant que l'app ne démarre. */
async function avantLeDemarrage(page: Page) {
	await page.addInitScript(() =>
		document.addEventListener(
			'DOMContentLoaded',
			() => ((window as unknown as { premier: string }).premier = document.documentElement.dataset.theme ?? 'appareil')
		)
	);
}
/** L'app quitte l'écran, puis revient plus tard ; le téléphone a suspendu les minuteries entre-temps. */
async function revenir(page: Page, quand: string) {
	const visibilite = (etat: string) =>
		page.evaluate((v) => {
			Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
			document.dispatchEvent(new Event('visibilitychange'));
		}, etat);
	await visibilite('hidden');
	await page.clock.setSystemTime(new Date(quand));
	await visibilite('visible');
}
const groupe = (page: Page) => page.getByRole('group', { name: 'Thème' });
const presse = (page: Page, nom: string) => expect(groupe(page).getByRole('button', { name: nom })).toHaveAttribute('aria-pressed', 'true');

test('le soir, l’app s’ouvre en sombre, quel que soit le thème de l’appareil', async ({ page }) => {
	const erreurs = surveiller(page);
	await avantLeDemarrage(page);
	await ouvrir(page, '2026-12-28T18:00:00+01:00');
	await attendre(page, 'nuit');
	expect(await page.evaluate(() => (window as unknown as { premier: string }).premier)).toBe('nuit');
	expect(await fond(page)).toBe('rgb(34, 8, 15)');
	await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', 'rgb(34, 8, 15)');
	await presse(page, 'Selon l’heure');
	await expect(page.getByLabel('Clair le jour, sombre le soir')).toBeChecked();
	await expect(page.getByLabel('Sombre à')).toHaveValue('17:00');
	await expect(page.getByLabel('Clair à')).toHaveValue('07:00');
	await expect(page.locator('[data-test="aide-bascule"]')).toContainText('vaut jusqu’à la bascule suivante');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	expect(erreurs).toEqual([]);
});

test('le jour, l’app s’ouvre en clair, quel que soit le thème de l’appareil', async ({ page }) => {
	await avantLeDemarrage(page);
	await ouvrir(page, '2026-12-28T10:00:00+01:00');
	await attendre(page, 'jour');
	expect(await page.evaluate(() => (window as unknown as { premier: string }).premier)).toBe('jour');
	expect(await fond(page)).toBe('rgb(250, 245, 239)');
});

test('la page restée ouverte bascule à 17 h, puis au retour au premier plan le lendemain', async ({ page }) => {
	const erreurs = surveiller(page);
	await ouvrir(page, '2026-12-28T16:58:30+01:00', {}, '/');
	await attendre(page, 'jour');
	await page.clock.runFor(60_000);
	expect(await theme(page)).toBe('jour');
	await page.clock.runFor(60_000);
	await attendre(page, 'nuit');
	expect(await fond(page)).toBe('rgb(34, 8, 15)');
	await revenir(page, '2026-12-29T07:30:00+01:00');
	await attendre(page, 'jour');
	expect(erreurs).toEqual([]);
});

test('un thème choisi avant la mise à jour cède à l’heure sans être effacé ; la case décochée le rend', async ({ page }) => {
	await ouvrir(page, '2026-12-28T18:00:00+01:00', { 'hs-theme': 'jour' });
	await attendre(page, 'nuit');
	expect(await garde(page, 'hs-theme')).toBe('jour');
	await presse(page, 'Selon l’heure');
	await page.getByLabel('Clair le jour, sombre le soir').uncheck();
	await attendre(page, 'jour');
	await presse(page, 'Jour');
	await expect(page.locator('[data-test="aide-bascule"]')).toContainText('gardé à toute heure');
	await expect(groupe(page).getByRole('button', { name: 'Selon l’appareil' })).toBeVisible();
	expect(await garde(page, 'hs-theme-heure')).toBe('non');
	// éteinte, la bascule ne revient pas : ni à l'heure suivante, ni au rechargement
	await revenir(page, '2026-12-29T18:00:00+01:00');
	await page.reload();
	await pret(page);
	await attendre(page, 'jour');
	await expect(page.getByLabel('Clair le jour, sombre le soir')).not.toBeChecked();
});

test('un thème choisi à la main vaut jusqu’à la bascule suivante', async ({ page }) => {
	await ouvrir(page, '2026-12-28T18:00:00+01:00');
	await attendre(page, 'nuit');
	await groupe(page).getByRole('button', { name: 'Jour' }).click();
	await attendre(page, 'jour');
	await presse(page, 'Jour');
	// il tient la nuit durant, rechargement compris
	await revenir(page, '2026-12-28T23:30:00+01:00');
	await page.reload();
	await pret(page);
	await attendre(page, 'jour');
	await presse(page, 'Jour');
	// à 7 h l'heure reprend la main (clair), et à 17 h le sombre revient
	await revenir(page, '2026-12-29T07:00:00+01:00');
	await presse(page, 'Selon l’heure');
	await attendre(page, 'jour');
	await revenir(page, '2026-12-29T17:00:00+01:00');
	await attendre(page, 'nuit');
	expect(await garde(page, 'hs-theme')).toBe('jour');
});

test('les heures se règlent', async ({ page }) => {
	await ouvrir(page, '2026-12-28T18:00:00+01:00');
	await attendre(page, 'nuit');
	await page.getByLabel('Sombre à').fill('19:30');
	await page.getByLabel('Sombre à').dispatchEvent('change');
	await attendre(page, 'jour');
	await expect(page.locator('[data-test="aide-bascule"]')).toContainText('19 h 30');
	expect(await garde(page, 'hs-theme-soir')).toBe('19:30');
	await revenir(page, '2026-12-28T19:30:00+01:00');
	await attendre(page, 'nuit');
	await revenir(page, '2026-12-29T06:00:00+01:00');
	await attendre(page, 'nuit');
	await page.getByLabel('Clair à').fill('05:30');
	await page.getByLabel('Clair à').dispatchEvent('change');
	await attendre(page, 'jour');
	// une heure vidée revient à celle d'office, et le champ la montre
	await page.getByLabel('Sombre à').fill('');
	await page.getByLabel('Sombre à').dispatchEvent('change');
	await expect(page.getByLabel('Sombre à')).toHaveValue('17:00');
	await page.getByLabel('Sombre à').fill('');
	await page.getByLabel('Sombre à').dispatchEvent('change');
	await expect(page.getByLabel('Sombre à')).toHaveValue('17:00');
	expect(await garde(page, 'hs-theme-soir')).toBe('17:00');
});
