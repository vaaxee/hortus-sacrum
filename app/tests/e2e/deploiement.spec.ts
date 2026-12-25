// La page qui se déploie (lib/deploiement.ts) : de la ligne à la prière et retour. On vérifie que la transition a lieu, qu'elle
// ne retient rien, et qu'elle disparaît avec le mouvement réduit ou sans l'API.
import { expect, test, type Page } from '@playwright/test';

const LISTE = '/?date=2026-12-24';
const LIGNE = 'ligne-prog:priere-du-matin';

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
/** Compte les transitions, et note les noms animés de chacune. */
async function compter(page: Page) {
	await page.addInitScript(() => {
		sessionStorage.setItem('accueil-vu', '1');
		const w = window as unknown as { vues: { sens?: string; noms: string[]; fin: string }[] };
		w.vues = [];
		const d = Document.prototype as unknown as { startViewTransition?: (f: () => unknown) => ViewTransition };
		const vraie = d.startViewTransition;
		if (!vraie) return;
		d.startViewTransition = function (this: Document, f: () => unknown) {
			const v = { sens: document.documentElement.dataset.deploie, noms: [] as string[], fin: 'en cours' };
			w.vues.push(v);
			const vt = vraie.call(this, f);
			vt.ready.then(
				() => {
					v.noms = document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement ?? '');
				},
				() => (v.fin = 'passée')
			);
			vt.finished.then(() => v.fin === 'en cours' && (v.fin = 'jouée'));
			return vt;
		};
	});
}
const vues = (page: Page) => page.evaluate(() => (window as unknown as { vues: { sens?: string; noms: string[]; fin: string }[] }).vues);
const ligne = (page: Page) => page.locator(`[id="${LIGNE}"]`);

test('la prière s’ouvre depuis sa ligne, et s’y range une fois faite', async ({ page }) => {
	const erreurs = surveiller(page);
	await compter(page);
	await page.goto(LISTE);
	await ligne(page).locator('a.titre').click({ timeout: 60_000 });
	await expect(page.locator('section.priere').first()).toBeVisible();
	await expect.poll(() => vues(page)).toMatchObject([{ sens: 'aller', fin: 'jouée' }]);
	expect((await vues(page))[0].noms).toEqual(expect.arrayContaining(['::view-transition-new(root)', '::view-transition-group(oeuvre)']));
	// rien ne reste posé après le mouvement
	await expect(page.locator('html')).not.toHaveAttribute('data-deploie');
	expect(
		await page
			.locator('.niche')
			.first()
			.evaluate((e) => getComputedStyle(e).viewTransitionName)
	).toBe('none');

	await page.getByRole('checkbox', { name: 'Prière du matin et offrande : fait' }).click();
	await expect(ligne(page)).toBeInViewport({ ratio: 1 });
	await expect(ligne(page).getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
	await expect.poll(async () => (await vues(page))[1]).toMatchObject({ sens: 'retour', fin: 'jouée' });
	// le brin de la case finit de se dessiner
	await expect(ligne(page).locator('.trace').last()).toHaveCSS('stroke-dashoffset', '0px');
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('sans la cocher, le lien et le bouton retour ramènent à sa ligne', async ({ page }) => {
	const erreurs = surveiller(page);
	await compter(page);
	await page.goto(LISTE);
	const soir = page.locator('[id="ligne-prog:priere-du-soir"]');
	await soir.locator('a.titre').click({ timeout: 60_000 });
	await expect(page.locator('section.priere').first()).toBeVisible();
	await page.locator('a.retour').click();
	await expect(soir).toBeInViewport({ ratio: 1 });
	await soir.locator('a.titre').click();
	await expect(page.locator('section.priere').first()).toBeVisible();
	await page.goBack();
	await expect(soir).toBeInViewport({ ratio: 1 });
	expect((await vues(page)).map((v) => v.sens)).toEqual(['aller', 'retour', 'aller', 'retour']);

	// l'adresse garde la ligne d'une prière faite plus tôt : une autre, quittée ensuite, ramène à la sienne
	await ligne(page).locator('a.titre').click();
	await page.getByRole('checkbox', { name: 'Prière du matin et offrande : fait' }).click();
	await expect(ligne(page)).toBeInViewport({ ratio: 1 });
	await soir.locator('a.titre').click();
	await expect(page.locator('section.priere').first()).toBeVisible();
	await page.goBack();
	await expect(soir).toBeInViewport({ ratio: 1 });
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('mouvement réduit, ou navigateur sans transitions : le changement est immédiat', async ({ page }) => {
	const erreurs = surveiller(page);
	await compter(page);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(LISTE);
	await ligne(page).locator('a.titre').click({ timeout: 60_000 });
	await expect(page.locator('section.priere').first()).toBeVisible();
	expect(await vues(page)).toEqual([]);

	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.evaluate(() => {
		(Document.prototype as unknown as { startViewTransition?: unknown }).startViewTransition = undefined;
	});
	await page.locator('a.retour').click();
	await expect(ligne(page)).toBeInViewport({ ratio: 1 });
	await expect(page.locator('html')).not.toHaveAttribute('data-deploie');
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
