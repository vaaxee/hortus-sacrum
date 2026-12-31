// Prière du matin et du soir en parties titrées et repliables (demande du 22 nov.) : on peut s'arrêter et reprendre ;
// une intention et un devoir de charité par jour de la semaine (décision du 24 déc.).
import { expect, test } from '@playwright/test';

test('la prière du matin se lit par parties, une intention et un devoir par jour', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-23');
	const partie = (nom: string) => page.locator('details.partie').filter({ has: page.getByRole('heading', { name: nom, exact: true }) });
	await expect(partie('Prière du matin')).toHaveAttribute('open', '');
	await expect(partie('Offrande et intention du jour')).toHaveAttribute('open', '');
	// le Confiteor se dit le soir seulement
	await expect(page.getByText(/Confiteor Deo|La Confession des péchés/)).toHaveCount(0);
	// l'offrande pour gagner les indulgences se dit chaque jour
	await expect(page.getByRole('heading', { name: 'Acte d’offrande pour gagner les indulgences' })).toBeVisible();
	// lundi : les pauvres, les persécutés, les affligés
	const devoir = partie('Devoir de charité du jour');
	await expect(devoir).toHaveAttribute('open', '');
	await expect(devoir.getByRole('heading', { name: /^Devoir envers/ })).toHaveCount(1);
	await expect(devoir.getByRole('heading', { name: 'Devoir envers les pauvres, les persécutés, les affligés' })).toBeVisible();
	await expect(page.getByText('Sainte Marie, Mère de Dieu, priez pour moi ; saint Joseph, priez pour moi').first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Litanies de l’humilité' })).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Litanies de la bonne mort (1re partie)', exact: true })).toBeVisible();
	await expect(page.getByText('Quand mes pieds immobiles').first()).toBeVisible();
	await expect(page.getByText('Quand mon imagination')).toHaveCount(0);
	await partie('Prière du matin').locator('> summary').click();
	await expect(partie('Prière du matin')).not.toHaveAttribute('open', '');
	expect(erreurs).toEqual([]);
});

test('la prière du soir se lit par parties', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=2026-11-23');
	for (const nom of ['Don du Saint-Esprit du jour', 'Prière du soir', 'Recommandations du soir'])
		await expect(page.getByRole('heading', { name: nom, exact: true })).toBeVisible();
	await expect(page.getByText('qui avez eu le bonheur de parvenir à la gloire').first()).toBeVisible();
	// la confession des péchés en latin (Ench. 1952, n° 691)
	await expect(page.getByText('Confiteor Deo omnipotenti').first()).toBeVisible();
	await expect(page.getByText('Je confesse à Dieu tout-puissant')).toHaveCount(0);
});

test('mardi : litanies de l’humilité dans la prière du matin', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-24');
	await expect(page.getByRole('heading', { name: 'Litanies de l’humilité', exact: true })).toBeVisible();
	await expect(page.getByText("Que d'autres soient plus aimés que moi").first()).toBeVisible();
});

// Décisions du 26 nov. (docs/audits/PRIERES_OBLIGATOIRES_2026-11-26.md) : textes indulgenciés ou prescrits à la place
// des textes sans titre, trois Ave de saint Alphonse le soir, ouverture du chapelet aux intentions du Souverain Pontife.
test('prières obligatoires : remplaçants du matin, trois Ave du soir, intentions du Pape au chapelet', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-23');
	await expect(page.getByText('qui nous avez fait parvenir au commencement de ce jour').first()).toBeVisible();
	await expect(page.getByText('je vous remercie très humblement')).toHaveCount(0);
	// décision du 2 déc. : les trois Ave de saint Alphonse aussi le matin, après l'Ave
	await expect(page.getByText('Par votre Immaculée Conception, ô Marie').first()).toBeVisible();
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=2026-11-23');
	await expect(page.getByText('Par votre Immaculée Conception, ô Marie').first()).toBeVisible();
	await page.goto('/pratique/' + encodeURIComponent('prog:chapelet') + '?date=2026-11-23');
	await expect(page.getByText('se disent aux intentions du Souverain Pontife').first()).toBeVisible();
	// une intention par jour : le mardi l'abandon, le mercredi saint Edmond
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-24');
	await expect(page.getByText('Recevez, Seigneur, toute ma liberté').first()).toBeVisible();
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2026-11-25');
	await expect(page.getByText('Entre vos mains, Seigneur, et entre les mains de vos Anges').first()).toBeVisible();
	await page.goto('/pratique/' + encodeURIComponent('prog:chapelet') + '?date=2026-11-23');
	// signalement du 3 déc. : le mystère, annoncé par Montfort avant la dizaine, n'est pas réannoncé avec son fruit
	await expect(page.getByText("1° L'Incarnation.")).toHaveCount(1);
	await expect(page.getByText('Fruit du Mystère :').first()).toBeVisible();
	await expect(page.getByText('Premier mystère joyeux')).toHaveCount(0);
	await expect(page.getByText('L’annonciation de la très-sainte Vierge')).toHaveCount(0);
	expect(erreurs).toEqual([]);
});

// Décision du 2 déc. : dans la prière du soir, « psaume De profundis » (prière du jour pour les âmes, Beringer n° 615)
// renvoie au De profundis du Paroissien, par un renvoi déclaré (programme.json › renvois) ; le texte n'est pas réécrit.
test('prière du soir : le renvoi au De profundis ouvre la prière', async ({ page }, info) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(m.text());
	});
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-soir') + '?date=2026-11-24');
	const lien = page.locator('a.renvoi', { hasText: 'psaume De profundis' }).first();
	await expect(lien).toBeVisible();
	await expect(lien).toHaveAttribute('href', '/prieres/' + encodeURIComponent('paroissien:de-profundis'));
	await lien.scrollIntoViewIfNeeded();
	await page.screenshot({ path: info.outputPath('renvoi-de-profundis.png') });
	await lien.click();
	await expect(page).toHaveURL(/\/prieres\/paroissien%3Ade-profundis$/);
	// un psaume : le latin d'abord, le français sous le bouton
	await expect(page.getByText('De profundis clamavi').first()).toBeVisible();
	const francais = page.getByText('Des profondeurs de l’abîme j’ai crié vers vous').first();
	await expect(francais).toHaveCount(0);
	await page.getByRole('button', { name: 'Français', exact: true }).click();
	await expect(francais).toBeVisible();
	// la page du De profundis ne renvoie pas à elle-même
	await expect(page.locator('a.renvoi')).toHaveCount(0);
	const largeur = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	expect(largeur).toBeLessThanOrEqual(0);
	expect(erreurs).toEqual([]);
});
