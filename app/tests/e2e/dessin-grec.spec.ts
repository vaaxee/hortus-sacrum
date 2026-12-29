// Le dessin propre de la direction grecque (« la pylè ») : tapis de fleurs à la couleur du jour, portique en tête des pages,
// case en losange, Caudex. La direction latine n'en reçoit rien.
import { expect, test, type Page } from '@playwright/test';

const JOURS = {
	blanc: '2026-12-25',
	violet: '2026-12-06',
	rouge: '2027-06-29',
	vert: '2027-07-11',
	rose: '2026-12-13',
	noir: '2026-11-02'
};
async function ouvrir(page: Page, da: 'latine' | 'grecque', theme = 'jour') {
	await page.addInitScript(
		([d, t]) => {
			sessionStorage.setItem('accueil-vu', '1');
			localStorage.setItem('hs-da', d);
			localStorage.setItem('hs-theme', t);
		},
		[da, theme]
	);
}
const pret = (page: Page) => expect(page.locator('li[id^="ligne-"]').first()).toBeVisible({ timeout: 60_000 });

/** Contraste d'un texte sur le fond de la page (WCAG). */
const contraste = (page: Page, sel: string) =>
	page
		.locator(sel)
		.first()
		.evaluate((el) => {
			const lum = (c: string) => {
				const x = document.createElement('canvas').getContext('2d')!;
				x.fillStyle = c;
				x.fillRect(0, 0, 1, 1);
				const [r, v, b] = [...x.getImageData(0, 0, 1, 1).data].map((n) => {
					const s = n / 255;
					return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * r + 0.7152 * v + 0.0722 * b;
			};
			const fond = getComputedStyle(document.documentElement).getPropertyValue('--hs-fond').trim();
			const [a, b] = [lum(getComputedStyle(el).color), lum(fond)];
			return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
		});

for (const theme of ['jour', 'nuit'])
	test(`grecque, ${theme} : le tapis porte la couleur de chaque jour, et le titre se lit`, async ({ page }) => {
		test.setTimeout(120_000);
		await ouvrir(page, 'grecque', theme);
		const fonds = new Set<string>();
		for (const [couleur, date] of Object.entries(JOURS)) {
			await page.goto(`/?date=${date}`);
			await pret(page);
			const arche = page.locator('.pyle');
			await expect(arche).toHaveAttribute('data-couleur', couleur);
			const niche = arche.locator('.niche');
			await expect(niche).toBeVisible();
			const s = await niche.evaluate((e) => {
				const c = getComputedStyle(e);
				return { fond: c.backgroundColor, motif: c.borderImageSource, rond: c.borderTopLeftRadius };
			});
			expect(s.motif).toContain('svg');
			expect(s.rond).toBe('0px');
			fonds.add(s.fond);
			// la couleur est aussi écrite, et redite par un losange
			await expect(arche.locator('.rang')).toContainText(couleur, { ignoreCase: true });
			expect(await arche.locator('.rang').evaluate((e) => getComputedStyle(e, '::before').backgroundColor)).toBe(s.fond);
			expect(await contraste(page, '.pyle h1')).toBeGreaterThanOrEqual(4.5);
			expect(await contraste(page, '.pyle .rang')).toBeGreaterThanOrEqual(4.5);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		}
		expect(fonds.size).toBe(6);
	});

test('grecque : portique en tête, titres en Caudex livrée par l’app, rien au dehors', async ({ page, baseURL }) => {
	await ouvrir(page, 'grecque');
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	for (const chemin of ['/devotions', '/fetes', '/examen', '/roue', '/lecture', '/prieres', '/imprimer', '/calendrier/annee']) {
		await page.goto(chemin);
		const tete = page.locator('.tete-page, .portique').first();
		await expect(tete).toBeVisible();
		expect(await tete.evaluate((e) => getComputedStyle(e).borderImageSource)).toContain('svg');
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	}
	expect(demandes.some((u) => u.includes('/polices/caudex-400-normal.woff2'))).toBe(true);
	const polices = demandes.filter((u) => /\.woff2?(\?|$)/.test(u));
	expect(polices.every((u) => u.startsWith(baseURL!))).toBe(true);
});

test('grecque : la case est un losange où s’ouvre une fleur, et le doigt l’atteint', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/?date=2026-12-06');
	await pret(page);
	const c = page.locator('button.case').first();
	await expect(c).toHaveCSS('rotate', '45deg');
	await expect(c.locator('.trace')).toHaveCount(0);
	// un toucher à 20 px du centre, hors du losange, coche encore
	await c.evaluate((e) => e.scrollIntoView({ block: 'center' }));
	const b = (await c.boundingBox())!;
	await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + 20);
	await expect(c).toHaveAttribute('aria-checked', 'true');
	await expect(c.locator('.da-grecque .trace')).toHaveCount(4);
	await expect(c.locator('.da-latine')).toBeHidden();
});

test('latine : ni tapis, ni portique, ni Caudex', async ({ page }) => {
	await ouvrir(page, 'latine');
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	await page.goto('/?date=2026-12-06');
	await pret(page);
	await expect(page.locator('.pyle .niche')).toHaveCSS('border-image-source', 'none');
	await expect(page.locator('.da-grecque:visible')).toHaveCount(0);
	await page.goto('/devotions');
	await expect(page.locator('.tete-page')).toHaveCSS('border-image-source', 'none');
	expect(demandes.filter((u) => /caudex|tapis-|palmette-|bandeau-(clair|fonce)/.test(u))).toEqual([]);
});

