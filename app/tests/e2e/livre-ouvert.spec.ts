// Le livre ouvert (décision du 25 déc.) : dès 1000 px de large, tablette couchée comprise, deux pages. À gauche ce qui
// ouvre la page (l'arche, l'œuvre, le titre), à droite ce qu'on prie ; une prière latine a le latin à gauche et le
// français à droite. Un seul défilement, l'ordre du document inchangé ; le téléphone, le mode église et l'impression
// gardent une colonne. Ne vérifie aucun texte religieux.
import { expect, test, type Page } from '@playwright/test';

const JOUR = '/?date=2026-12-24';
const MATIN = '/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-12-24';
const LIVRES = [
	JOUR,
	MATIN,
	'/pratique/' + encodeURIComponent('prog:chapelet') + '?date=2026-12-24',
	'/lecture/office?date=2026-12-24',
	'/meditation?date=2026-12-24',
	'/saint?date=2026-12-26',
	'/prieres/' + encodeURIComponent('paroissien:priere-du-matin')
];
const TE_DEUM = '/prieres/' + encodeURIComponent('paroissien:te-deum');
const FENETRES = [
	{ width: 1024, height: 768 },
	{ width: 1180, height: 820 },
	{ width: 1280, height: 720 },
	{ width: 1440, height: 900 }
];

test.beforeEach(async ({ page }, info) => {
	test.skip(info.project.name === 'telephone' && !info.title.includes('téléphone'), 'écran large');
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
});

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
async function ouvrir(page: Page, url: string) {
	await page.goto(url);
	await expect(page.locator('main.livre h1, main.livre .arche').first()).toBeVisible();
	await expect(page.locator('.page-droite').locator('.priere, .partie, .lecture, .heures, li').first()).toBeAttached();
}
const mesures = (page: Page) =>
	page.evaluate(() => {
		const boite = (s: string) => {
			const r = document.querySelector(s)!.getBoundingClientRect();
			return { gauche: r.left, droite: r.right, haut: r.top, bas: r.bottom };
		};
		return {
			g: boite('.livre > .page-gauche'),
			d: boite('.livre > .page-droite'),
			debord: document.documentElement.scrollWidth - innerWidth,
			h: innerHeight
		};
	});

test('deux pages côte à côte, sans débord, de la tablette au grand écran', async ({ page }) => {
	const erreurs = surveiller(page);
	for (const url of LIVRES) {
		await page.setViewportSize(FENETRES[0]);
		await ouvrir(page, url);
		for (const f of FENETRES) {
			await page.setViewportSize(f);
			const m = await mesures(page);
			expect(m.g.droite, `${url} ${f.width}`).toBeLessThan(m.d.gauche);
			expect(m.d.droite - m.d.gauche, `${url} ${f.width}`).toBeGreaterThan(400);
			expect(m.debord, `${url} ${f.width}`).toBeLessThanOrEqual(0);
		}
	}
	expect(erreurs).toEqual([]);
});

test('la page de gauche se lit jusqu’à son pied, puis reste en vue', async ({ page }) => {
	for (const f of [FENETRES[0], FENETRES[2]]) {
		await page.setViewportSize(f);
		for (const url of LIVRES) {
			await ouvrir(page, url);
			await page.evaluate(() => scrollTo(0, 0));
			expect((await mesures(page)).g.haut, url).toBeGreaterThanOrEqual(-1);
			// au plus bas, ou au milieu : son pied est au bas de l'écran, rien n'en est caché
			await page.evaluate(() => scrollTo(0, 1e6));
			// la page glisse encore un peu pendant son fondu d'entrée : on mesure une fois posée
			await expect
				.poll(async () => {
					const m = await mesures(page);
					return m.g.bas - m.h;
				}, url)
				.toBeLessThanOrEqual(1);
			const m = await mesures(page);
			expect(m.g.bas, url).toBeGreaterThan(m.h * 0.5);
		}
	}
});

