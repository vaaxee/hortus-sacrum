// Le dessin propre de la direction grecque (« la pylè ») : tapis de fleurs à la couleur du jour, linteau court en tête des pages,
// case en losange, Caudex pour les seules capitales, motifs en miroir. La direction latine n'en reçoit rien.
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

test('grecque : linteau court en tête, capitales en Caudex livrée par l’app, rien au dehors', async ({ page, baseURL }) => {
	await ouvrir(page, 'grecque');
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	for (const chemin of ['/devotions', '/fetes', '/examen', '/roue', '/lecture', '/prieres', '/imprimer', '/calendrier/annee', '/saint']) {
		await page.goto(chemin);
		const tete = page.locator('.tete-page, .portique').first();
		await expect(tete).toBeVisible();
		// le linteau est un motif posé au-dessus du titre : il n'encadre ni le titre ni l'image, et sa taille ne dépend pas d'eux
		const l = await tete.evaluate((e) => {
			const c = getComputedStyle(e, '::before');
			const t = e.getBoundingClientRect();
			const h1 = e.querySelector('h1')!.getBoundingClientRect();
			return {
				cadre: getComputedStyle(e).borderImageSource,
				motif: c.borderImageSource,
				largeur: c.width,
				hauteur: c.height,
				gauche: parseFloat(c.left) / t.width,
				glisse: c.translate,
				titreSous: h1.top - t.top,
				titreAxe: Math.abs((h1.left + h1.right) / 2 - (t.left + t.right) / 2)
			};
		});
		expect(l.cadre).toBe('none');
		expect(l.motif).toContain('svg');
		expect(l.largeur).toBe('208px');
		expect(l.hauteur).toBe('52px');
		expect(l.gauche).toBeCloseTo(0.5, 2);
		expect(l.glisse).toBe('-50%');
		expect(l.titreSous).toBeGreaterThanOrEqual(72);
		expect(l.titreAxe).toBeLessThanOrEqual(1);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
	}
	expect(demandes.some((u) => u.includes('/polices/caudex-400-normal.woff2'))).toBe(true);
	const polices = demandes.filter((u) => /\.woff2?(\?|$)/.test(u));
	expect(polices.every((u) => u.startsWith(baseURL!))).toBe(true);
});

