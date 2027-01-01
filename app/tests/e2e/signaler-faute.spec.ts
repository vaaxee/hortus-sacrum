// « Signaler une faute » : rien ne part sans « Envoyer la remarque », et rien d'autre que la prière, le passage et la remarque.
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
	await page.getByRole('button', { name: 'Envoyer la remarque' }).click();
	await expect(page.getByRole('alert')).toContainText('n’a pas marché');
	await expect(page.getByLabel('Le passage')).toHaveValue('un passage');
	marche = true;
	await page.getByRole('button', { name: 'Envoyer la remarque' }).click();
	await expect(page.getByText('La faute est signalée')).toBeVisible();
	expect(envois).toHaveLength(2);
	expect(envois[1].corps).toEqual({ texte_id: 'alcantara1867:pour-un-malade', passage: 'un passage', remarque: 'une lettre manque' });
	expect(envois[1].entetes.authorization).toBeUndefined();
	expect(envois[1].entetes.referer).toBeUndefined();
});

test('ni une prière personnelle, ni un texte que l’on a modifié, ne se signalent', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/prieres/alcantara1867%3Apour-un-malade');
	const bouton = page.getByRole('button', { name: 'Signaler une faute' });
	await expect(bouton).toBeVisible();
	const changer = (champs: Record<string, unknown>) =>
		page.evaluate(
			(champs) =>
				new Promise<void>((fini, rate) => {
					const d = indexedDB.open('hebdomada');
					d.onerror = () => rate(d.error);
					d.onsuccess = () => {
						const tx = d.result.transaction('textes', 'readwrite');
						const s = tx.objectStore('textes');
						const g = s.get('alcantara1867:pour-un-malade');
						g.onsuccess = () => {
							const { original: _, ...livre } = g.result;
							s.put({ ...livre, original: livre, ...champs });
						};
						tx.oncomplete = () => (d.result.close(), fini());
						tx.onerror = () => rate(tx.error);
					};
				}),
			champs
		);
	for (const champs of [{ corps: 'Mes mots à moi' }, { origine: 'personnel', original: undefined }]) {
		await changer(champs);
		await page.reload();
		await expect(page.getByRole('button', { name: 'Mettre à la corbeille' })).toBeVisible();
		await expect(bouton).toHaveCount(0);
	}
});
