// Rien ne se perd : deux appareils, le fichier de sauvegarde, la mémoire pleine, l'avis à qui n'a pas de compte. Le serveur est
// simulé dans la page (serveur-simule.ts) : aucune requête ne part vers Supabase.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { Serveur } from './serveur-simule.ts';

const NOTE = 'Note du jour';
const champ = (page: Page) => page.getByRole('textbox', { name: NOTE });
async function app(contexte: BrowserContext, chemin = '/') {
	const page = await contexte.newPage();
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('invite-reponses', '1');
	});
	await page.goto(chemin);
	if (chemin === '/') await prete(page);
	return page;
}
async function prete(page: Page) {
	const tard = page.getByRole('button', { name: 'Plus tard' });
	await expect(page.locator('main[data-prete]').or(tard).first()).toBeVisible({ timeout: 60_000 });
	if (await tard.isVisible()) await tard.click();
	await expect(page.locator('main[data-prete]')).toBeVisible({ timeout: 60_000 });
}
async function noter(page: Page, texte: string) {
	if (!(await champ(page).isVisible())) await page.locator('.note-jour summary').click();
	await champ(page).fill(texte);
}
async function connecter(page: Page) {
	const bloc = page.locator('#compte');
	await page.goto('/profil?compte=connexion#compte');
	await bloc.getByLabel('Adresse de courriel').fill('essai@exemple.invalid');
	await bloc.getByLabel('Mot de passe', { exact: true }).fill('jardin-clos-1');
	await bloc.getByRole('button', { name: 'Se connecter', exact: true }).click();
	await expect(bloc.getByText(/^Tout est gardé/)).toBeVisible({ timeout: 30_000 });
	await page.goto('/');
	await prete(page);
}
const revenir = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

test('la même note écrite sans réseau sur deux appareils garde les deux textes', async ({ browser }) => {
	test.setTimeout(180_000);
	const serveur = new Serveur();
	serveur.comptes.set('essai@exemple.invalid', { id: 'u', mdp: 'jardin-clos-1' });
	const [ca, cb] = [await browser.newContext(), await browser.newContext()];
	for (const c of [ca, cb]) await serveur.brancher(c);
	const [a, b] = [await app(ca), await app(cb)];
	for (const x of [a, b]) await connecter(x);
	for (const c of [ca, cb]) await c.setOffline(true);
	await noter(a, 'Écrit sur le téléphone');
	await champ(a).blur();
	await noter(b, 'Écrit sur l’ordinateur');
	await champ(b).blur();
	await ca.setOffline(false);
	await expect.poll(() => [...serveur.docs.keys()].some((k) => k.includes('notes:')), { timeout: 30_000 }).toBe(true);
	await cb.setOffline(false);
	await expect(champ(b)).toHaveValue('Écrit sur le téléphone\n\nÉcrit sur l’ordinateur', { timeout: 30_000 });
	await expect
		.poll(async () => (await revenir(a), champ(a).inputValue()), { timeout: 30_000 })
		.toBe('Écrit sur le téléphone\n\nÉcrit sur l’ordinateur');
	for (const c of [ca, cb]) await c.close();
});