test('une seule colonne en fenêtre étroite ou très basse', async ({ page }) => {
	await ouvrir(page, MATIN);
	for (const f of [
		{ width: 999, height: 800 },
		{ width: 1366, height: 540 }
	]) {
		await page.setViewportSize(f);
		const m = await mesures(page);
		expect(m.g.bas).toBeLessThanOrEqual(m.d.haut + 1);
		expect(m.debord).toBeLessThanOrEqual(0);
	}
});

test('au clavier : la page de gauche, puis celle de droite, et chaque arrêt est visible', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await ouvrir(page, MATIN);
	const cotes: string[] = [];
	for (let i = 0; i < 40 && cotes.filter((c) => c === 'D').length < 2; i++) {
		await page.keyboard.press('Tab');
		const a = await page.evaluate(() => {
			const e = document.activeElement!,
				r = e.getBoundingClientRect();
			return { cote: e.closest('.page-gauche') ? 'G' : e.closest('.page-droite') ? 'D' : '', vu: r.bottom > 0 && r.top < innerHeight };
		});
		if (!a.cote) continue;
		expect(a.vu).toBe(true);
		cotes.push(a.cote);
	}
	expect(cotes.join('')).toMatch(/^G+DD$/);
});

test('le mode église et l’impression gardent une colonne ; la ligne lue ne bouge pas', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await ouvrir(page, MATIN);
	const affichage = () => page.locator('main.livre').evaluate((e) => getComputedStyle(e).display);
	expect(await affichage()).toBe('grid');
	await page.emulateMedia({ media: 'print' });
	expect(await affichage()).toBe('block');
	await page.emulateMedia({ media: null });

	await page.evaluate(() => scrollTo(0, 3000));
	// le paragraphe lu au tiers de l'écran, dans la page de droite
	const lu = () =>
		page.evaluate(() => {
			const r = document.querySelector('.page-droite')!.getBoundingClientRect();
			// le tiers de l'écran peut tomber dans un blanc : on descend alors jusqu'au paragraphe suivant
			for (let y = innerHeight / 3; y < innerHeight / 2; y += 8) {
				const t = document.elementFromPoint(r.left + r.width / 2, y)?.closest('p, li, h2, h3')?.textContent;
				if (t) return t;
			}
			return '';
		});
	await expect.poll(lu).not.toBe('');
	const avant = await lu();
	const bouton = page.getByRole('button', { name: 'Mode église' });
	await bouton.evaluate((b: HTMLElement) => b.click());
	await expect.poll(affichage).toBe('block'); // la bascule se fait en fondu
	await expect
		.poll(() =>
			page.evaluate((t) => {
				const e = [...document.querySelectorAll('.page-droite :is(p, li, h2, h3)')].find((x) => x.textContent === t)!;
				const r = e.getBoundingClientRect();
				return r.top < innerHeight && r.bottom > 0;
			}, avant)
		)
		.toBe(true);
	await bouton.evaluate((b: HTMLElement) => b.click());
	await expect.poll(affichage).toBe('grid');
});

test('« Reprendre » ramène à la ligne quittée', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await ouvrir(page, MATIN);
	await page.waitForTimeout(500);
	await page.mouse.move(900, 400);
	await page.mouse.wheel(0, 2500);
	await page.waitForTimeout(1500); // la place est gardée une fois le défilement posé
	const place = await page.evaluate(() => scrollY);
	expect(place).toBeGreaterThan(1000);
	await page.goto(JOUR);
	await ouvrir(page, MATIN);
	await page.getByRole('button', { name: /Reprendre/ }).click();
	await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - place)).toBeLessThan(120);
});