// ---- les trois défauts du 28 déc. 2026 : titre coupé dans un mot, italique d'une autre main, portique au ras du bord ----

/** Vrai si une ligne du titre finit au milieu d'un mot (lettre contre lettre de part et d'autre du retour). */
const coupeDansUnMot = (page: Page, sel: string) =>
	page
		.locator(sel)
		.first()
		.evaluate((el) => {
			const n = [...el.childNodes].find((x) => x.nodeType === 3 && x.textContent!.trim()) as Text | undefined;
			if (!n) return false;
			const t = n.textContent!;
			const r = document.createRange();
			const haut = (i: number) => {
				r.setStart(n, i);
				r.setEnd(n, i + 1);
				return Math.round(r.getBoundingClientRect().top);
			};
			for (let i = 1; i < t.length; i++) if (/\p{L}/u.test(t[i - 1]) && /\p{L}/u.test(t[i]) && haut(i) !== haut(i - 1)) return true;
			return false;
		});

/** Distance du décor du portique (ses palmettes, hors du cadre) aux deux bords de l'écran. */
const margesDuDecor = (page: Page) =>
	page
		.locator('.tete-page, .portique')
		.first()
		.evaluate((e) => {
			const r = e.getBoundingClientRect();
			const c = getComputedStyle(e);
			const a = getComputedStyle(e, '::before');
			return {
				gauche: r.left + parseFloat(c.borderLeftWidth) + parseFloat(a.left),
				droite: innerWidth - (r.right - parseFloat(c.borderRightWidth) - parseFloat(a.right))
			};
		});

for (const theme of ['jour', 'nuit'])
	for (const largeur of [320, 390])
		test(`grecque, ${theme}, ${largeur} px : le portique tient à 8 px des bords et son titre ne se coupe pas dans un mot`, async ({
			page
		}) => {
			test.setTimeout(240_000);
			await page.setViewportSize({ width: largeur, height: 760 });
			await ouvrir(page, 'grecque', theme);
			// trois semaines aux titres longs, et les pages à portique
			const chemins = [
				'/calendrier/semaine?d=2026-12-28',
				'/calendrier/semaine?d=2026-11-30',
				'/calendrier/semaine?d=2027-09-27',
				'/devotions',
				'/fetes',
				'/examen',
				'/roue',
				'/lecture',
				'/prieres',
				'/calendrier/annee'
			];
			for (const chemin of chemins) {
				await page.goto(chemin);
				const tete = page.locator('.tete-page, .portique').first();
				await expect(tete).toBeVisible({ timeout: 60_000 });
				await page.evaluate(() => document.fonts.ready);
				const m = await margesDuDecor(page);
				expect(m.gauche, `${chemin} : décor à gauche`).toBeGreaterThanOrEqual(8);
				expect(m.droite, `${chemin} : décor à droite`).toBeGreaterThanOrEqual(8);
				expect(await coupeDansUnMot(page, '.tete-page h1, .portique h1'), `${chemin} : titre coupé`).toBe(false);
				expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
			}
			// la semaine : les deux flèches restent dans le portique, atteignables, et le titre a toute la largeur
			await page.goto('/calendrier/semaine?d=2026-12-28');
			await expect(page.locator('.tete-page h1')).toBeVisible({ timeout: 60_000 });
			const tete = (await page.locator('.tete-page').boundingBox())!;
			// le temps liturgique tient entre les deux flèches, sur leur ligne
			const temps = (await page.locator('.tete-page .petit').boundingBox())!;
			const avant = (await page.getByRole('link', { name: 'Semaine précédente' }).boundingBox())!;
			const apres = (await page.getByRole('link', { name: 'Semaine suivante' }).boundingBox())!;
			expect(temps.x).toBeGreaterThanOrEqual(Math.floor(avant.x + avant.width));
			expect(Math.floor(temps.x + temps.width)).toBeLessThanOrEqual(Math.ceil(apres.x));
			expect(Math.abs(temps.y + temps.height / 2 - (avant.y + avant.height / 2))).toBeLessThan(temps.height);
			for (const nom of ['Semaine précédente', 'Semaine suivante']) {
				const f = (await page.getByRole('link', { name: nom }).boundingBox())!;
				expect(Math.round(f.width)).toBeGreaterThanOrEqual(44);
				expect(Math.round(f.height)).toBeGreaterThanOrEqual(44);
				expect(f.x).toBeGreaterThanOrEqual(tete.x);
				expect(Math.round(f.x + f.width)).toBeLessThanOrEqual(Math.round(tete.x + tete.width));
			}
		});

test('grecque : l’italique des titres est celle du texte (EB Garamond), plus celle de Cormorant', async ({ page }) => {
	await ouvrir(page, 'grecque');
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	for (const chemin of ['/roue', '/lecture/office', '/calendrier?m=2026-12', '/calendrier/annee']) {
		await page.goto(chemin);
		await expect(page.locator('h1').first()).toBeVisible({ timeout: 60_000 });
		// la roue du jour porte un titre penché (« La charité ») : on l'attend avant de quitter la page
		if (chemin === '/roue') await expect(page.locator('.element').first()).toBeVisible({ timeout: 60_000 });
		await page.evaluate(() => document.fonts.ready);
	}
	const faces = await page.evaluate(() =>
		[...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Titre grec').map((f) => `${f.style} ${f.status}`)
	);
	expect(faces).toContain('italic loaded');
	expect(demandes.some((u) => u.includes('/polices/ebgaramond-400-italic.woff2'))).toBe(true);
	expect(demandes.filter((u) => /cormorantgaramond-\d+-italic/.test(u))).toEqual([]);
});
