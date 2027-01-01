// Rappels : proposition unique, avis quand ils n'arrivent plus, réparation, compte du soir. Serveur et service d'envoi
// simulés : aucune requête ne part vers Supabase, aucune notification n'est envoyée.
import { expect, test, type Page } from '@playwright/test';

type Demande = { action: string; corps?: string; rappels?: { titre: string; corps: string }[] };

async function simuler(page: Page, permission: NotificationPermission): Promise<Demande[]> {
	const demandes: Demande[] = [];
	await page.route('**/functions/v1/**', async (route) => {
		if (route.request().method() === 'OPTIONS')
			return route.fulfill({
				status: 200,
				headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' }
			});
		const d = route.request().postDataJSON() as Demande;
		demandes.push(d);
		await route.fulfill({
			headers: { 'access-control-allow-origin': '*' },
			json: { ok: true, rappels: d.rappels?.length ?? 0, abonne: true, modifies: 1 }
		});
	});
	await page.addInitScript((p) => {
		// « essai-accueil » : l'essai veut voir l'écran d'accueil (l'ordre de deux scripts d'initialisation n'est pas garanti)
		if (!sessionStorage.getItem('essai-accueil')) sessionStorage.setItem('accueil-vu', '1');
		const lire = () => (sessionStorage.getItem('essai-permission') ?? p) as NotificationPermission;
		Object.defineProperty(Notification, 'permission', { get: lire });
		Notification.requestPermission = async () => {
			if (lire() === 'default') sessionStorage.setItem('essai-permission', 'granted');
			return lire();
		};
		const abo = () => ({
			endpoint: 'https://push.invalid/1',
			toJSON: () => ({ endpoint: 'https://push.invalid/1', keys: { p256dh: 'p', auth: 'a' } }),
			unsubscribe: async () => (sessionStorage.removeItem('essai-abo'), true)
		});
		PushManager.prototype.getSubscription = async () => (sessionStorage.getItem('essai-abo') ? abo() : null) as unknown as PushSubscription;
		PushManager.prototype.subscribe = async () => (sessionStorage.setItem('essai-abo', '1'), abo()) as unknown as PushSubscription;
	}, permission);
	return demandes;
}
const activer = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<void>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const t = o.result.transaction('meta', 'readwrite');
					t.objectStore('meta').put({ cle: 'rappels', valeur: { actif: true, soir: '23:59' } });
					t.oncomplete = () => (o.result.close(), ok());
				};
			})
	);
/** La proposition est-elle notée dans `meta` ? Lecture seule, hors de Dexie. */
const notee = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<boolean>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const q = o.result.transaction('meta', 'readonly').objectStore('meta').get('rappels-propose');
					q.onerror = () => (o.result.close(), non(q.error));
					q.onsuccess = () => (o.result.close(), ok(q.result !== undefined));
				};
			})
	);
const proposition = 'Recevoir sur cet appareil un rappel aux heures de prière ?';
const liste = (page: Page) => expect(page.locator('#ligne-prog\\:angelus')).toBeVisible({ timeout: 30_000 });

test('app neuve : les rappels sont proposés une seule fois, et s’activent d’un geste', async ({ page }) => {
	const demandes = await simuler(page, 'default');
	await page.goto('/');
	await liste(page);
	await expect(page.getByText(proposition)).toBeVisible();
	await page.getByRole('button', { name: 'Activer' }).click();
	await expect(page.getByText('Les rappels sont actifs.')).toBeVisible();
	expect(demandes.map((d) => d.action)).toEqual(['abonner', 'planifier']);
	expect(demandes[1].rappels!.length).toBeGreaterThan(120);
	await page.goto('/profil/application/rappels');
	await expect(page.getByText(/^Rappels actifs, préparés jusqu’au .+\.$/)).toBeVisible();
	await page.goto('/');
	await liste(page);
	await expect(page.getByText(proposition)).toHaveCount(0);
});

test('proposition laissée sans réponse : elle ne revient pas', async ({ page }) => {
	// deux ouvertures à froid, chacune attendue jusqu'à 30 s : la limite par défaut du test (30 s) ne les couvrait pas
	test.setTimeout(120_000);
	await simuler(page, 'default');
	await page.goto('/');
	// première ouverture : la base se remplit avant que la proposition paraisse
	await expect(page.getByText(proposition)).toBeVisible({ timeout: 60_000 });
	// `AvisRappels.svelte` la note dans `meta` après une seconde à l'écran : on attend qu'elle le soit (lue dans une autre
	// transaction, donc validée) avant de recharger.
	await expect.poll(() => notee(page), { timeout: 30_000 }).toBe(true);
	await page.reload();
	await liste(page);
	await expect(page.getByText(proposition)).toHaveCount(0);
});

