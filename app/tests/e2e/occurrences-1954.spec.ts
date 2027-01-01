import { expect, test } from '@playwright/test';

/** Occurrences rares (engine/tests/test_occurrences_1954.py) : le nom du jour et son Introït à l'écran. */
for (const [date, office, introit] of [
	['2029-03-25', 'Dimanche des Rameaux', 'Dómine, ne longe'],
	['2029-04-09', 'Annonciation de la Bienheureuse Vierge Marie', 'Vultum tuum'],
	['2030-12-09', '2e jour dans l’octave de l’Immaculée Conception', 'Gaudens gaudébo'],
	['2030-12-30', '6e jour dans l’octave de Noël', 'Puer natus est nobis'],
	['2028-02-12', '6e dimanche après l’Épiphanie (anticipé au samedi)', 'Adoráte Deum'],
	['2029-11-18', 'Dédicace des Basiliques des Ss. Pierre et Paul', 'Terríbilis est locus iste'],
	['2031-08-10', 'S. Laurent, Martyr', 'Conféssio et pulchritúdo'],
	['2031-09-14', 'Exaltation de la Sainte Croix', 'Nos autem gloriári'],
	['2031-11-09', 'Dédicace de l’Archibasilique du Très-Saint-Sauveur', 'Terríbilis est locus iste'],
	['2031-11-03', 'Commémoraison de tous les fidèles défunts', 'Réquiem ætérnam']
]) {
	test(`${date} : ${office}`, async ({ page }) => {
		const erreurs: string[] = [];
		page.on('pageerror', (e) => erreurs.push(e.message));
		await page.goto(`/?date=${date}`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(office, { timeout: 45_000 });
		await expect(page.locator('details.introit')).toContainText(introit);
		expect(erreurs).toEqual([]);
	});
}

test('samedi libre : office de la Sainte Vierge, le saint de rite simple commémoré', async ({ page }) => {
	await page.goto('/?date=2029-02-03');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Office de la Sainte Vierge le samedi', { timeout: 45_000 });
	await expect(page.locator('p.comm')).toContainText('S. Blaise, Évêque et Martyr');
	await expect(page.getByRole('region', { name: 'Le saint du jour' })).toHaveCount(0);
});

test('dimanche anticipé au samedi : le saint du samedi est commémoré', async ({ page }) => {
	await page.goto('/?date=2027-01-23');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('3e dimanche après l’Épiphanie (anticipé au samedi)', {
		timeout: 45_000
	});
	await expect(page.locator('p.comm')).toContainText('S. Raymond de Peñafort, Confesseur');
	await expect(page.locator('p.comm')).toContainText('Ste Émérentienne, Vierge et Martyre');
	await expect(page.getByRole('region', { name: 'Le saint du jour' })).toHaveCount(0);
});

const NEUVAINE = '#ligne-prog\\:neuvaine-annonciation';
for (const [date, dite] of [
	['2026-03-16', true],
	['2027-03-16', false],
	['2027-03-27', true],
	['2027-04-04', true],
	['2027-04-05', false],
	['2029-03-31', true],
	['2029-04-08', true]
] as const) {
	test(`neuvaine de l’Annonciation, qui suit la fête : ${dite ? 'dite' : 'non dite'} le ${date}`, async ({ page }) => {
		await page.goto(`/?date=${date}`);
		await expect(page.locator('#ligne-prog\\:chapelet')).toBeVisible({ timeout: 45_000 });
		await expect(page.locator('details.introit, .station').first()).toBeAttached({ timeout: 45_000 });
		await expect(page.locator(NEUVAINE)).toHaveCount(dite ? 1 : 0);
	});
}

test('mon année : la neuvaine de la fête transférée y garde son nom', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.clock.install({ time: new Date('2027-04-02T10:00:00+02:00') });
	await page.goto('/');
	const coche = page.locator(NEUVAINE).getByRole('checkbox');
	await coche.click({ timeout: 45_000 });
	// la case se lit dans la base : cochée, la coche est écrite, et la page peut se quitter
	await expect(coche).toBeChecked();
	await page.goto('/historique');
	await expect(page.locator('main')).toContainText("Neuvaine pour la fête de l'Annonciation", { timeout: 45_000 });
});
