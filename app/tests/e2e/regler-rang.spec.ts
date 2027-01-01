// « Régler le programme » : le rang de chaque ligne (principale, ordinaire, optionnelle) se règle dans la surcouche
// (`ReglageProgramme.rang`) ; « Choisir mes prières » et cet écran montrent toujours le même état. La ligne quitte ou rejoint Aujourd'hui selon le choix du
// bilan du jour, revient à son rang livré, et le réglage tient après rechargement. Téléphone, clair et sombre selon le projet.
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

const ligne = (page: Page, id: string) => page.locator(`a[href*="${encodeURIComponent(id)}"]`).first();
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const COURONNE = 'prog:petite-couronne';
const BRIGITTE = 'prog:brigitte';
const CHAPELET = 'prog:chapelet';
const LE_27 = '/?date=2027-02-27';

test('le rang d’une ligne se règle, la fait quitter ou rejoindre Aujourd’hui, et revient au défaut', async ({ page }, info) => {
	test.setTimeout(240_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const capture = async (nom: string) => {
		if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-${nom}.png` });
	};
	const aujourdhui = async () => {
		await page.goto(LE_27);
		await expect(ligne(page, 'prog:priere-du-soir')).toBeVisible({ timeout: 60_000 });
	};
	const niveau = async (nom: string) => {
		const bouton = page.getByRole('button', { name: nom, exact: true });
		if (!(await bouton.isVisible())) await page.getByText('Bilan du jour').click();
		await bouton.click();
		await expect(bouton).toHaveAttribute('aria-pressed', 'true');
	};
	const rang = (titre: string) => page.getByRole('group', { name: `Rang de « ${titre} »` });
	const choix = (titre: string, nom: string) => rang(titre).getByRole('button', { name: nom, exact: true });
	const article = (titre: string) => page.locator('li').filter({ has: rang(titre) });
	const programme = async () => {
		await page.goto('/programme');
		await expect(rang('Chapelet')).toBeVisible({ timeout: 60_000 });
	};
	const COUR = 'Petite couronne de la sainte Vierge';

	// la journée de tous : la couronne est là, rien n'est laissé
	await aujourdhui();
	await expect(ligne(page, COURONNE)).toBeVisible();
	await expect(page.getByText(/laissées? de côté/)).toHaveCount(0);

	// le rang livré est montré ; la phrase d'aide dit le lien avec Aujourd'hui
	await programme();
	await expect(page.getByText('Le rang de chaque ligne dit quand elle paraît sur Aujourd’hui', { exact: false })).toBeVisible();
	await expect(choix(COUR, 'Optionnelle')).toHaveAttribute('aria-pressed', 'true');
	await expect(choix('Chapelet', 'Principale')).toHaveAttribute('aria-pressed', 'true');
	await expect(article(COUR).getByText('Rang par défaut.')).toBeVisible();
	await capture('programme-tete');

	// rendue ordinaire : elle reste avec « Sine supererogatoriis », où les deux autres longues prières sont laissées
	await choix(COUR, 'Ordinaire').click();
	await expect(choix(COUR, 'Ordinaire')).toHaveAttribute('aria-pressed', 'true');
	await expect(article(COUR).getByText('Par défaut : optionnelle.')).toBeVisible();
	await expect(article(COUR).getByRole('button', { name: 'Revenir au défaut' })).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await article(COUR).scrollIntoViewIfNeeded();
	await capture('programme-ordinaire');

	await aujourdhui();
	await expect(ligne(page, COURONNE)).toBeVisible();
	await niveau('Sine supererogatoriis');
	await expect(ligne(page, COURONNE)).toBeVisible();
	await expect(ligne(page, BRIGITTE)).toHaveCount(0);
	const laissees = page.locator('.laissees');
	await expect(laissees).toContainText('2 dévotions laissées de côté aujourd’hui');
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await laissees.scrollIntoViewIfNeeded();
	await capture('aujourdhui-laissee');

	// l'accès direct mène au réglage ; il a tenu au rechargement
	await laissees.getByRole('link', { name: 'Choisir ce qui est optionnel' }).click();
	await expect(page).toHaveURL(/\/programme#rangs$/);
	await expect(choix(COUR, 'Ordinaire')).toHaveAttribute('aria-pressed', 'true', { timeout: 60_000 });
	await page.reload();
	await expect(choix(COUR, 'Ordinaire')).toHaveAttribute('aria-pressed', 'true', { timeout: 60_000 });

	// retour au défaut : la ligne quitte la liste, au même niveau
	await article(COUR).getByRole('button', { name: 'Revenir au défaut' }).click();
	await expect(choix(COUR, 'Optionnelle')).toHaveAttribute('aria-pressed', 'true');
	await expect(article(COUR).getByText('Rang par défaut.')).toBeVisible();
	await aujourdhui();
	// le choix du jour est gardé (le bilan est replié : le bouton n'est pas à l'écran)
	await expect(page.locator('.seuils button', { hasText: 'Sine supererogatoriis' })).toHaveAttribute('aria-pressed', 'true');
	await expect(ligne(page, COURONNE)).toHaveCount(0);
	await expect(laissees).toContainText('3 dévotions laissées de côté aujourd’hui');

	// une prière principale se rétrograde, et l'écran le dit
	await programme();
	await choix('Chapelet', 'Ordinaire').click();
	await expect(article('Chapelet').getByRole('status')).toHaveText(
		'Prière principale du programme : elle ne paraîtra plus avec « Præcipua tantum ».'
	);
	await article('Chapelet').scrollIntoViewIfNeeded();
	await capture('programme-retrogradee');
	await aujourdhui();
	await expect(ligne(page, CHAPELET)).toBeVisible();
	await niveau('Præcipua tantum');
	await expect(ligne(page, CHAPELET)).toHaveCount(0);
	await expect(ligne(page, 'prog:priere-du-matin')).toBeVisible();
	await page.reload();
	await expect(ligne(page, 'prog:priere-du-soir')).toBeVisible({ timeout: 60_000 });
	await expect(ligne(page, CHAPELET)).toHaveCount(0);
	await niveau('Omnia');
	await expect(ligne(page, CHAPELET)).toBeVisible();
	await programme();
	await article('Chapelet').getByRole('button', { name: 'Revenir au défaut' }).click();
	await expect(choix('Chapelet', 'Principale')).toHaveAttribute('aria-pressed', 'true');
	await expect(article('Chapelet').getByText('Rang par défaut.')).toBeVisible();
	await aujourdhui();
	await niveau('Præcipua tantum');
	await expect(ligne(page, CHAPELET)).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('« Choisir mes prières » et « Régler le programme » montrent le même état', async ({ page }) => {
	test.setTimeout(240_000);
	const rang = (titre: string) => page.getByRole('group', { name: `Rang de « ${titre} »` });
	const choix = (titre: string, nom: string) => rang(titre).getByRole('button', { name: nom, exact: true });
	const BR = 'Quinze oraisons de sainte Brigitte';
	const programme = async () => {
		await page.goto('/programme');
		await expect(rang('Chapelet')).toBeVisible({ timeout: 60_000 });
	};
	const COUR = 'Petite couronne de la sainte Vierge';
	const prieres = page.locator('#prieres');
	const profil = async () => {
		await page.goto('/profil');
		await expect(prieres.locator('.niveaux small').first()).toBeVisible({ timeout: 60_000 });
	};
	const brigitte = prieres.getByRole('checkbox', { name: /sainte Brigitte/ });
	const couronne = prieres.getByRole('checkbox', { name: /Petite couronne/ });
	const duree = prieres.locator('.total');

	await profil();
	const tout = await duree.innerText();
	await prieres.getByRole('radio', { name: /^L’essentiel/ }).check();
	await expect(duree).not.toHaveText(tout);

	// rendue principale dans « Régler le programme » : la case est cochée
	await programme();
	await choix(BR, 'Principale').click();
	await expect(choix(BR, 'Principale')).toHaveAttribute('aria-pressed', 'true');
	await profil();
	await expect(brigitte).toBeChecked();
	await expect(couronne).not.toBeChecked();
	await page.goto(LE_27);
	await expect(ligne(page, BRIGITTE)).toBeVisible({ timeout: 60_000 });
	await expect(ligne(page, COURONNE)).toHaveCount(0);

	// décochée au Profil : « Régler le programme » la montre éteinte, et le rang choisi à la main reste
	await profil();
	await brigitte.uncheck();
	await page.waitForTimeout(500);
	await programme();
	await expect(choix(BR, 'Principale')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('checkbox', { name: BR, exact: true })).not.toBeChecked();
	await page.goto(LE_27);
	await expect(ligne(page, CHAPELET)).toBeVisible({ timeout: 60_000 });
	await expect(ligne(page, BRIGITTE)).toHaveCount(0);

	// cochée au Profil, puis rendue optionnelle dans « Régler le programme » : la case se décoche
	await profil();
	await couronne.check();
	await page.waitForTimeout(500);
	await programme();
	await expect(choix(COUR, 'Principale')).toHaveAttribute('aria-pressed', 'true');
	await choix(COUR, 'Optionnelle').click();
	await expect(choix(COUR, 'Optionnelle')).toHaveAttribute('aria-pressed', 'true');
	await profil();
	await expect(couronne).not.toBeChecked();
	await expect(prieres.getByRole('radio', { name: /^L’essentiel/ })).toBeChecked();
});
