// Grande bibliothèque : un livre se télécharge à la demande, se lit, garde sa page, se relit sans réseau et se retire.
// Ne vérifie aucun texte religieux mot pour mot (src/lib/livres.test.ts).
import { expect, test } from '@playwright/test';

test('télécharger, lire, reprendre, retirer', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const livres: string[] = [];
	page.on('request', (r) => {
		if (/\/data\/livres\/(?!index)/.test(r.url())) livres.push(r.url());
	});
	const sansDebord = async () =>
		expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), 'défilement horizontal').toBe(false);

	await page.goto('/lecture');
	await page.getByRole('link', { name: /Livres spirituels/ }).click();
	await expect(page.getByRole('heading', { name: 'Bibliothèque' })).toBeVisible();
	const prendre = page.getByRole('button', { name: /^Télécharger : L’Imitation/ });
	await expect(prendre).toBeVisible();
	expect(livres, 'aucun livre pris sans demande').toEqual([]);
	await prendre.click();
	await page.getByRole('link', { name: /^Ouvrir : L’Imitation/ }).click();
	await expect(page.getByRole('heading', { name: 'Livre quatrième' })).toBeVisible();
	await sansDebord();
	await page.locator('.table a').nth(1).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre II');
	await expect(page.locator('article.lecture p').first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Réflexion' })).toBeVisible();
	await sansDebord();
	await page.getByRole('link', { name: /suivant/ }).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre III');

	// la page est gardée
	await page.goto('/lecture/bibliotheque');
	await expect(page.locator('.ou')).toHaveText('Livre premier, chapitre III');
	await page.getByRole('link', { name: /^Reprendre/ }).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre III');

	// un passage par jour : au choix, rien d'office
	await page.goto('/lecture/bibliotheque?date=2027-02-01');
	const choix = page.getByRole('combobox', { name: 'Livre' });
	await expect(choix).toHaveValue('');
	await expect(page.locator('.lecture')).toHaveCount(0);
	await choix.selectOption({ label: 'L’Imitation de Jésus-Christ' });
	await expect(page.locator('.source a')).toContainText('Livre premier, chapitre I');
	await sansDebord();
	if (info.project.name === 'telephone') await expect(choix).toHaveCSS('min-height', '44px');

	// retirer : le livre quitte l'appareil, la page marquée reste
	await page.goto('/lecture/bibliotheque/imitation');
	await page.getByRole('button', { name: 'Retirer de cet appareil' }).click();
	await expect(prendre).toBeVisible();
	await prendre.click();
	await expect(page.getByRole('link', { name: /^Reprendre/ })).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('un livre téléchargé se lit sans réseau ; un autre attend le réseau', async ({ page, context }) => {
	test.setTimeout(120_000);
	await page.goto('/lecture/bibliotheque/imitation');
	await page.getByRole('button', { name: 'Télécharger' }).click();
	await expect(page.locator('.table a').first()).toBeVisible();
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
		if (!navigator.serviceWorker.controller)
			await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
	});
	await context.setOffline(true);
	await page.goto('/lecture/bibliotheque/imitation?ch=II-1');
	await expect(page.locator('article.lecture p').first()).toBeVisible();
	await page.goto('/lecture/bibliotheque/inconnu');
	await expect(page.getByText('Ce livre n’est pas dans la bibliothèque.')).toBeVisible();
	await context.setOffline(false);
});

test('rien de la bibliothèque dans Aujourd’hui', async ({ page }) => {
	await page.goto('/?date=2027-02-01');
	await expect(page.getByRole('link', { name: 'Prières' }).first()).toBeVisible();
	await expect(page.locator('main')).not.toContainText(/bibliothèque|Imitation de Jésus-Christ/i);
});
