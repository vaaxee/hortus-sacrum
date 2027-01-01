// Éditeur de recueils (REFONTE § 6, lot 11) : ajout par copier-coller, découpage, affectation à un mois, puis
// méditation du jour ; correction d'une entrée d'un recueil livré, puis retour au texte livré.
import { expect, test } from '@playwright/test';

test('un recueil collé, découpé et affecté à décembre donne la méditation du 5 décembre', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/recueils/editer');
	await page.getByLabel('Titre', { exact: true }).fill('Mois de l’Avent (essai)');
	await page.getByLabel('Le recueil sert pour').selectOption('mois');
	await page.getByRole('combobox', { name: /^Mois/ }).selectOption('12');
	const texte = [1, 2, 3, 4, 5, 6].map((n) => `=== Jour ${n} de l’essai\nTexte du jour ${n}.`).join('\n\n');
	await page.getByLabel('Texte à découper').fill(texte);
	await page.getByRole('button', { name: 'Découper en entrées' }).click();
	await expect(page.getByText('Entrées (6)')).toBeVisible();
	await page.getByRole('button', { name: 'Enregistrer le recueil' }).click();
	await expect(page).toHaveURL(/\/recueils\?r=/);
	await expect(page.getByRole('link', { name: 'Jour 5 de l’essai' })).toBeVisible();

	await page.goto('/meditation?date=2026-12-05');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jour 5 de l’essai');
	await expect(page.getByText('Texte du jour 5.')).toBeVisible();

	await page.goto('/recueils');
	await expect(page.getByRole('link', { name: 'Mois de l’Avent (essai)' })).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('corriger une entrée livrée, puis rétablir le texte livré', async ({ page }) => {
	await page.goto('/recueils?r=mois-purgatoire&n=0');
	const titre = page.getByRole('heading', { level: 1 });
	await expect(titre).not.toBeEmpty();
	const livre = await titre.textContent();
	await page.getByRole('button', { name: 'Corriger cette entrée' }).click();
	await page.getByLabel('Titre').fill(`${livre} (corrigé)`);
	await page.getByRole('button', { name: 'Enregistrer la correction' }).click();
	await expect(titre).toHaveText(`${livre} (corrigé)`);
	await expect(page.getByText('Corrigée par vous.')).toBeVisible();
	await page.getByRole('button', { name: 'Rétablir le texte livré' }).click();
	await expect(titre).toHaveText(livre!);
});

test('le 23 juin, ajouté à la fin du fichier, se lit entre le 22 et le 24', async ({ page }) => {
	await page.goto('/recueils?r=mois-sacre-coeur');
	const lignes = page.locator('.table li a');
	await expect(lignes).toHaveCount(30);
	await expect(lignes.nth(21)).toHaveText(/^Vingt-deuxième jour/);
	await expect(lignes.nth(22)).toHaveText(/^Vingt-troisième jour/);
	await expect(lignes.nth(23)).toHaveText(/^Vingt-quatrième jour/);
	const titre = page.getByRole('heading', { level: 1 });
	await lignes.nth(21).click();
	await expect(titre).toHaveText(/^Vingt-deuxième jour/);
	await page.getByRole('link', { name: 'suivante' }).click();
	await expect(titre).toHaveText(/^Vingt-troisième jour/);
	await page.getByRole('link', { name: 'suivante' }).click();
	await expect(titre).toHaveText(/^Vingt-quatrième jour/);
	await page.getByRole('link', { name: 'précédente' }).click();
	await expect(titre).toHaveText(/^Vingt-troisième jour/);
});

test('« Le 30 avril » ouvre le mois de Marie : en tête ce jour-là, et avant le premier jour dans la table', async ({ page }) => {
	const titre = page.getByRole('heading', { level: 1 });
	await page.goto('/meditation?date=2027-04-30');
	await expect(titre).toHaveText('Le 30 avril — Ouverture du mois de Marie');
	await expect(page.getByText('Enfants de Marie, nous aimons à appliquer ces paroles')).toBeVisible();
	// les autres méditations du jour restent au choix
	await expect(page.getByRole('group', { name: 'Méditations de ce jour' }).getByRole('button').nth(1)).toBeVisible();
	await page.getByRole('link', { name: 'lendemain' }).click();
	await expect(titre).toHaveText(/^Premier jour/);

	await page.goto('/mois?date=2027-04-30');
	await expect(page.getByRole('link', { name: 'Le 30 avril — Ouverture du mois de Marie' })).toBeVisible();

	await page.goto('/recueils?r=mois-marie');
	const lignes = page.locator('.table li a');
	await expect(lignes).toHaveCount(32);
	await expect(lignes.nth(0)).toHaveText(/^Le 30 avril/);
	await expect(lignes.nth(1)).toHaveText(/^Premier jour/);
	await lignes.nth(0).click();
	await expect(titre).toHaveText(/^Le 30 avril/);
	await expect(page.getByRole('link', { name: 'précédente' })).toHaveCount(0);
	await page.getByRole('link', { name: 'suivante' }).click();
	await expect(titre).toHaveText(/^Premier jour/);
	await page.getByRole('link', { name: 'précédente' }).click();
	await expect(titre).toHaveText(/^Le 30 avril/);
});

test('méditation : le parcours de Chaignon continue d’une année à l’autre, en pause pendant un mois consacré', async ({ page }) => {
	const choix = page.getByRole('group', { name: 'Méditations de ce jour' }).getByRole('button');
	// en juillet, le Précieux Sang est en tête ; celle qui attend reste au choix, en dernier, et passe devant le 2 août
	await page.goto('/meditation?date=2027-07-30');
	await expect(choix.first()).toContainText('Précieux Sang', { timeout: 60_000 });
	const attend = (await choix.last().textContent())!;
	expect(attend).toContain('Chaignon');
	await page.goto('/meditation?date=2027-08-02');
	await expect(choix.first()).toHaveText(attend, { timeout: 60_000 });
	// deux années à lire : la 70e en octobre 2027, la 71e en janvier 2028
	await page.goto('/meditation?date=2027-10-30');
	await expect(choix.first()).toHaveText('Chaignon · Jésus-Christ modèle de la parfaite humilité', { timeout: 60_000 });
	await page.goto('/meditation?date=2028-01-14');
	await expect(choix.first()).toHaveText('Chaignon · L’humilité. — Son excellence', { timeout: 60_000 });
});
