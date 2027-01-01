// Les arches et les niches aux tailles d'iPhone, du SE au Pro Max, dans l'app installée (écran entier) et dans le navigateur
// (écran raccourci par ses barres), texte agrandi compris : la niche garde son rapport, son filet est égal des quatre côtés,
// et rien n'est coupé à droite ni en bas. Le navigateur des essais est Chrome : il ne montre pas le défaut de Safari, qui
// compte marge et filet dans une hauteur en pourcentage. On en garde donc aussi la cause : aucune hauteur en % dans la niche.
// Mesures sous WebKit : docs/audits/ARCHES_IPHONE_2026-12-31.md.
import { expect, test, type Page } from '@playwright/test';

const TAILLES: [number, number, string?][] = [
	[320, 568],
	[320, 454],
	[375, 667],
	[375, 812],
	[390, 844],
	[393, 852],
	[393, 660],
	[402, 874],
	[430, 932],
	[440, 956],
	[320, 568, '150%'],
	[393, 852, '150%']
];
const PAGES = [
	'/?date=2026-12-26',
	'/?date=2027-07-28', // le plus long nom de fête de l'année
	'/pratique/prog%3Achapelet?date=2027-07-02',
	'/saint?date=2026-12-26',
	'/mois?date=2027-05-12',
	'/meditation?date=2027-05-12',
	'/calendrier?m=2027-05',
	'/lecture/office?date=2027-05-12&breviaire=romain',
	'/ecriture?ref=Mt%205&date=2027-05-12'
];

/** Les défauts de chaque cadre visible : sorti de sa place, filet inégal, rapport faussé, page élargie. */
const defauts = (page: Page, racine: string) =>
	page.evaluate((racine) => {
		const fautes: string[] = [];
		const cadres = [...document.querySelectorAll<HTMLElement>(`${racine} .illustration .niche, ${racine} .arche:has(> .tableau)`)];
		const vus = cadres.filter((c) => c.checkVisibility() && c.offsetWidth);
		if (!vus.length) fautes.push('aucun cadre');
		for (const cadre of vus) {
			const dedans = cadre.querySelector<HTMLElement>(':scope > .oeuvre, :scope > .tableau')!;
			const c = cadre.getBoundingClientRect();
			const d = dedans.getBoundingClientRect();
			const s = getComputedStyle(cadre);
			const cotes: ['Left', 'Right', 'Top', 'Bottom'] = ['Left', 'Right', 'Top', 'Bottom'];
			const [g, dr, h, b] = cotes.map((k) => parseFloat(s[`border${k}Width`]) + parseFloat(s[`padding${k}`]));
			const ecarts = [d.left - c.left - g, c.right - d.right - dr, d.top - c.top - h, c.bottom - d.bottom - b];
			if (ecarts.some((e) => Math.abs(e) > 0.6)) fautes.push(`filet inégal : ${ecarts.map((e) => e.toFixed(1))}`);
			const [a, z = 1] = s.aspectRatio.split('/').map(Number);
			const plein = s.boxSizing === 'border-box';
			const rapport = (plein ? c.width : c.width - g - dr) / (plein ? c.height : c.height - h - b);
			if (Math.abs(rapport / (a / z) - 1) > 0.01) fautes.push(`rapport ${rapport.toFixed(3)} au lieu de ${(a / z).toFixed(3)}`);
			const figure = cadre.closest<HTMLElement>('.illustration');
			if (figure && getComputedStyle(figure).display !== 'contents') {
				const f = figure.getBoundingClientRect();
				if (c.left < f.left - 0.6 || c.right > f.right + 0.6) fautes.push(`niche de ${c.width} dans ${f.width}`);
			}
			const arche = cadre.parentElement!.closest('.arche')?.getBoundingClientRect();
			if (arche && (c.right > arche.right + 0.6 || c.bottom > arche.bottom + 0.6)) fautes.push('coupée par l’arche');
			// la hauteur écrite, et non calculée : c'est elle que Safari mesure de travers
			if (cadre.matches('.niche') && String(dedans.computedStyleMap().get('height')) !== 'auto') fautes.push('hauteur en %');
			if (dedans.matches('.tableau') && s.display !== 'grid') fautes.push('tableau hors grille');
		}
		const e = document.scrollingElement!;
		if (e.scrollWidth > e.clientWidth) fautes.push(`page élargie de ${e.scrollWidth - e.clientWidth}`);
		return fautes;
	}, racine);

