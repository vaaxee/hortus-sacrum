// « Mon jardin » (docs/conception/JARDIN_SPIRALE_2026-12-31.md) : choisir un jour, faire sa consécration, renouveler,
// annuler. Dates fictives. Rien ne s'ajoute à Aujourd'hui sans date, et aucun geste ne se fait de lui-même.
import { expect, test, type Page } from '@playwright/test';

const aller = async (page: Page, date: string, chemin = '/jardin') => {
	await page.clock.setFixedTime(new Date(`${date}T09:00:00+01:00`));
	await page.goto(chemin);
};
function surveiller(page: Page) {
	const fautes: string[] = [];
	page.on('pageerror', (e) => fautes.push(String(e)));
	page.on('console', (m) => m.type() === 'error' && fautes.push(m.text()));
	return async () => {
		expect(fautes).toEqual([]);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
	};
}
/** Recharger la page aussitôt après un geste coupe l'écriture en cours : on attend d'abord qu'elle soit en base. */
const enBase = (page: Page, table: string, texte: string | RegExp) =>
	expect
		.poll(
			() =>
				page.evaluate(
					(table) =>
						new Promise<string>((ok) => {
							const r = indexedDB.open('hebdomada');
							r.onsuccess = () => {
								const q = r.result.transaction(table).objectStore(table).getAll();
								q.onsuccess = () => {
									r.result.close();
									const lignes = q.result as { cle?: string }[];
									ok(JSON.stringify(table === 'meta' ? lignes.filter((l) => l.cle === 'jardin') : lignes));
								};
							};
						}),
					table
				),
			{ timeout: 30_000 }
		)
		.toMatch(texte);
