// Le carnet d'examen reste sur l'appareil : rien ne part, l'ancienne copie du compte se retire à la demande, après un avis.
import { expect, test } from '@playwright/test';
import { Serveur } from './serveur-simule.ts';

test('la copie d’avant se lit ici, puis se retire du compte après l’avis ; le carnet reste', async ({ page, context }) => {
	test.setTimeout(150_000);
	const serveur = new Serveur();
	serveur.comptes.set('essai@exemple.invalid', { id: 'u1', mdp: 'jardin-clos-1' });
	const jour = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
	const quand = '2027-01-01T08:00:00.000Z';
	const poser = (uid: string, collection: string, id: string, contenu: Record<string, unknown>) =>
		serveur.docs.set(`${uid}/${collection}:${id}`, { collection, id, contenu, modifie_le: quand, efface: false, maj_serveur: quand });
	const combat = {
		id: 'x',
		examenId: 'tronson:charite-defauts',
		questions: [1],
		resolution: { perso: 'Me taire.' },
		debut: jour,
		comptes: { [jour]: { midi: 3, soir: null } },
		creeLe: quand,
		modifieLe: quand
	};
	poser('u1', 'examens', 'x', combat);
	poser('u2', 'examens', 'x', combat);
	await serveur.brancher(context);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));

	await page.goto('/examen');
	const ou = page.locator('#ou-est-mon-carnet');
	await expect(ou).toContainText('Sur cet appareil seulement', { timeout: 60_000 });
	await expect(ou).toContainText('le carnet est perdu');
	await expect(ou.getByRole('button')).toHaveCount(0);

	await page.goto('/profil/application/compte');
	const bloc = page.locator('#compte');
	await bloc.getByRole('button', { name: 'Se connecter' }).click({ timeout: 60_000 });
	await bloc.getByLabel('Adresse de courriel').fill('essai@exemple.invalid');
	await bloc.getByLabel('Mot de passe', { exact: true }).fill('jardin-clos-1');
	await bloc.getByRole('button', { name: 'Se connecter', exact: true }).click();
	await expect(bloc.getByText(/^Tout est gardé/)).toBeVisible({ timeout: 30_000 });

	await page.goto('/examen');
	await expect(page.getByText('Me taire.')).toBeVisible({ timeout: 60_000 });
	await ou.getByRole('button', { name: 'Retirer cette copie' }).click({ timeout: 30_000 });
	await expect(ou).toContainText('le compte ne rendra plus le carnet');
	expect(serveur.docs.has('u1/examens:x')).toBe(true);
	await ou.getByRole('button', { name: 'Garder la copie' }).click();
	expect(serveur.docs.has('u1/examens:x')).toBe(true);
	await ou.getByRole('button', { name: 'Retirer cette copie' }).click();
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
	await ou.getByRole('button', { name: 'Retirer de mon compte' }).click();
	await expect(ou.getByRole('status')).toContainText('retirée de votre compte', { timeout: 30_000 });
	expect(serveur.docs.has('u1/examens:x')).toBe(false);
	expect(serveur.docs.has('u2/examens:x')).toBe(true);

	// ce qui se note ensuite reste ici
	await page.getByRole('group', { name: 'Soir' }).getByRole('button').last().click();
	await page.reload();
	await expect(page.getByText('Me taire.')).toBeVisible({ timeout: 60_000 });
	await page.waitForTimeout(3000);
	expect([...serveur.docs.keys()].filter((k) => k.startsWith('u1/examens'))).toEqual([]);
});
