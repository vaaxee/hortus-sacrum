// Grande bibliothèque : un livre se télécharge à la demande, se lit, garde sa page, se relit sans réseau et se retire.
// Ne vérifie aucun texte religieux mot pour mot (src/lib/livres.test.ts).
import { expect, test } from '@playwright/test';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

test('télécharger, lire, reprendre, retirer', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const livres: string[] = [];
	page.on('request', (r) => {
		if (/\/data\/livres\/(?!index)/.test(r.url())) livres.push(r.url());
	});
	const sansDebord = async () =>
		expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), 'défilement horizontal').toBe(false);

	await page.goto('/lecture');
	await page.getByRole('link', { name: 'Tous les livres' }).click();
	await expect(page.getByRole('heading', { name: 'Bibliothèque' })).toBeVisible();
	const prendre = page.getByRole('button', { name: /^Télécharger : L’Imitation/ });
	await expect(prendre).toBeVisible();
	expect(livres, 'aucun livre pris sans demande').toEqual([]);
	await prendre.click();
	await page.getByRole('link', { name: /^Ouvrir : L’Imitation/ }).click();
	await expect(page.getByRole('heading', { name: 'Livre quatrième' })).toBeVisible();
	await sansDebord();
	await page.locator('.table a').nth(1).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre II');
	await expect(page.locator('article.lecture p').first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Réflexion' })).toBeVisible();
	await sansDebord();
	await page.getByRole('link', { name: /suivant/ }).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre III');

	// la page est gardée
	await page.goto('/lecture/bibliotheque');
	await expect(page.locator('.ou')).toHaveText('Livre premier, chapitre III');
	await page.getByRole('link', { name: /^Reprendre/ }).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre III');

	// un passage par jour : au choix, rien d'office
	await page.goto('/lecture/bibliotheque?date=2027-02-01');
	const choix = page.getByRole('combobox', { name: 'Livre' });
	await expect(choix).toHaveValue('');
	await expect(page.locator('.lecture')).toHaveCount(0);
	await choix.selectOption({ label: 'L’Imitation de Jésus-Christ' });
	await expect(page.locator('.source a')).toContainText('Livre premier, chapitre I');
	await sansDebord();
	// ouvrir le passage du jour, et lire au-delà, ne déplace pas la lecture suivie
	await page.locator('.source a').click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre I');
	await expect(page.locator('article.lecture p').first()).toBeVisible();
	await page.getByRole('link', { name: /suivant/ }).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre II');
	await page.goto('/lecture/bibliotheque?date=2027-02-01');
	await expect(page.locator('.ou')).toHaveText('Livre premier, chapitre III');
	if (info.project.name === 'telephone') await expect(choix).toHaveCSS('min-height', '44px');

	// retirer : le livre quitte l'appareil, la page marquée reste
	await page.goto('/lecture/bibliotheque/imitation');
	await page.getByRole('button', { name: 'Retirer de cet appareil' }).click();
	await expect(prendre).toBeVisible();
	await expect(page.locator('.lecture')).toHaveCount(0);
	await prendre.click();
	// annoncé, le focus sur le livre, et le passage déjà choisi revient
	await expect(page.getByRole('status')).toHaveText('L’Imitation de Jésus-Christ : le livre est prêt.');
	await expect(page.getByRole('link', { name: /^Reprendre/ })).toBeFocused();
	await expect(page.locator('.lecture p').first()).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('le Combat spirituel : en troisième, rien de téléchargé d’avance, la table et un chapitre', async ({ page }) => {
	const pris: string[] = [];
	page.on('request', (q) => q.url().includes('/data/livres/') && pris.push(q.url().split('/').pop()!));
	await page.goto('/lecture/bibliotheque');
	await expect(page.locator('.livres strong').nth(2)).toHaveText('Le Combat spirituel');
	await page.goto('/lecture/bibliotheque/combat-spirituel');
	await expect(page.getByRole('button', { name: 'Télécharger' })).toBeVisible();
	expect(pris).not.toContain('combat-spirituel.json');
	await page.getByRole('button', { name: 'Télécharger' }).click();
	await expect(page.getByRole('heading', { name: 'De la paix de l’âme' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), 'défilement horizontal').toBe(false);
	await page.goto('/lecture/bibliotheque/combat-spirituel?ch=I-66');
	await expect(page.locator('.etiquette')).toHaveText('Le Combat spirituel, chapitre LXVI');
	await expect(page.locator('.lecture p').first()).toBeVisible();
});

test('Introduction à la vie dévote : la table, une méditation, un chapitre entier par jour', async ({ page }) => {
	await page.goto('/lecture/bibliotheque/introduction-vie-devote');
	await page.getByRole('button', { name: 'Télécharger' }).click();
	await expect(page.getByRole('heading', { name: 'Cinquième partie' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), 'défilement horizontal').toBe(false);
	await page.goto('/lecture/bibliotheque/introduction-vie-devote?ch=I-9');
	await expect(page.locator('.etiquette')).toHaveText('Première partie, chapitre IX');
	await expect(page.getByRole('heading', { name: 'Considérations' })).toBeVisible();

	await page.goto('/lecture/bibliotheque?date=2027-02-01');
	await page.getByRole('combobox', { name: 'Livre' }).selectOption({ label: 'Introduction à la vie dévote' });
	await expect(page.locator('.source a')).toContainText('En tête du livre, oraison dédicatoire');
	// dixième jour suivant : la méditation entière, de la préparation à la conclusion
	await page.goto('/lecture/bibliotheque?date=2027-02-11');
	await expect(page.locator('.source a')).toContainText('Première partie, chapitre IX');
	for (const t of ['Préparation', 'Conclusion']) await expect(page.locator('.lecture').getByRole('heading', { name: t })).toBeVisible();
});

test('un livre téléchargé se lit sans réseau ; un autre attend le réseau', async ({ page, context }) => {
	test.setTimeout(120_000);
	await page.goto('/lecture/bibliotheque/imitation');
	await page.getByRole('button', { name: 'Télécharger' }).click();
	await expect(page.locator('.table a').first()).toBeVisible();
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
		if (!navigator.serviceWorker.controller)
			await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
	});
	await context.setOffline(true);
	await page.goto('/lecture/bibliotheque/imitation?ch=II-1');
	await expect(page.locator('article.lecture p').first()).toBeVisible();
	await page.goto('/lecture/bibliotheque/inconnu');
	await expect(page.getByText('Ce livre n’est pas dans la bibliothèque.')).toBeVisible();
	await context.setOffline(false);
});

test('rien de la bibliothèque dans Aujourd’hui', async ({ page }) => {
	await page.goto('/?date=2027-02-01');
	await expect(page.getByRole('link', { name: 'Prières' }).first()).toBeVisible();
	await expect(page.locator('main')).not.toContainText(/bibliothèque|Imitation de Jésus-Christ/i);
});

test('un livre retiré pendant qu’il se rafraîchit ne revient pas', async ({ page, baseURL }) => {
	test.setTimeout(120_000);
	// l'app derrière un petit serveur, pour retenir la réponse du livre le temps de le retirer
	let retenir = false;
	let lacher = () => {};
	let retenues = 0;
	const s = createServer(async (q, r) => {
		const rep = await fetch(baseURL + q.url!);
		const corps = Buffer.from(await rep.arrayBuffer());
		if (retenir && q.url!.endsWith('/imitation.json')) {
			retenues++;
			await new Promise<void>((ok) => (lacher = ok));
		}
		r.writeHead(rep.status, { 'content-type': rep.headers.get('content-type') ?? '', 'cache-control': 'no-store' }).end(corps);
	});
	await new Promise<void>((ok) => s.listen(0, ok));
	const url = `http://localhost:${(s.address() as AddressInfo).port}/lecture/bibliotheque/imitation`;
	const garde = () => page.evaluate(async () => !!(await (await caches.open('hortus-donnees')).match('/data/livres/imitation.json')));
	try {
		await page.goto(url);
		await page.getByRole('button', { name: 'Télécharger' }).click();
		await expect(page.locator('.table a').first()).toBeVisible();
		await page.evaluate(async () => {
			await navigator.serviceWorker.ready;
			if (!navigator.serviceWorker.controller)
				await new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
		});
		retenir = true;
		await page.goto(url);
		await expect.poll(() => retenues).toBe(1);
		expect(await garde()).toBe(true);
		await page.getByRole('button', { name: 'Retirer de cet appareil' }).click();
		await expect(page.getByRole('button', { name: /^Télécharger : L’Imitation/ })).toBeVisible();
		lacher();
		await page.waitForTimeout(1500);
		expect(await garde()).toBe(false);
	} finally {
		lacher();
		s.closeAllConnections();
		s.close();
	}
});

test('la page ouverte est gardée même si l’on part aussitôt', async ({ page }) => {
	await page.goto('/lecture/bibliotheque/imitation');
	await page.getByRole('button', { name: 'Télécharger' }).click();
	await page.locator('.table a').nth(1).click();
	await expect(page.locator('.etiquette')).toHaveText('Livre premier, chapitre II');
	for (const n of ['III', 'IV', 'V']) {
		// on quitte l'app dès que le chapitre suivant s'affiche, sans laisser à la base le temps d'écrire
		await page.evaluate(() => {
			const e = document.querySelector('.etiquette')!;
			new MutationObserver(() => location.assign('/lecture/bibliotheque')).observe(e, {
				characterData: true,
				childList: true,
				subtree: true
			});
			[...document.querySelectorAll('a')].find((a) => /suivant/.test(a.textContent!))!.click();
		});
		await expect(page.locator('.ou')).toHaveText(`Livre premier, chapitre ${n}`);
		await page.getByRole('link', { name: /^Reprendre/ }).click();
		await expect(page.locator('.etiquette')).toHaveText(`Livre premier, chapitre ${n}`);
	}
});
