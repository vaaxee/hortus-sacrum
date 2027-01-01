import { expect, test } from '@playwright/test';

const PRIERE = 'paroissien:de-profundis';
const iso = (n: number) => {
	const d = new Date();
	d.setDate(d.getDate() + n);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const lien = (debut: string) => `/neuvaine#j=${debut}&p=${encodeURIComponent(PRIERE)}`;

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

test('une neuvaine s’envoie par un lien sans rien de la personne, et un autre la suit', async ({ page, browser }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { envois: { title: string; url: string }[] };
		w.envois = [];
		Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: never) => void w.envois.push(d) });
	});
	await page.goto('/devotions/nouvelle');
	await page.getByRole('button', { name: 'Neuvaine', exact: true }).click({ timeout: 60_000 });
	await page.getByLabel('Titre', { exact: true }).fill('Pour Secrète');
	await page.getByLabel('Intention ou notes').fill('intention secrète');
	await expect(async () => {
		await page.getByLabel('Chercher une prière à lier').fill('De profundis');
		await page.getByRole('button', { name: /Prière pour les défunts \(De profundis\)/ }).click({ timeout: 3_000 });
	}).toPass({ timeout: 90_000 });
	await page.getByRole('button', { name: 'Enregistrer' }).click();
	await page.getByRole('button', { name: 'Prier à plusieurs' }).click({ timeout: 30_000 });
	const envois = () => page.evaluate(() => (window as unknown as { envois: { title: string; url: string }[] }).envois);
	await expect.poll(async () => (await envois()).length).toBe(1);
	const [envoi] = await envois();
	expect(JSON.stringify(envoi)).not.toMatch(/secr/i);
	expect(new URL(envoi.url).hash).toBe(`#j=${iso(0)}&p=${encodeURIComponent(PRIERE)}`);

	const ailleurs = await browser.newContext();
	const autre = await ailleurs.newPage();
	const demandes: string[] = [];
	autre.on('request', (r) => demandes.push(r.url() + (r.postData() ?? '')));
	await autre.goto(envoi.url);
	await autre.getByRole('button', { name: 'La suivre' }).click({ timeout: 90_000 });
	await expect(autre.getByRole('heading', { level: 1, name: /^Neuvaine : Prière pour les défunts/ })).toBeVisible({ timeout: 30_000 });
	await expect(autre.getByText('0 sur 9')).toBeVisible();
	expect(demandes.filter((d) => d.includes(`j=${iso(0)}`))).toEqual([]);
	// le même lien rouvert ne la crée pas deux fois
	await autre.goto(envoi.url);
	await expect(autre.getByRole('link', { name: 'Vous la suivez : l’ouvrir' })).toBeVisible({ timeout: 60_000 });
	await ailleurs.close();
});

test('rejointe en chemin, finie, ou lien abîmé', async ({ page }) => {
	await page.goto(lien(iso(-3)));
	await expect(page.getByText('C’est le 4e jour.')).toBeVisible({ timeout: 90_000 });
	await page.getByRole('button', { name: 'La rejoindre aujourd’hui' }).click();
	await expect(page.getByText('0 sur 6')).toBeVisible({ timeout: 30_000 });
	await expect(page.getByText('Série interrompue')).toHaveCount(0);

	// une prière inconnue dans le lien n'est ni montrée, ni gardée
	await page.goto(lien(iso(1)) + '&p=mots%20inconnus');
	await expect(page.locator('main ul.reglee li')).toHaveCount(1, { timeout: 60_000 });
	await page.getByRole('button', { name: 'La suivre' }).click();
	await expect(page.getByText('0 sur 9')).toBeVisible({ timeout: 30_000 });
	expect(decodeURIComponent(page.url())).not.toContain('inconnus');

	await page.goto('/devotions');
	await page.getByRole('link', { name: 'Rejoindre une neuvaine' }).click();
	const champ = page.getByLabel('Collez ici le lien reçu');
	await champ.fill('https://exemple.fr/neuvaine#j=2027');
	await expect(page.getByRole('alert')).toContainText('pas entier');
	await champ.fill('https://exemple.fr' + lien(iso(-20)));
	await expect(page.getByText('Cette neuvaine est finie.')).toBeVisible();
});
