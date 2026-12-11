// Examen particulier (docs/conception/EXAMEN_PARTICULIER_2026-12-11.md) : choisir un examen de Tronson, retenir des
// questions, écrire sa résolution, compter à midi et le soir ; l'examen vient dans les prières du matin, de l'Angélus
// et du soir ; tout reste après rechargement ; terminé, il quitte la journée.
import { expect, test, type Page } from '@playwright/test';

const pratique = (id: string) => '/pratique/' + encodeURIComponent(id);

async function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(m.text());
	});
	return erreurs;
}

test('examen particulier : choisir, compter, retrouver dans la journée, terminer', async ({ page }) => {
	const erreurs = await surveiller(page);
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir'));
	await expect(page.getByRole('heading', { name: 'Prière du soir', exact: true })).toBeVisible();
	// éteint tant qu'aucun examen n'est commencé
	await expect(page.locator('section.examen')).toHaveCount(0);

	await page.goto('/examen');
	await expect(page.getByRole('heading', { name: 'Choisir un examen' })).toBeVisible();
	await page.getByRole('searchbox').fill('ennemis');
	await page.getByRole('link', { name: /De l'amour des ennemis/ }).click();
	await expect(page.getByRole('heading', { name: "De l'amour des ennemis." })).toBeVisible();
	await page.getByRole('checkbox', { name: 'Question 2' }).click();
	await expect(page.getByRole('checkbox', { name: 'Question 2' })).toHaveAttribute('aria-checked', 'false');
	await page.getByRole('radio', { name: 'La mienne' }).check();
	await page.getByRole('textbox', { name: 'Ma résolution' }).fill('Prier chaque soir pour celui qui m’a blessé.');
	await page.getByRole('button', { name: 'Commencer cet examen' }).click();

	await expect(page).toHaveURL(/\/examen$/);
	await expect(page.getByRole('heading', { name: 'En cours' })).toBeVisible();
	const midi = page.getByRole('group', { name: 'Compte de midi' });
	await midi.getByRole('button', { name: 'Une chute de plus' }).click();
	await midi.getByRole('button', { name: 'Une chute de plus' }).click();
	await expect(midi.locator('output')).toHaveText('2');
	await page.reload();
	await expect(page.getByRole('group', { name: 'Compte de midi' }).locator('output')).toHaveText('2');

	// le matin : la résolution, la mienne
	await page.goto(pratique('prog:priere-du-matin'));
	await expect(page.getByText('Prier chaque soir pour celui qui m’a blessé.')).toBeVisible();
	// à l'Angélus : le compte de midi
	await page.goto(pratique('prog:angelus'));
	await expect(page.getByRole('group', { name: 'Compte de midi' }).locator('output')).toHaveText('2');
	// le soir : les questions retenues (sans la deuxième), le second compte, avant « Me voici, Seigneur »
	await page.goto(pratique('prog:priere-du-soir'));
	const examen = page.locator('section.examen[data-partie="questions"]');
	await expect(examen.getByText('Les avons-nous aimés')).toBeVisible();
	await expect(examen.getByText('En parlons-nous avantageusement')).toHaveCount(0);
	const soir = page.getByRole('group', { name: 'Compte du soir' });
	await soir.getByRole('button', { name: 'Une chute de plus' }).click();
	await expect(soir.locator('output')).toHaveText('1');
	await expect(page.getByText('Après-midi : moins de chutes que la matinée.')).toBeVisible();
	const ordre = await page.evaluate(() => {
		const html = document.querySelector('main')!.innerText;
		return [html.indexOf('Examiner sa conscience'), html.indexOf('Les avons-nous aimés'), html.indexOf('Me voici, Seigneur')];
	});
	expect(ordre[0]).toBeGreaterThan(-1);
	expect(ordre[0]).toBeLessThan(ordre[1]);
	expect(ordre[1]).toBeLessThan(ordre[2]);

	// terminer : l'examen passe aux archives et quitte la journée
	await page.goto('/examen');
	await page.getByRole('button', { name: 'Terminer', exact: true }).click();
	await page.getByRole('button', { name: 'Oui, terminer cet examen' }).click();
	await expect(page.getByRole('heading', { name: 'Choisir un examen' })).toBeVisible();
	await expect(page.getByText(/Archives \(1\)/)).toBeVisible();
	await page.goto(pratique('prog:priere-du-soir'));
	await expect(page.getByRole('heading', { name: 'Prière du soir', exact: true })).toBeVisible();
	await expect(page.locator('section.examen')).toHaveCount(0);
	expect(erreurs).toEqual([]);
});