test('grecque : Caudex ne donne que des capitales, et aucun titre en bas de casse ne la demande', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/?date=2026-12-06');
	await pret(page);
	// la plage de signes de la police s'arrête avant les minuscules : son « a » en alpha ne peut paraître nulle part
	const plages = await page.evaluate(() =>
		[...document.fonts]
			.filter((f) => f.family.replace(/["']/g, '') === 'Titre grec' && f.style === 'normal')
			.flatMap((f) => f.unicodeRange.split(',').map((r) => r.trim().replace(/^U\+/i, '').split('-')))
			.map(([d, f]) => [parseInt(d, 16), parseInt(f ?? d, 16)])
	);
	expect(plages.length).toBeGreaterThan(0);
	for (const c of ['a', 'e', 'z', 'é', 'ç', 'œ'])
		expect(
			plages.some(([d, f]) => c.codePointAt(0)! >= d && c.codePointAt(0)! <= f),
			c
		).toBe(false);
	for (const c of ['A', 'É', 'Œ', '2', '’']) expect(plages.some(([d, f]) => c.codePointAt(0)! >= d && c.codePointAt(0)! <= f)).toBe(true);
	// le titre en capitales la demande ; le titre de section, en bas de casse, est dans la police du texte
	const famille = (sel: string) =>
		page
			.locator(sel)
			.first()
			.evaluate((e) => {
				const c = getComputedStyle(e);
				return { famille: c.fontFamily.split(',')[0].replace(/["']/g, '').trim(), casse: c.textTransform, style: c.fontStyle };
			});
	expect(await famille('.pyle h1')).toEqual({ famille: 'Titre grec', casse: 'uppercase', style: 'normal' });
	expect(await famille('.tete h2')).toMatchObject({ famille: 'EB Garamond', style: 'normal' });
	await page.goto('/calendrier');
	expect(await famille('h1.mois')).toMatchObject({ famille: 'Titre grec', casse: 'uppercase' });
});

test('grecque : le tapis, les bandes et le bandeau des moments sont les mêmes vus dans un miroir', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/?date=2026-12-06');
	await pret(page);
	// le tapis : une fleur par maille, un nombre entier de fleurs de 30 px en largeur, sur l'axe de la colonne
	const tapis = await page.locator('.pyle .niche').evaluate((e) => {
		const r = e.getBoundingClientRect();
		const p = e.closest('.pyle')!.getBoundingClientRect();
		return { largeur: r.width, axe: Math.abs((r.left + r.right) / 2 - (p.left + p.right) / 2), bord: getComputedStyle(e).borderLeftWidth };
	});
	expect(tapis.bord).toBe('30px');
	expect(tapis.largeur % 30).toBeCloseTo(0, 1);
	expect(tapis.axe).toBeLessThanOrEqual(0.5);
	// le bandeau des moments : la barre de droite est le reflet de celle de gauche, de même longueur
	const filet = page.locator('.filet-moment').first();
	await filet.scrollIntoViewIfNeeded();
	const barres = await filet.evaluate((e) => {
		const [g, d] = [e.querySelector('span:first-child')!, e.querySelector('span:last-child')!];
		return {
			g: g.getBoundingClientRect().width,
			d: d.getBoundingClientRect().width,
			reflet: getComputedStyle(d).scale,
			droit: getComputedStyle(g).scale
		};
	});
	expect(barres.reflet).toBe('-1 1');
	expect(barres.droit).toBe('none');
	expect(Math.abs(barres.g - barres.d)).toBeLessThanOrEqual(0.5);
	// les bandes de fleurs : parties du milieu, elles finissent des deux côtés sur une fleur entière
	await page.goto('/devotions');
	const bande = page.locator('svg.bande.fleurs').nth(1);
	await expect(bande).toBeVisible();
	const b = await bande.evaluate((e) => {
		const c = getComputedStyle(e);
		const r = e.getBoundingClientRect();
		const p = e.parentElement!.getBoundingClientRect();
		const m = e.querySelector('pattern')!;
		return { contenu: parseFloat(c.width), axe: Math.abs((r.left + r.right) / 2 - (p.left + p.right) / 2), depart: m.getAttribute('x') };
	});
	expect(b.depart).toBe('50%');
	expect((b.contenu - 11) % 44).toBeCloseTo(0, 1);
	expect(b.axe).toBeLessThanOrEqual(0.5);
});

test('grecque : les motifs latins ont leur pendant, et aucun signe ne vient d’une police de l’appareil', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/calendrier');
	await expect(page.locator('h1.mois')).toBeVisible({ timeout: 60_000 });
	// laurier, lis, perles et chérubin de la page du mois : le dessin grec est seul visible
	await expect(page.locator('.da-latine:visible')).toHaveCount(0);
	await expect(page.locator('svg.bande.chaine')).toBeVisible();
	await expect(page.locator('svg.bande.grains')).toBeVisible();
	// ✓ ✦ ❧ : livrés avec les croix, plus de repli sur une police de l'appareil
	const signes = await page.evaluate(async () => (await document.fonts.load('16px Croix', '✓✦❧')).length);
	expect(signes).toBe(1);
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

test('latine : ni tapis, ni linteau, ni Caudex', async ({ page }) => {
	await ouvrir(page, 'latine');
	const demandes: string[] = [];
	page.on('request', (r) => demandes.push(r.url()));
	await page.goto('/?date=2026-12-06');
	await pret(page);
	await expect(page.locator('.pyle .niche')).toHaveCSS('border-image-source', 'none');
	await expect(page.locator('.da-grecque:visible')).toHaveCount(0);
	await page.goto('/devotions');
	await expect(page.locator('.tete-page')).toHaveCSS('border-image-source', 'none');
	expect(await page.locator('.tete-page').evaluate((e) => getComputedStyle(e, '::before').content)).toBe('none');
	expect(demandes.filter((u) => /caudex|tapis-|palmette-|bandeau-(clair|fonce)/.test(u))).toEqual([]);
});