test('proposition couverte par la première ouverture, puis par l’écran d’accueil : elle n’est pas notée comme vue', async ({ page }) => {
	test.setTimeout(120_000);
	await simuler(page, 'default');
	await page.goto('/');
	await expect(page.getByText(proposition)).toBeVisible({ timeout: 60_000 });
	await expect.poll(() => notee(page), { timeout: 30_000 }).toBe(true);
	// même appareil, comme avant la première proposition, mais l'écran d'accueil est là
	await page.evaluate(() => {
		sessionStorage.setItem('essai-accueil', '1');
		sessionStorage.removeItem('accueil-vu');
	});
	await page.evaluate(
		() =>
			new Promise<void>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const t = o.result.transaction('meta', 'readwrite');
					t.objectStore('meta').delete('rappels-propose');
					t.oncomplete = () => (o.result.close(), ok());
				};
			})
	);
	await page.reload();
	// app neuve : c'est le parcours de première ouverture qui couvre la page ; remis à plus tard, l'écran d'accueil la couvre encore
	const ouverture = page.getByRole('dialog', { name: 'Première ouverture' });
	await expect(ouverture).toBeVisible({ timeout: 30_000 });
	await expect(page.getByText(proposition)).toBeAttached({ timeout: 30_000 });
	await page.waitForTimeout(2500);
	expect(await notee(page)).toBe(false);
	await ouverture.getByRole('button', { name: 'Plus tard' }).click();
	const entrer = page.getByRole('button', { name: /Entrer au jardin/ });
	await expect(entrer).toBeVisible({ timeout: 30_000 });
	await page.waitForTimeout(1500);
	expect(await notee(page)).toBe(false);
	await entrer.click();
	await expect.poll(() => notee(page), { timeout: 30_000 }).toBe(true);
});

test('permission retirée : un avis sur Aujourd’hui, jamais pendant une prière, et qu’on écarte', async ({ page }) => {
	const demandes = await simuler(page, 'denied');
	await page.goto('/');
	await liste(page);
	await expect(page.getByText(proposition)).toHaveCount(0);
	await activer(page);
	await page.reload();
	const avis = page.getByText(/les notifications sont refusées/);
	await expect(avis).toBeVisible({ timeout: 30_000 });
	expect(demandes).toEqual([]);
	await page.goto('/pratique/prog:angelus');
	await expect(page.locator('main')).toContainText('L’ange du Seigneur');
	await expect(avis).toHaveCount(0);
	await page.goto('/');
	await page.getByRole('button', { name: 'Plus tard' }).click();
	await expect(avis).toHaveCount(0);
	await page.reload();
	await liste(page);
	await page.waitForTimeout(3500);
	await expect(avis).toHaveCount(0);
	// l'état reste lisible dans Réglages
	await page.goto('/profil/application/rappels');
	await expect(avis).toBeVisible();
});

test('abonnement perdu : refait sans rien demander ; le soir ne reçoit que le nombre', async ({ page }) => {
	const demandes = await simuler(page, 'granted');
	await page.goto('/');
	await liste(page);
	await activer(page);
	await page.reload();
	await expect.poll(() => demandes.map((d) => d.action), { timeout: 30_000 }).toEqual(['abonner', 'planifier']);
	const soir = () => demandes.filter((d) => d.action === 'soir').map((d) => d.corps);
	const annonce = demandes[1].rappels!.map((x) => /^Il reste (\d+) dévotions\.$/.exec(x.corps)?.[1]).filter(Boolean);
	expect(annonce).toHaveLength(1);
	await page.locator('#ligne-prog\\:chapelet').getByRole('checkbox').or(page.locator('#ligne-prog\\:chapelet button')).first().click();
	await page.waitForTimeout(2500);
	expect(soir()).toEqual([]);
	await page.evaluate(() => {
		Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await expect.poll(soir).toEqual([`Il reste ${Number(annonce[0]) - 1} dévotions.`]);
});