/** L'arche de la première ouverture (ArcheVivante) : entière dans l'écran, à son rapport, l'œuvre au ras de son embrasure. */
const defautsOuverture = (page: Page) =>
	page.evaluate(() => {
		const fautes: string[] = [];
		const arche = document.querySelector('.porte .arche')!.getBoundingClientRect();
		const vitre = document.querySelector('.porte .vitre')!.getBoundingClientRect();
		const image = document.querySelector('.porte .vitre img')!.getBoundingClientRect();
		const filet = [...document.querySelectorAll('.porte .arche > svg')].find((x) => x.checkVisibility())!.getBoundingClientRect();
		if (Math.abs(arche.width / arche.height / (100 / 118) - 1) > 0.01) fautes.push(`rapport ${arche.width / arche.height}`);
		if (Math.abs(filet.width - arche.width) > 0.6 || Math.abs(filet.height - arche.height) > 0.6) fautes.push('dessin décalé de l’arche');
		if (Math.abs(vitre.left - arche.left - (arche.right - vitre.right)) > 0.6) fautes.push('embrasure décentrée');
		for (const c of ['left', 'right', 'top', 'bottom'] as const) if (Math.abs(image[c] - vitre[c]) > 0.6) fautes.push(`œuvre : ${c}`);
		if (arche.left < 0 || arche.top < 0 || arche.right > innerWidth) fautes.push('arche coupée');
		const e = document.scrollingElement!;
		if (e.scrollWidth > e.clientWidth) fautes.push(`page élargie de ${e.scrollWidth - e.clientWidth}`);
		return fautes;
	});

async function parcourir(page: Page, racine: string, ou: string, mesurer = () => defauts(page, racine)) {
	for (const [width, height, texte] of TAILLES) {
		await page.setViewportSize({ width, height });
		await page.evaluate((t) => document.documentElement.style.setProperty('font-size', t, 'important'), texte ?? '');
		await expect.poll(mesurer, { message: `${ou}, ${width} × ${height} ${texte ?? ''}` }).toEqual([]);
	}
}

for (const da of ['latine', 'grecque', 'francaise'])
	for (const theme of ['jour', 'nuit']) {
		test.describe(`${da}, ${theme}`, () => {
			test.beforeEach(async ({ page }, info) => {
				test.skip(info.project.name !== 'telephone', 'les tailles sont celles du téléphone');
				test.setTimeout(120_000);
				await page.addInitScript(
					([da, theme]) => {
						localStorage.setItem('hs-da', da);
						localStorage.setItem('hs-theme-heure', 'non');
						localStorage.setItem('hs-theme', theme);
					},
					[da, theme]
				);
			});

			test('accueil : l’arche entière, œuvre du jour ou tableau, sans chérubins', async ({ page }) => {
				await page.clock.setFixedTime(new Date('2026-12-31T09:00:00+01:00'));
				await page.goto('/');
				await expect(page.locator('.porte .vitre img')).toBeVisible({ timeout: 60_000 });
				await parcourir(page, '.porte', 'première ouverture', () => defautsOuverture(page));
				await page.getByRole('button', { name: 'Plus tard' }).click();
				const accueil = page.getByRole('dialog', { name: 'Accueil' });
				await expect(accueil.locator('.illustration img')).toBeVisible({ timeout: 60_000 });
				await expect(accueil.locator('.cherub')).toHaveCount(0);
				await parcourir(page, '.accueil', 'accueil');
				await page.evaluate(() => {
					localStorage.setItem('accueil-image', 'tableau');
					sessionStorage.clear();
				});
				await page.reload();
				await expect(accueil.locator('.tableau')).toBeVisible({ timeout: 60_000 });
				await parcourir(page, '.accueil', 'accueil, tableau');
			});

			test('pages : chaque niche entière, à son rapport', async ({ page }) => {
				await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
				for (const chemin of PAGES) {
					await page.goto(chemin);
					// la première visible : en latin seul, l'Office garde masquée au téléphone l'image de la page de gauche
					await expect(page.locator('.illustration img').filter({ visible: true }).first()).toBeVisible({ timeout: 60_000 });
					await parcourir(page, 'main', chemin);
				}
			});
		});
	}