test('une note encore dans son champ est gardée quand l’app passe derrière', async ({ context }) => {
	const page = await app(context);
	await noter(page, 'Commencée, jamais quittée');
	await page.evaluate(() => {
		Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await page.waitForTimeout(500);
	// la première page garde le champ actif : une autre lit ce qui est vraiment gardé
	const apres = await app(context);
	await expect(champ(apres)).toHaveValue('Commencée, jamais quittée', { timeout: 30_000 });
});

test('fichier de sauvegarde : téléphone neuf, remplacement repris, fichier abîmé', async ({ browser }) => {
	test.setTimeout(180_000);
	const premier = await browser.newContext({ acceptDownloads: true });
	const a = await app(premier);
	await noter(a, 'À retrouver');
	await champ(a).blur();
	await a.goto('/profil/application/apparence');
	await a.getByRole('button', { name: 'Grecque, outremer et cobalt' }).click();
	await expect(a.locator('html')).toHaveAttribute('data-da', 'grecque');
	await a.goto('/profil/application/compte');
	const [t] = await Promise.all([a.waitForEvent('download'), a.getByRole('button', { name: 'Enregistrer une copie' }).click()]);
	await expect(a.getByText('Copie enregistrée.')).toBeVisible();
	const fichier = await t.path();

	const second = await browser.newContext();
	const b = await app(second);
	await noter(b, 'Écrite ici');
	await champ(b).blur();
	await b.goto('/profil/application/compte');
	const choisir = (f: Parameters<ReturnType<Page['locator']>['setInputFiles']>[0]) => b.locator('input[type=file]').setInputFiles(f);
	await choisir({
		name: 'x.json',
		mimeType: 'application/json',
		buffer: Buffer.from(JSON.stringify({ format: 'hebdomada', date: '2026-12-31', tables: { notes: [{}] } }))
	});
	await b.getByRole('button', { name: 'Tout remplacer' }).click();
	await expect(b.getByText('Rien n’a été changé.')).toBeVisible();
	await choisir(fichier);
	await b.getByRole('button', { name: 'Tout remplacer' }).click();
	await expect(b.getByText('Import terminé')).toBeVisible({ timeout: 60_000 });
	await expect(b.locator('html')).toHaveAttribute('data-da', 'grecque');
	await b.getByRole('button', { name: 'Revenir à l’état d’avant' }).click();
	await expect(b.getByText('Tout est revenu comme avant l’import.')).toBeVisible({ timeout: 60_000 });
	await expect(b.locator('html')).toHaveAttribute('data-da', 'latine');
	await choisir(fichier);
	await b.getByRole('button', { name: 'Fusionner' }).click();
	await expect(b.getByText('Import terminé')).toBeVisible({ timeout: 60_000 });
	await b.goto('/');
	await expect(champ(b)).toHaveValue('Écrite ici\n\nÀ retrouver', { timeout: 60_000 });
	for (const c of [premier, second]) await c.close();
});

/**
 * La place manque : l'écriture est refusée et sa transaction annulée, comme le fait le navigateur (le réglage de quota de
 * Chromium, lui, dépend de la taille écrite et de ce qu'il a gardé en mémoire).
 */
const remplir = (page: Page, pleine: boolean) =>
	page.evaluate((oui) => {
		const p = IDBObjectStore.prototype as unknown as Record<string, unknown>;
		for (const f of ['put', 'add']) {
			p[`vrai-${f}`] ??= p[f];
			p[f] = oui
				? function (this: IDBObjectStore) {
						this.transaction.abort();
						throw new DOMException('place', 'QuotaExceededError');
					}
				: p[`vrai-${f}`];
		}
	}, pleine);

test('mémoire pleine : l’app le dit, garde ce qui l’était déjà, et la note reste à l’écran', async ({ context }) => {
	const page = await app(context);
	await noter(page, 'Avant');
	await champ(page).blur();
	await page.waitForTimeout(500);
	await remplir(page, true);
	await noter(page, 'Avant, puis bien plus long. '.repeat(20));
	await champ(page).blur();
	await expect(page.getByText('votre note n’est pas gardée')).toBeVisible({ timeout: 30_000 });
	await expect(champ(page)).toHaveValue(/bien plus long/);
	await remplir(page, false);
	await champ(page).focus();
	await champ(page).blur();
	await expect(page.getByText('votre note n’est pas gardée')).toHaveCount(0);
	await page.reload();
	await expect(champ(page)).toHaveValue(/bien plus long/, { timeout: 60_000 });
	// un geste ordinaire refusé faute de place
	await remplir(page, true);
	await page.locator('main [role=checkbox], main input[type=checkbox], main button[aria-pressed]').first().click();
	const avis = page.getByRole('alert').filter({ hasText: 'La mémoire de cet appareil est pleine' });
	await expect(avis).toBeVisible();
	// au téléphone : ni la barre du bas, ni son médaillon ne sont recouverts
	const medaillon = await page.locator('.onglets .medaillon').boundingBox();
	const cadre = (await avis.boundingBox())!;
	if (medaillon) expect(cadre.y + cadre.height).toBeLessThanOrEqual(medaillon.y);
	await avis.getByRole('button', { name: 'J’ai compris' }).click();
	await expect(avis).toHaveCount(0);
});

test('page rechargée à l’instant où l’on quitte la note : elle est gardée', async ({ context }) => {
	const page = await app(context);
	// appareil lent : la base n'a pas le temps d'écrire avant que la page s'en aille
	const lenteur = await context.newCDPSession(page);
	await noter(page, 'Tapée au dernier moment');
	await lenteur.send('Emulation.setCPUThrottlingRate', { rate: 12 });
	await champ(page).blur();
	await page.reload({ waitUntil: 'commit' });
	await lenteur.send('Emulation.setCPUThrottlingRate', { rate: 1 });
	await prete(page);
	await expect(champ(page)).toHaveValue('Tapée au dernier moment', { timeout: 30_000 });
});

test('sans compte : un seul avis, après une semaine, fermé pour de bon', async ({ context }) => {
	const page = await app(context);
	const avis = page.getByRole('note').filter({ hasText: 'ne sont que sur cet appareil' });
	const non = page.getByRole('button', { name: 'Non merci' });
	if (await page.getByText('Recevoir sur cet appareil un rappel').isVisible()) await non.click();
	await noter(page, 'Première note');
	await champ(page).blur();
	await page.reload();
	await prete(page);
	await page.waitForTimeout(1000);
	await expect(avis).toHaveCount(0);
	// une semaine a passé
	await page.evaluate(
		() =>
			new Promise<void>((fini) => {
				const r = indexedDB.open('hebdomada');
				r.onsuccess = () => {
					const t = r.result.transaction('notes', 'readwrite');
					const s = t.objectStore('notes');
					s.getAll().onsuccess = (e) => {
						for (const n of (e.target as IDBRequest).result) s.put({ ...n, creeLe: '2026-01-01T00:00:00.000Z' });
					};
					t.oncomplete = () => (r.result.close(), fini());
				};
			})
	);
	await page.reload();
	await expect(avis).toBeVisible({ timeout: 60_000 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	await avis.getByRole('button', { name: 'Non merci' }).click();
	await expect(avis).toHaveCount(0);
	await page.reload();
	await prete(page);
	await page.waitForTimeout(1000);
	await expect(avis).toHaveCount(0);
});
