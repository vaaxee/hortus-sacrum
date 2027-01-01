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
		// la page du saint montre sa tête avant que le calendrier soit lu : le titre vient ensuite
		await expect(tete.locator('h1')).toBeVisible();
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
	await expect(page.locator('svg.bande.chaine').first()).toBeVisible();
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

// ---- les trois défauts du 28 déc. 2026 : titre coupé dans un mot, italique d'une autre main, décor au ras du bord ----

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

/** Distance du décor du linteau (ses palmettes, `::after`, posées sur l'axe) aux deux bords de l'écran. */
const margesDuDecor = (page: Page) =>
	page
		.locator('.tete-page, .portique')
		.first()
		.evaluate((e) => {
			const r = e.getBoundingClientRect();
			const a = getComputedStyle(e, '::after');
			const gauche = r.left + parseFloat(a.left) + (parseFloat(a.width) * parseFloat(a.translate)) / 100;
			return { gauche, droite: innerWidth - gauche - parseFloat(a.width) };
		});

for (const theme of ['jour', 'nuit'])
	for (const largeur of [320, 390])
		test(`grecque, ${theme}, ${largeur} px : le linteau est sur l’axe, à 8 px au moins des bords, et le titre ne se coupe pas dans un mot`, async ({
			page
		}) => {
			test.setTimeout(240_000);
			await page.setViewportSize({ width: largeur, height: 760 });
			await ouvrir(page, 'grecque', theme);
			// trois semaines aux titres longs, et les pages à linteau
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
				expect(Math.abs(m.gauche - m.droite), `${chemin} : axe du linteau`).toBeLessThanOrEqual(1);
				expect(await coupeDansUnMot(page, '.tete-page h1, .portique h1'), `${chemin} : titre coupé`).toBe(false);
				expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
			}
			// la semaine : les deux flèches restent dans l'en-tête, atteignables, et le titre a toute la largeur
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
		if (chemin === '/roue') {
			await expect(page.locator('.element').first()).toBeVisible({ timeout: 60_000 });
			expect(
				await page
					.locator('.element')
					.first()
					.evaluate((e) => getComputedStyle(e).fontFamily)
			).toMatch(/^["']?EB Garamond/);
		}
		await page.evaluate(() => document.fonts.ready);
	}
	expect(demandes.some((u) => u.includes('/polices/ebgaramond-400-italic.woff2'))).toBe(true);
	expect(demandes.filter((u) => /cormorantgaramond-\d+-italic/.test(u))).toEqual([]);
});

// ---- 29 déc. 2026 : axes, hauteurs et débordements relevés page par page ----

/** Écart entre l'axe du texte d'un élément (sa ligne, non sa boîte) et l'axe d'un autre. */
const ecartDAxe = (page: Page, texte: string, repere: string) =>
	page.evaluate(
		([t, r]) => {
			const e = document.querySelector(t)!;
			const n = [...e.childNodes].find((x) => x.nodeType === 3 && x.textContent!.trim())!;
			const plage = document.createRange();
			plage.selectNodeContents(n);
			const a = plage.getBoundingClientRect();
			const b = document.querySelector(r)!.getBoundingClientRect();
			return Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2);
		},
		[texte, repere]
	);

test('grecque : au premier chapitre, où une flèche manque, la référence reste sur l’axe du titre', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/ecriture?ref=Mt%201');
	await expect(page.getByRole('link', { name: 'Chapitre suivant' })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByRole('link', { name: 'Chapitre précédent' })).toHaveCount(0);
	expect(await ecartDAxe(page, '.tete-page .date', '.tete-page h1')).toBeLessThanOrEqual(1.5);
});

test('grecque : le linteau est à la même hauteur dans toutes les pages d’un même type', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	// la page entre en glissant de quelques pixels ; « moins d'animations » ôte ce mouvement dès la première image
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await ouvrir(page, 'grecque');
	const haut = async (chemin: string) => {
		await page.goto(chemin);
		const tete = page.locator('.tete-page, .portique').first();
		await expect(tete).toBeVisible({ timeout: 60_000 });
		expect(await page.locator('main.entree').evaluateAll((l) => l.map((e) => getComputedStyle(e).animationName).join()), chemin).toMatch(
			/^(none)?$/
		);
		return tete.evaluate((e) => e.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(e, '::before').top));
	};
	// sans lien de retour ; puis avec
	for (const groupe of [
		['/devotions', '/lecture', '/prieres', '/ecriture', '/roue'],
		['/lecture/spirituel', '/lecture/office', '/saint', '/meditation']
	]) {
		const y: number[] = [];
		for (const c of groupe) y.push(await haut(c));
		expect(Math.max(...y) - Math.min(...y), `${groupe} : ${y}`).toBeLessThanOrEqual(1);
	}
});

test('grecque : la devise de la roue tient en dedans du filet de son médaillon', async ({ page }) => {
	await ouvrir(page, 'grecque');
	await page.goto('/roue');
	const devise = page.locator('.rosace text.centre');
	await expect(devise).toBeVisible({ timeout: 60_000 });
	await page.evaluate(() => document.fonts.ready);
	const d = await devise.evaluate((e) => {
		const t = e as unknown as SVGTextElement;
		let loin = 0;
		for (let i = 0; i < t.getNumberOfChars(); i++)
			for (const p of [t.getStartPositionOfChar(i), t.getEndPositionOfChar(i)]) loin = Math.max(loin, Math.hypot(p.x, p.y));
		return { loin, signes: t.getNumberOfChars(), texte: t.textContent!.length };
	});
	expect(d.signes).toBe(d.texte);
	expect(d.loin).toBeLessThan(37);
});

test('grecque, bureau : la couleur du jour va d’un bord à l’autre, comme le bandeau de fleurs, sans défilement', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await ouvrir(page, 'grecque');
	await page.goto('/?date=2026-12-06');
	await pret(page);
	const b = await page.locator('.bandeau').evaluate((e) => {
		const c = getComputedStyle(e);
		return { image: c.borderImageSource, deborde: c.borderImageOutset };
	});
	expect(b.image).toContain('linear-gradient');
	expect(b.deborde).toContain('1440px');
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
