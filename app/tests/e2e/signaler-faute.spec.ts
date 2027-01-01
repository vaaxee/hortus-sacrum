// « Signaler une faute » : rien ne part sans « Envoyer », et rien d'autre que la prière, le passage et la remarque.
import { expect, test } from '@playwright/test';

test('le passage et la remarque partent, sans rien de la personne ; un échec garde le texte', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	const envois: { corps: unknown; entetes: Record<string, string> }[] = [];
	let marche = false;
	await page.route('**/rest/v1/fautes_signalees', async (r) => {
		if (r.request().method() === 'POST') envois.push({ corps: r.request().postDataJSON(), entetes: r.request().headers() });
		await r.fulfill({ status: marche ? 201 : 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
	});
	await page.goto('/prieres/alcantara1867%3Apour-un-malade');
	await page.getByRole('button', { name: 'Signaler une faute' }).click();
	await page.getByLabel('Le passage').fill('un passage');
	await page.getByLabel(/Votre remarque/).fill('une lettre manque');
	expect(envois).toEqual([]);
	await page.getByRole('button', { name: 'Envoyer' }).click();
	await expect(page.getByRole('alert')).toContainText('n’a pas marché');
	await expect(page.getByLabel('Le passage')).toHaveValue('un passage');
	marche = true;
	await page.getByRole('button', { name: 'Envoyer' }).click();
	await expect(page.getByText('La faute est signalée')).toBeVisible();
	expect(envois).toHaveLength(2);
	expect(envois[1].corps).toEqual({ texte_id: 'alcantara1867:pour-un-malade', passage: 'un passage', remarque: 'une lettre manque' });
	expect(envois[1].entetes.authorization).toBeUndefined();
	expect(envois[1].entetes.referer).toBeUndefined();
});
