// Examen particulier (docs/conception/EXAMEN_PARTICULIER_2026-12-11.md) : choisir un examen de Tronson, garder trois
// questions, écrire sa résolution, compter à midi et le soir, recharger, retrouver tout ; puis hors ligne.
import { expect, test, type Page } from '@playwright/test';

// le jour civil du navigateur (playwright.config.ts › timezoneId), et non celui de la machine qui lance les tests
const aujourdhui = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });

test('choisir un examen, trois questions, ma résolution, compter midi et soir, recharger', async ({ page, context }) => {
	test.setTimeout(120_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));

	await page.goto('/devotions');
	await page.getByRole('link', { name: 'L’examen particulier' }).click();
	await expect(page.getByRole('heading', { name: 'Examen particulier', level: 1 })).toBeVisible();
	await expect(page.getByText('Aucun examen en cours.')).toBeVisible();
	// la méthode de saint Ignace, repliée
	await expect(page.getByText('Examen particulier et quotidien (saint Ignace de Loyola)')).toBeVisible();

	await page.getByRole('link', { name: /Comment nous devons supporter ses défauts/ }).click();
	await expect(page.getByRole('heading', { name: 'I. Point', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Aucune' }).click();
	await expect(page.getByRole('button', { name: 'Commencer cet examen' })).toBeDisabled();
	for (const n of [1, 2, 3]) await page.getByRole('checkbox', { name: `Question ${n}`, exact: true }).click();
	await page.getByRole('radio', { name: 'Ma résolution' }).click();
	await expect(page.getByRole('button', { name: 'Commencer cet examen' })).toBeDisabled();
	await page.getByLabel('Ma résolution, en une ou deux phrases').fill('Ne rien dire des défauts d’autrui.');
	// le même examen pendant trois semaines (deux par défaut)
	await expect(page.getByRole('radio', { name: '2 semaines' })).toHaveAttribute('aria-checked', 'true');
	await page.getByRole('radio', { name: '3 semaines' }).click();
	await page.getByRole('button', { name: 'Commencer cet examen' }).click();

	await expect(page.getByRole('heading', { name: 'En cours' })).toBeVisible();
	await expect(page.getByText(/Semaine 1 sur 3/)).toBeVisible();
	await expect(page.getByText('Ne rien dire des défauts d’autrui.')).toBeVisible();

	// midi : dans l'Angélus ; soir : dans la prière du soir, avec les trois questions seulement
	const date = aujourdhui();
	await page.goto('/pratique/' + encodeURIComponent('prog:angelus') + '?date=' + date);
	await expect(page.getByRole('heading', { name: 'Examen particulier : premier examen' })).toBeVisible();
	const plusMidi = page.getByRole('button', { name: 'Midi : une de plus' });
	await plusMidi.click();
	await plusMidi.click();
	await plusMidi.click();
	await expect(page.getByRole('group', { name: 'Midi' }).locator('output')).toHaveText('3');

	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=' + date);
	const examen = page.locator('section.examen');
	await expect(examen.getByRole('heading', { name: 'Examen particulier : second examen' })).toBeVisible();
	await expect(examen.locator('.questions li')).toHaveCount(3);
	await examen.getByRole('button', { name: 'Soir : une de plus' }).click();
	await expect(examen.getByText('Du midi au soir : moins de chutes.')).toBeVisible();

	// le matin : la résolution personnelle
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=' + date);
	await expect(page.getByRole('heading', { name: 'Examen particulier : la résolution' })).toBeVisible();
	await expect(page.locator('section.examen').getByText('Ne rien dire des défauts d’autrui.')).toBeVisible();

	// recharger : tout est là
	await page.goto('/examen');
	await page.reload();
	const ligne = page.locator('table.jours tr.aujourdhui');
	await expect(ligne.locator('td').nth(0)).toHaveText('3');
	await expect(ligne.locator('td').nth(1)).toHaveText('1');
	await expect(ligne.locator('td').nth(2)).toHaveText('4');

	// hors ligne : le compte se fait encore
	await page.evaluate(() => navigator.serviceWorker?.ready);
	await context.setOffline(true);
	await page.getByRole('group', { name: 'Soir' }).getByRole('button', { name: 'Soir : une de plus' }).click();
	await expect(ligne.locator('td').nth(1)).toHaveText('2');
	await context.setOffline(false);

	// passer à un autre examen : l'ancien va aux archives
	await page.goto('/examen?examen=' + encodeURIComponent('tronson:humilite-en-general') + '#choix');
	await expect(page.getByText('passera dans les archives')).toBeVisible();
	await page.getByRole('button', { name: 'Commencer cet examen' }).click();
	await expect(page.getByText('Archives (1)')).toBeVisible();
	expect(erreurs).toEqual([]);
});

test('sans examen choisi, rien dans les prières du jour', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=' + aujourdhui());
	await expect(page.getByRole('heading', { name: 'Prière du soir', exact: true })).toBeVisible();
	await expect(page.locator('section.examen')).toHaveCount(0);
});

/** Tempérament enregistré en base (note synchronisée `profil:temperament`). */
const temperamentEnBase = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<string | undefined>((res) => {
				const r = indexedDB.open('hebdomada');
				r.onsuccess = () => {
					const q = r.result.transaction('notes').objectStore('notes').get('profil:temperament');
					q.onsuccess = () => res(q.result?.corps);
				};
			})
	);

test('le tempérament du Profil propose d’abord ses examens', async ({ page }) => {
	await page.goto('/examen');
	await expect(page.getByRole('link', { name: 'le Profil' })).toBeVisible();
	await page.goto('/profil#temperament');
	await page.getByLabel('Dominante').selectOption({ label: 'Mélancolique' });
	await page.getByLabel('Composante').selectOption({ label: 'Bilieux' });
	await expect.poll(() => temperamentEnBase(page)).toBe('{"dominante":"M","composante":"C"}');
	await page.goto('/examen');
	await expect(page.getByRole('heading', { name: 'Proposés pour un tempérament mélancolique-bilieux' })).toBeVisible();
	const proposes = page.locator('ul.proposes li');
	await expect(proposes.first()).toContainText('pente : jugements hâtifs');
	await expect(page.locator('ul.proposes').getByText("De l'amour des ennemis.")).toBeVisible();
	// flegmatique : la paresse et la tiédeur d'abord, le choix restant libre
	await page.goto('/profil/moi/temperament');
	await page.getByLabel('Dominante').selectOption({ label: 'Flegmatique' });
	await page.getByLabel('Composante').selectOption({ label: 'Aucune' });
	await expect.poll(() => temperamentEnBase(page)).toBe('{"dominante":"P"}');
	await page.goto('/examen');
	await expect(proposes.first()).toContainText("De l'oisiveté.");
	await expect(proposes.first()).toContainText('pente : paresse');
	await expect(page.locator('ul.proposes').getByText('De la charité envers Dieu.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Comment nous devons supporter ses défauts.' })).toBeVisible();
});
