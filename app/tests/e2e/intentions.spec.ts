// Une seule liste d'intentions, à la prière du matin et à la communion ; ce qui fut écrit ailleurs reste et se reprend
// d'un toucher. Téléphone et bureau, clair et sombre selon le projet.
import { expect, test, type Page } from '@playwright/test';

const MATIN = '/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2027-01-08';

/** Une note telle que l'ancienne prière du matin l'écrivait. */
const poserNote = (page: Page, id: string, corps: string) =>
	page.evaluate(
		([cle, texte]) =>
			new Promise<void>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const t = o.result.transaction('notes', 'readwrite');
					const quand = '2027-01-07T08:00:00.000Z';
					t.objectStore('notes').put({
						id: cle,
						origine: 'personnel',
						date: cle.slice(-10),
						corps: texte,
						creeLe: quand,
						modifieLe: quand
					});
					t.oncomplete = () => (o.result.close(), ok());
					t.onerror = () => non(t.error);
				};
			}),
		[id, corps]
	);

test('la même liste le matin et à la communion, et les anciennes notes se reprennent', async ({ page }, info) => {
	test.setTimeout(120_000);
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto(MATIN);
	const champ = page.getByRole('textbox', { name: 'Nouvelle intention' });
	await expect(champ).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText(/Écrites dans vos notes/)).toHaveCount(0);
	await poserNote(page, 'intentions:2027-01-07', 'Pour les malades\nPour une vocation');

	// tapée et pas encore ajoutée : elle attend après un rechargement
	await champ.fill('Pour les défunts');
	await page.reload();
	await expect(champ).toHaveValue('Pour les défunts', { timeout: 60_000 });
	await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Retirer : Pour les défunts' })).toBeVisible();
	await expect(champ).toHaveValue('');
	await expect(champ).toBeFocused();
	const dit = page.getByRole('group', { name: 'Mes intentions' }).getByRole('status');
	await expect(dit).toHaveText('Ajoutée à la liste : Pour les défunts');

	// l'ancienne note, d'un toucher
	await page.getByText('Écrites dans vos notes (1)').click();
	await page.getByRole('button', { name: 'Mettre dans la liste : Pour les malades' }).click();
	await expect(page.getByRole('button', { name: 'Retirer : Pour les malades' })).toBeVisible();
	const vocation = page.getByRole('button', { name: 'Mettre dans la liste : Pour une vocation' });
	await expect(vocation).toBeFocused();
	// écartée, puis remise ; la note, elle, ne change pas
	await page.getByRole('button', { name: 'Écarter : Pour une vocation' }).click();
	await expect(vocation).toHaveCount(0);
	await expect(dit).toHaveText('Écartée : Pour une vocation');
	await page.getByRole('button', { name: 'Annuler', exact: true }).click();
	await expect(page.getByText('Écrites dans vos notes (1)')).toBeVisible();
	if (!(await vocation.isVisible())) await page.getByText('Écrites dans vos notes (1)').click();
	await expect(vocation).toBeVisible();
	const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	expect(large).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) {
		await champ.scrollIntoViewIfNeeded();
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-intentions-matin.png` });
	}

	// un autre jour, à la communion : la même liste
	await page.goto('/?date=2027-01-09');
	const communion = page.getByRole('button', { name: 'Communion', exact: true });
	await expect(communion).toBeVisible({ timeout: 60_000 });
	await communion.click();
	await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
	const carte = page.getByRole('dialog', { name: 'Carte de communion' });
	await expect(carte.getByRole('group', { name: 'Motifs du jour' })).toContainText('Pour les malades');
	await carte.getByRole('button', { name: 'Mes intentions' }).click();
	await carte.getByRole('button', { name: 'Retirer : Pour les défunts' }).click();
	await expect(carte.getByRole('button', { name: 'Retirer : Pour les défunts' })).toHaveCount(0);
	if (process.env.CAPTURES) {
		await page.waitForTimeout(900);
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-intentions-carte.png` });
	}
	await page.goto(MATIN);
	await expect(page.getByRole('button', { name: 'Retirer : Pour les malades' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByRole('button', { name: 'Retirer : Pour les défunts' })).toHaveCount(0);
	// reprise d'une note puis retirée : elle ne revient pas sous la liste
	await page.getByRole('button', { name: 'Retirer : Pour les malades' }).click();
	await expect(page.getByRole('button', { name: 'Retirer : Pour les malades' })).toHaveCount(0);
	await page.getByText('Écrites dans vos notes (1)').click();
	await expect(vocation).toBeVisible();
	await expect(page.getByRole('button', { name: 'Mettre dans la liste : Pour les malades' })).toHaveCount(0);
	expect(erreurs).toEqual([]);
});