test('l’œuvre se déploie de la liste à la page de gauche, et revient', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.addInitScript(() => {
		const w = window as unknown as { passages: string[] };
		w.passages = [];
		const d = document as Document & { startViewTransition?: (f: () => Promise<void>) => { ready: Promise<void> } };
		const o = d.startViewTransition?.bind(document);
		if (o)
			d.startViewTransition = (f) => {
				const v = o(f);
				v.ready.then(
					() => w.passages.push('joué'),
					(e: Error) => w.passages.push(e.message)
				);
				return v;
			};
	});
	await ouvrir(page, JOUR);
	await page.locator('main[data-prete]').waitFor();
	await page.locator('[id="ligne-prog:priere-du-matin"] a').first().click();
	await expect(page).toHaveURL(/pratique/);
	const passages = () => page.evaluate(() => (window as unknown as { passages: string[] }).passages);
	await expect.poll(passages).toEqual(['joué']);
	await expect(page.locator('main.livre > .page-gauche h1')).toBeVisible();
	await page.goBack();
	await expect.poll(passages).toEqual(['joué', 'joué']);
});

test('une prière latine : le latin à gauche, le français à droite, verset contre verset', async ({ page }) => {
	for (const f of FENETRES) {
		await page.setViewportSize(f);
		await page.goto(TE_DEUM);
		// le latin porte l'indulgence : il vient d'abord ; le français est sous le bouton, et le choix se garde
		const francais = page.getByRole('button', { name: 'Français', exact: true });
		await expect(francais).toBeVisible();
		if ((await francais.getAttribute('aria-expanded')) === 'false') {
			await expect(page.locator('.strophe .fr')).toHaveCount(0);
			await francais.click();
		}
		await expect(page.locator('main.regard .strophe .la').first()).toBeVisible();
		const ecarts = await page.locator('.strophe').evaluateAll((s) =>
			s.map((e) => {
				const la = e.querySelector('.la')!.getBoundingClientRect(),
					fr = e.querySelector('.fr')!.getBoundingClientRect();
				return { aGauche: la.right < fr.left, niveau: Math.abs(la.top - fr.top) };
			})
		);
		expect(ecarts.length).toBeGreaterThan(20);
		expect(ecarts.every((e) => e.aGauche && e.niveau < 2)).toBe(true);
	}
});

test('téléphone et ordinateur : sans appariement sûr, le latin entier puis le français', async ({ page }) => {
	await page.goto('/prieres/' + encodeURIComponent('lefebvre1870:priere-sainte-gertrude-ave-candidum'));
	await expect(page.locator('.latin-entier')).toHaveCount(0);
	await page.getByRole('button', { name: 'Latin', exact: true }).click();
	await expect(page.locator('.latin-entier p')).toHaveCount(2);
	await expect(page.locator('.strophe')).toHaveCount(0);
	const [la, fr] = await page.locator('article.texte > .lecture').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().top));
	expect(la).toBeLessThan(fr);
});

test('au téléphone, une seule colonne', async ({ page }, info) => {
	test.skip(info.project.name !== 'telephone', 'téléphone');
	for (const url of LIVRES) {
		await ouvrir(page, url);
		const m = await mesures(page);
		expect(m.g.bas, url).toBeLessThanOrEqual(m.d.haut + 1);
		expect(m.debord, url).toBeLessThanOrEqual(0);
	}
});

test('le Bréviaire romain avec les psaumes en français : le latin à gauche, le français à droite', async ({ page }) => {
	await page.setViewportSize({ width: 1180, height: 820 });
	await page.goto('/lecture/office?date=2026-12-24&breviaire=romain');
	await page.getByRole('button', { name: 'Français', exact: true }).click();
	await expect(page.locator('main.regard .strophe .fr').first()).toBeVisible();
	const cote = await page
		.locator('main.regard .strophe')
		.first()
		.evaluate((e) => e.querySelector('.la')!.getBoundingClientRect().right < e.querySelector('.fr')!.getBoundingClientRect().left);
	expect(cote).toBe(true);
	await page.getByRole('button', { name: 'Français', exact: true }).click();
	await expect(page.locator('main.livre > .page-droite .heures')).toBeVisible();
});
