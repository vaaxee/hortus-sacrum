// La récollection du mois : facultative. Sans jour choisi, rien ne paraît ; le jour choisi, un encadré d'Aujourd'hui l'ouvre, jamais
// une ligne (décisions du 31 déc. 2026). L'exercice en heures garde la date de naissance sur l'appareil. Dates inventées.
import { expect, test, type Page } from '@playwright/test';

const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const lignes = (page: Page) => page.locator('[id^="ligne-prog:"]').evaluateAll((l) => l.map((e) => e.id.slice(6)));
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
const capture = async (page: Page, projet: string, nom: string, fullPage = false) => {
	if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${projet}-${nom}.png`, fullPage });
};

test('récollection : choisir son jour, la trouver dans Aujourd’hui, changer l’exercice', async ({ page }, info) => {
	const erreurs = surveiller(page);
	// un mercredi d'août, hors du jour choisi puis ce jour-là
	await page.clock.setFixedTime(new Date('2027-08-02T09:00:00+02:00'));
	await page.goto('/?date=2027-08-18');
	await expect(page.locator('[id^="ligne-prog:"]').first()).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('aside.proposee')).toHaveCount(0);
	const avant = await lignes(page);

	await page.goto('/recollection');
	await page.getByLabel('Votre jour').selectOption('18');
	await expect(page.getByText('mercredi 18 août 2027')).toBeVisible();
	await page.getByRole('button', { name: 'Deux jours de suite' }).click();
	await expect(page.getByRole('button', { name: 'Deux jours de suite' })).toHaveAttribute('aria-pressed', 'true');
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await capture(page, info.project.name, 'reglages');

	await page.goto('/?date=2027-08-17');
	await expect(page.locator('aside.proposee h2')).toHaveText('Veille de la récollection', { timeout: 60_000 });
	await page.goto('/?date=2027-08-18');
	const encadre = page.locator('aside.proposee');
	await expect(encadre.locator('h2')).toHaveText('Récollection du mois', { timeout: 60_000 });
	// lignes du jour : les mêmes qu'avant le choix
	expect(await lignes(page)).toEqual(avant);
	await encadre.scrollIntoViewIfNeeded();
	await capture(page, info.project.name, 'aujourdhui');
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	await encadre.getByRole('link', { name: 'Ouvrir : Récollection du mois' }).click();
	await expect(page.locator('h1')).toHaveText('Récollection du mois');
	await expect(page.locator('main')).toContainText('Chaque année de sa vie, unie à celle de Jésus');
	await expect(page.getByRole('link', { name: 'Faire cet exercice en heures' })).toHaveCount(1);
	await capture(page, info.project.name, 'page', true);
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	// un autre exercice pour ce mois seulement
	await page.goto('/recollection');
	await page.getByLabel('août 2027').selectOption('louange');
	await expect(page.locator('li', { has: page.getByLabel('août 2027') })).toContainText('35 min');
	await page.goto('/?date=2027-08-18');
	await page.getByRole('link', { name: 'Ouvrir : Récollection du mois' }).click();
	await expect(page.locator('main')).toContainText('Louange, et fin de l’année', { timeout: 60_000 });

	// « Fait » ramène à Aujourd'hui, qui le dit ; sans jour, tout disparaît
	await page.getByRole('checkbox', { name: 'Récollection du mois : fait' }).click();
	await expect(page.locator('aside.proposee')).toContainText('faite');
	await page.goto('/recollection');
	// les réponses gardées sont lues : « La prochaine » ne disparaîtra qu'une fois l'effacement enregistré
	await expect(page.getByText('La prochaine')).toBeVisible();
	await page.getByLabel('Votre jour').selectOption('');
	await expect(page.getByText('La prochaine')).toHaveCount(0);
	await page.goto('/?date=2027-08-18');
	await expect(page.locator('[id^="ligne-prog:"]').first()).toBeVisible({ timeout: 60_000 });
	await expect(page.locator('aside.proposee')).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('récollection : changer de jour, ou effacer ses réponses, garde celle qui est passée', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.clock.setFixedTime(new Date('2027-08-02T09:00:00+02:00'));
	await page.goto('/recollection');
	await page.getByLabel('Votre jour').selectOption('18');
	await expect(page.getByText('mercredi 18 août 2027')).toBeVisible();

	// le 25, on passe au premier samedi
	await page.clock.setFixedTime(new Date('2027-08-25T09:00:00+02:00'));
	await page.goto('/recollection');
	await page.getByLabel('Votre jour').selectOption('1-6');
	await expect(page.getByText('samedi 4 septembre 2027')).toBeVisible();
	const encadre = page.locator('aside.proposee h2');
	await page.goto('/?date=2027-08-18');
	await expect(encadre).toHaveText('Récollection du mois', { timeout: 60_000 });
	await page.goto('/?date=2027-09-04');
	await expect(encadre).toHaveText('Récollection du mois', { timeout: 60_000 });

	// « Effacer mes réponses » ne touche pas à la récollection, qui se règle sur sa page
	await page.goto('/profil/moi/reponses');
	await page.getByLabel(/médaille miraculeuse/i).selectOption('oui');
	await page.getByRole('button', { name: 'Effacer mes réponses' }).click();
	await page.getByRole('button', { name: 'Effacer', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Effacer mes réponses' })).toHaveCount(0);
	await page.goto('/recollection');
	await expect(page.getByText('samedi 4 septembre 2027')).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('une heure par année : commencer, s’arrêter, reprendre, finir', async ({ page }, info) => {
	const erreurs = surveiller(page);
	await page.clock.setFixedTime(new Date('2027-08-18T09:10:00+02:00'));
	await page.goto('/recollection/heures');
	await expect(page.getByRole('button', { name: 'Commencer' })).toBeDisabled();
	await page.getByLabel('Votre date de naissance').fill('1950-08-15');
	await page.getByLabel('Votre date de naissance').blur();
	await expect(page.getByText('77 années')).toBeVisible();
	// commencé la veille de l'anniversaire : une année de moins
	await page.getByLabel('Commencement').fill('2027-08-14T08:00');
	await expect(page.getByText('76 années')).toBeVisible();
	await page.getByLabel('Commencement').fill('2027-08-18T08:00');
	await expect(page.getByText('77 années')).toBeVisible();
	await page.getByRole('button', { name: 'Commencer' }).click();
	await expect(page.getByRole('heading', { name: '2e année de votre vie' })).toBeVisible();
	await expect(page.getByText('offrez ensemble les années 15 à 22')).toBeVisible();
	await expect(page.locator('main')).toContainText('1. Adorez Jésus en la première année de sa vie');
	await capture(page, info.project.name, 'heures');
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	await page.getByRole('button', { name: 'Faire une pause' }).click();
	await expect(page.getByText('En pause')).toBeVisible();
	// quarante heures plus tard, rien n'a avancé
	await page.clock.setFixedTime(new Date('2027-08-20T01:10:00+02:00'));
	await page.reload();
	await expect(page.getByText('En pause')).toBeVisible();
	await expect(page.getByRole('heading', { name: '2e année de votre vie' })).toBeVisible();
	await page.getByRole('button', { name: 'Reprendre' }).click();
	await expect(page.getByText('Heure 2 sur 77')).toBeVisible();

	await page.getByRole('button', { name: 'Arrêter l’exercice' }).click();
	await page.getByRole('button', { name: 'Oui, arrêter' }).click();
	await expect(page.getByRole('button', { name: 'Commencer' })).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('malade ou en voyage : la récollection ne paraît pas, puis revient', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.clock.setFixedTime(new Date('2027-08-18T09:00:00+02:00'));
	await page.goto('/recollection');
	await page.getByLabel('Votre jour').selectOption('18');
	await expect(page.getByText('mercredi 18 août 2027')).toBeVisible();
	const encadre = page.locator('aside.proposee');
	await page.goto('/');
	await expect(encadre).toHaveCount(1, { timeout: 60_000 });
	await page.goto('/treve');
	await page.getByRole('button', { name: 'Malade' }).click();
	await expect(page.getByRole('status')).toContainText('jusqu’à ce que vous repreniez');
	await page.goto('/');
	await expect(page.getByText('l’essentiel suffit')).toBeVisible({ timeout: 60_000 });
	await expect(encadre).toHaveCount(0);
	// plus de prières affichées ce jour-là : toujours pas
	await page.evaluate(() => localStorage.setItem('seuil:2027-08-18', 'supererogatoria'));
	await page.reload();
	await expect(page.locator('[id^="ligne-prog:"]').first()).toBeVisible({ timeout: 60_000 });
	await expect(encadre).toHaveCount(0);
	await page.goto('/treve');
	await page.getByRole('button', { name: 'Reprendre le programme entier' }).click();
	await page.goto('/');
	await expect(encadre).toHaveCount(1, { timeout: 60_000 });
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
