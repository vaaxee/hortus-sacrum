// Le saint du jour sous le Martyrologe (décision du 22 déc. 2026) : vie, prière de sainte Gertrude où l'oraison de la messe
// est fondue (demande du 26 déc.), pour le saint dont on fait l'office seulement ; et la même prière sur la page /saint.
import { expect, test } from '@playwright/test';

test('3 décembre : saint François-Xavier sous le Martyrologe', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
	await page.goto('/?date=2026-12-03');
	const martyrologe = page.locator('details.martyrologe');
	await page.waitForLoadState('networkidle');
	await martyrologe.locator(':scope > summary').click();
	const saint = martyrologe.getByRole('region', { name: 'Le saint du jour' });
	await expect(saint).toContainText('S. François-Xavier, Confesseur');
	await saint.locator('summary', { hasText: 'Sa vie' }).click();
	await expect(saint).toContainText('Leçon IV');
	await expect(saint.locator('summary', { hasText: 'Oraison de la messe' })).toHaveCount(0);
	await saint.locator('summary', { hasText: 'Prière de sainte Gertrude' }).click();
	const priere = saint.locator('details.priere > .lecture');
	await expect(priere).toContainText('François-Xavier');
	await expect(priere).not.toContainText('N...');
	await expect(priere.locator('p').last()).toHaveText(
		/^O Dieu qui avez voulu réunir à votre Église les peuples des Indes.*Ainsi soit-il\.$/
	);
	// texte visible, donc vide tant que le volet se déplie : attendre la fin de l'ouverture
	await expect.poll(async () => (await priere.innerText()).match(/Ainsi soit-il|Amen/g)?.length).toBe(1);
	await expect(saint).toContainText('traduction du P. Hugueny');
	// le latin, une seule fois, à déplier
	const latin = saint.locator('.autre-langue');
	await expect(latin).toBeHidden();
	await saint.getByRole('button', { name: 'Latin', exact: true }).click();
	await expect(latin).toBeVisible();
	await expect(latin).toContainText('Deus, qui Indiárum gentes beáti Francísci');
	expect((await page.locator('main').textContent())!.split('Indiárum gentes')).toHaveLength(2);
	expect(erreurs).toEqual([]);
});

test('une férie : rien que les éloges du Martyrologe', async ({ page }) => {
	await page.goto('/?date=2026-12-23');
	const martyrologe = page.locator('details.martyrologe');
	await page.waitForLoadState('networkidle');
	await martyrologe.locator(':scope > summary').click();
	await expect(martyrologe.locator('details.eloge').first()).toBeVisible();
	await expect(martyrologe.getByRole('region', { name: 'Le saint du jour' })).toHaveCount(0);
});

test('la page du saint : l’oraison de la messe fondue dans la prière de sainte Gertrude', async ({ page }) => {
	await page.goto('/saint?date=2027-01-15');
	const gertrude = page.getByRole('region', { name: 'Prière de sainte Gertrude au saint du jour' });
	await expect(gertrude.locator('.lecture').first()).toContainText('O Dieu qui nous réjouissez par la fête annuelle du bienheureux Paul');
	await expect(page.getByRole('region', { name: 'Oraison de la messe du saint' })).toHaveCount(0);
	await expect(gertrude.locator('.autre-langue')).toBeHidden();
	await expect(gertrude.locator('.autre-langue')).toContainText('Deus, qui nos beáti Pauli Confessóris tui');
});

test('22 avril : l’oraison des saints papes, avec la source du feuillet', async ({ page }) => {
	await page.goto('/saint?date=2027-04-22');
	const gertrude = page.getByRole('region', { name: 'Prière de sainte Gertrude au saint du jour' });
	await expect(gertrude.locator('.lecture').first()).toContainText('des bienheureux Soter et Caius, vos Martyrs et Souverains Pontifes');
	await expect(gertrude.locator('.autre-langue')).toContainText('Sotérem et Cajum');
	await expect(gertrude).toContainText('mis au pluriel comme la p. 2 le prescrit');
	await expect(gertrude).not.toContainText('Hugueny');
	await expect(gertrude.getByRole('link', { name: 'p. 1-2' })).toHaveAttribute('href', /france-offices-fr-1936-2$/);
});

test('sans traduction ancienne, le latin tient la même place dans la prière', async ({ page }) => {
	await page.goto('/saint?date=2027-09-03');
	const gertrude = page.getByRole('region', { name: 'Prière de sainte Gertrude au saint du jour' });
	await expect(gertrude.locator('.lecture p[lang="la"]')).toContainText('Deus, qui ad tuéndam cathólicam fidem');
	await expect(gertrude.locator('.autre-langue')).toHaveCount(0);
	expect((await gertrude.locator('.lecture').innerText()).match(/Ainsi soit-il|Amen/g)).toHaveLength(1);
});

test('29 septembre : la prière propre à saint Michel, tirée du livre de sainte Gertrude', async ({ page }) => {
	await page.goto('/?date=2027-09-29');
	await page.waitForLoadState('networkidle');
	const martyrologe = page.locator('details.martyrologe');
	await martyrologe.locator(':scope > summary').click();
	const saint = martyrologe.getByRole('region', { name: 'Le saint du jour' });
	await saint.locator('summary', { hasText: 'Prière de sainte Gertrude' }).click();
	await expect(saint).toContainText('Je vous salue, Prince très-glorieux, Archange saint Michel.');
});