const bouton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('de la préparation au renouvellement, toujours par un geste', async ({ page }) => {
	test.setTimeout(120_000);
	const sain = surveiller(page);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await aller(page, '2027-07-01', '/devotions');
	await page.getByRole('link', { name: 'Mon jardin' }).click();
	await expect(page.getByText('L’arbre est déjà là, tout petit.')).toBeVisible();
	await sain();

	// un jour choisi : les trente-trois jours se placent devant
	const choisir = page.getByLabel('Le jour où je souhaite la faire');
	await expect(bouton(page, 'Choisir ce jour')).toBeDisabled();
	await choisir.fill('2027-08-15');
	await bouton(page, 'Choisir ce jour').click();
	await expect(page.getByText('Consécration le 15 août 2027.')).toBeVisible();
	await aller(page, '2027-07-13');
	await expect(page.getByText('Jour 1 sur 33 de la préparation')).toBeVisible();
	await page.goto('/');
	const ligne = page.locator('[id="ligne-plan:preparation-a-la-consecration-de-montfort"]');
	await expect(ligne).toContainText('1/33', { timeout: 30_000 });
	await page.goto('/devotions/' + encodeURIComponent('plan:preparation-a-la-consecration-de-montfort'));
	await expect(page.getByText('Ces jours suivent la date de votre consécration.')).toBeVisible();
	await expect(bouton(page, 'Modifier')).toHaveCount(0);

	// la case les retire d'Aujourd'hui
	await page.goto('/jardin');
	await page.getByText('Régler', { exact: true }).click();
	const montrer = page.getByRole('checkbox', { name: /^Montrer les trente-trois jours/ });
	await montrer.uncheck();
	await enBase(page, 'meta', /"preparation":\{"v":"non"/);
	await page.goto('/');
	await expect(page.locator('[id="ligne-prog:priere-du-matin"]')).toBeVisible({ timeout: 30_000 });
	await expect(ligne).toHaveCount(0);
	await page.goto('/jardin');
	await page.getByText('Régler', { exact: true }).click();
	await expect(montrer).not.toBeChecked();
	await montrer.check();
	await enBase(page, 'meta', /"preparation":\{"v":""/);

	// le jour passé ne consacre pas de lui-même
	await aller(page, '2027-08-20');
	await expect(page.getByText('Votre jardin vous attend.')).toBeVisible();
	await expect(page.getByText(/manqu|retard/i)).toHaveCount(0);
	await bouton(page, 'J’ai fait ma consécration ce jour-là').click();
	await expect(page.getByText('Se purifier', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('1re année, des lis au bord du chemin')).toBeVisible();
	await sain();

	// la lecture du mois ouvre le texte ancien
	await aller(page, '2028-02-20');
	await page.getByRole('link', { name: 'La haine du péché' }).first().click();
	await expect(page.getByRole('heading', { level: 1, name: 'La haine du péché' })).toBeVisible();

	// deux ans plus tard : le jardin attend, un seul geste ouvre une seule année
	await aller(page, '2029-10-01');
	await expect(page.getByText('1re année, des lis au bord du chemin')).toBeVisible();
	await expect(page.getByText(/manqu|retard/i)).toHaveCount(0);
	await bouton(page, 'J’ai renouvelé ma consécration').click();
	await expect(page.getByText('2e année, des soucis au bord du chemin')).toBeVisible();
	await expect(bouton(page, 'J’ai renouvelé ma consécration')).toHaveCount(0);
	await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
	await page.reload();
	await expect(page.getByText('2e année, des soucis au bord du chemin')).toBeVisible();

	// et se reprend
	await page.getByText('Régler', { exact: true }).click();
	await bouton(page, 'Annuler le renouvellement de 2029').click();
	await expect(page.getByText('1re année, des lis au bord du chemin')).toBeVisible();
	await sain();
});

test('qui a commencé par les quatre prières seules voit quand même les jours dont il a choisi la date', async ({ page }) => {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		localStorage.setItem('seuil-depart', 'quatre');
	});
	await aller(page, '2027-07-20', '/');
	await expect(page.locator('[id="ligne-prog:priere-du-matin"]')).toBeVisible({ timeout: 30_000 });
	const lignes = page.locator('[id^="ligne-plan:"]');
	await expect(lignes).toHaveCount(0);
	await page.goto('/jardin');
	await page.getByLabel('Le jour où je souhaite la faire').fill('2027-08-15');
	await bouton(page, 'Choisir ce jour').click();
	await enBase(page, 'meta', /"prevue":\{"v":"2027-08-15"/);
	await page.goto('/');
	await expect(page.locator('[id="ligne-plan:preparation-a-la-consecration-de-montfort"]')).toContainText('8/33', { timeout: 30_000 });
	await expect(lignes).toHaveCount(1);
	await aller(page, '2027-08-15', '/');
	await expect(page.locator('[id="ligne-plan:consecration-a-jesus-par-marie-renouvellement"]')).toBeVisible({ timeout: 30_000 });
});

test('sans date, rien ne change : la préparation garde les jours du plan', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/?date=2027-03-03');
	await expect(page.locator('[id="ligne-plan:2026:preparation-a-la-consecration-de-montfort"]')).toContainText('1/33', { timeout: 30_000 });
});

test('une consécration déjà notée au Profil est proposée, non reprise d’office', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await aller(page, '2027-07-01', '/profil/moi/consecrations');
	await bouton(page, 'Ajouter').click();
	await page.getByLabel('Consécration', { exact: true }).fill('Consécration à Jésus par Marie');
	await page.locator('input[type=date]').fill('2026-12-08');
	await bouton(page, 'Ajouter').click();
	await enBase(page, 'fetes', 'Consécration à Jésus par Marie');
	await page.goto('/profil/moi');
	await page.getByRole('link', { name: 'Mon jardin' }).click();
	await expect(page.getByText('L’arbre est déjà là, tout petit.')).toBeVisible();
	await expect(page.locator('a.retour')).toHaveAttribute('href', '/profil/moi');
	await bouton(page, 'Prendre cette date').click();
	await expect(page.getByText(/Faite le 8 décembre 2026\. Prochain renouvellement à partir du 8 décembre 2027\./)).toBeVisible();
});

/** Tout ce que l'appareil garde, hors du carnet du jardin et de ce que l'app note d'elle-même. */
const toutLire = (page: Page) =>
	page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((ok, non) => {
			const r = indexedDB.open('hebdomada');
			r.onsuccess = () => ok(r.result);
			r.onerror = () => non(r.error);
		});
		const tables = ['pratiques', 'faits', 'coches', 'notes', 'fetes', 'programme', 'versions'];
		const tx = db.transaction(tables);
		const lu = await Promise.all(
			tables.map(
				(t) =>
					new Promise<string>((ok) => {
						const r = tx.objectStore(t).getAll();
						r.onsuccess = () => ok(JSON.stringify(r.result));
					})
			)
		);
		db.close();
		return Object.fromEntries(tables.map((t, i) => [t, lu[i]]));
	});

test('données d’avant le jardin : rien n’est perdu ni changé, une série commencée garde ses jours', async ({ page }) => {
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await aller(page, '2027-03-05', '/');
	const ligne = page.locator('[id="ligne-plan:2026:preparation-a-la-consecration-de-montfort"]');
	await expect(ligne).toContainText('3/33', { timeout: 30_000 });
	// un appareil d'avant : un jour de la préparation déjà coché, une neuvaine modifiée, une note, une fête
	await page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((ok) => {
			const r = indexedDB.open('hebdomada');
			r.onsuccess = () => ok(r.result);
		});
		const tx = db.transaction(['pratiques', 'faits', 'notes', 'fetes'], 'readwrite');
		tx.objectStore('faits').add({ pratiqueId: 'plan:2026:preparation-a-la-consecration-de-montfort', date: '2027-03-03' });
		const p = tx.objectStore('pratiques').get('plan:neuvaine-a-s-joseph');
		p.onsuccess = () => tx.objectStore('pratiques').put({ ...p.result, titre: 'Ma neuvaine', modifieLe: '2027-01-02T00:00:00.000Z' });
		const d = '2027-01-02T00:00:00.000Z';
		tx.objectStore('notes').put({ id: 'note:2027-03-04', corps: 'Une note d’avant.', creeLe: d, modifieLe: d });
		tx.objectStore('fetes').put({ id: 'essai', titre: 'Fête d’essai', mois: 6, jour: 2, creeLe: d, modifieLe: d });
		await new Promise((ok) => (tx.oncomplete = ok));
		db.close();
	});
	await page.reload();
	await expect(ligne).toBeVisible({ timeout: 30_000 });
	const avant = await toutLire(page);

	await page.goto('/jardin');
	await page.getByLabel('Le jour de ma consécration').fill('2025-08-15');
	await bouton(page, 'Noter ce jour').click();
	await bouton(page, 'J’ai renouvelé ma consécration').click();
	await expect(page.getByText('2e année, des soucis au bord du chemin')).toBeVisible();
	await page.goto('/');
	await expect(ligne).toContainText('3/33', { timeout: 30_000 });
	expect(await toutLire(page)).toEqual(avant);
});

test('« Mon année de prière » garde le nom des jours cochés à la date du jardin, même la date retirée', async ({ page }) => {
	test.setTimeout(90_000);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await aller(page, '2027-07-01');
	await page.getByLabel('Le jour où je souhaite la faire').fill('2027-08-15');
	await bouton(page, 'Choisir ce jour').click();
	await enBase(page, 'meta', /"prevue":\{"v":"2027-08-15"/);
	await aller(page, '2027-07-13', '/');
	const ligne = page.locator('[id="ligne-plan:preparation-a-la-consecration-de-montfort"]');
	await ligne.getByRole('checkbox').click({ timeout: 30_000 });
	await expect(ligne).toHaveClass(/fini/);
	await enBase(page, 'faits', 'preparation-a-la-consecration');
	const dite = page.locator('.dites li').filter({ hasText: /Préparation à la consécration/ });
	await page.goto('/historique');
	await expect(dite).toContainText('1 fois', { timeout: 30_000 });
	await page.goto('/jardin');
	await page.getByText('Régler', { exact: true }).click();
	await bouton(page, 'Ne plus choisir de jour').click();
	await enBase(page, 'meta', /"prevue":\{"v":""/);
	await page.goto('/historique');
	await expect(dite).toContainText('1 fois', { timeout: 30_000 });
});

test('lectures des deuxième et troisième tours : celle du mois ouvre son texte, et chaque tour garde sa liste', async ({ page }) => {
	test.setTimeout(90_000);
	const sain = surveiller(page);
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await aller(page, '2027-07-01');
	await expect(page.getByText('L’arbre est déjà là, tout petit.')).toBeVisible();
	for (const [renouvellements, titre, source] of [
		[3, 'L’Examen de conscience', 'Hamon, Méditations, t. I, p. 331'],
		[6, 'Sources de nos péchés', 'Chaignon, La Méditation, t. I, p. 154']
	] as const) {
		// une consécration du 15 août 2010, renouvelée tant de fois ; on regarde quelques jours après l'anniversaire
		await page.evaluate(async (n) => {
			const db = await new Promise<IDBDatabase>((ok) => {
				const r = indexedDB.open('hebdomada');
				r.onsuccess = () => ok(r.result);
			});
			const le = '2020-01-01T00:00:00.000Z';
			const ans = Array.from({ length: n }, (_, i) => [`renouvelee:${2027 - i}`, { v: 'oui', le }]);
			const tx = db.transaction('meta', 'readwrite');
			const valeur = { date: le, reponses: { date: { v: '2010-08-15', le }, ...Object.fromEntries(ans) } };
			tx.objectStore('meta').put({ cle: 'jardin', valeur });
			await new Promise((ok) => (tx.oncomplete = ok));
			db.close();
		}, renouvellements);
		await aller(page, '2027-08-20');
		await expect(page.getByText(source)).toBeVisible();
		await expect(page.getByText(/^Les lectures du/)).toHaveCount(renouvellements / 3 + 1);
		await sain();
		await page.locator('a.lecture-du-mois', { hasText: titre }).click();
		await expect(page.getByRole('heading', { level: 1 })).toContainText(titre.slice(2, 12));
		await page.goto('/jardin');
	}
});
