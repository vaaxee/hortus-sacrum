// Fumée de navigation : chaque onglet et le Profil s'ouvrent sans erreur de page ni erreur console,
// et, sur téléphone, sans défilement horizontal. Ne vérifie aucun texte religieux : seulement que l'app tient debout.
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
	{ nom: 'Aujourd’hui', chemin: '/' },
	{ nom: 'Lecture', chemin: '/lecture' },
	{ nom: 'Prières', chemin: '/prieres' },
	{ nom: 'Dévotions', chemin: '/devotions' },
	{ nom: 'Calendrier', chemin: '/calendrier' },
	{ nom: 'Profil', chemin: '/profil' },
	{ nom: 'Moi', chemin: '/profil/moi' },
	{ nom: 'Mes sacrements', chemin: '/profil/moi/sacrements' },
	{ nom: 'Mes saints et mes fêtes', chemin: '/profil/moi/saints' },
	{ nom: 'Mes consécrations', chemin: '/profil/moi/consecrations' },
	{ nom: 'Carnet de grâces', chemin: '/profil/moi/graces' },
	{ nom: 'Mes défunts', chemin: '/profil/moi/defunts' },
	{ nom: 'Vos réponses', chemin: '/profil/moi/reponses' },
	{ nom: 'Mon tempérament', chemin: '/profil/moi/temperament' },
	{ nom: 'Mon jardin', chemin: '/jardin' },
	{ nom: 'Mes prières', chemin: '/profil/prieres' },
	{ nom: 'Choisir mes prières', chemin: '/profil/prieres/choisir' },
	{ nom: 'Mes couronnes', chemin: '/profil/prieres/couronnes' },
	{ nom: 'L’application', chemin: '/profil/application' },
	{ nom: 'Compte et sauvegarde', chemin: '/profil/application/compte' },
	{ nom: 'Rappels', chemin: '/profil/application/rappels' },
	{ nom: 'Apparence', chemin: '/profil/application/apparence' },
	{ nom: 'Calendrier (réglage)', chemin: '/profil/application/calendrier' },
	{ nom: 'Sans réseau', chemin: '/profil/application/sans-reseau' },
	{ nom: 'Corbeille', chemin: '/profil/application/corbeille' },
	{ nom: 'Mon année de prière', chemin: '/historique' },
	{ nom: 'Récollection du mois', chemin: '/recollection' },
	{ nom: 'Une heure par année', chemin: '/recollection/heures' },
	{ nom: 'Programme', chemin: '/programme' }
];

function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}

for (const { nom, chemin } of PAGES) {
	test(`${nom} (${chemin}) s'ouvre sans erreur`, async ({ page }, info) => {
		const erreurs = surveiller(page);
		await page.goto(chemin);
		await page.waitForLoadState('networkidle');
		// la page demandée est bien celle qui s'affiche (aucune redirection silencieuse vers l'accueil)
		expect(new URL(page.url()).pathname).toBe(chemin);
		await expect(page.locator('body')).not.toContainText('Internal Error');
		expect(erreurs, erreurs.join('\n')).toEqual([]);
		if (info.project.name === 'telephone') {
			const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
			expect(deborde, 'défilement horizontal sur téléphone').toBe(false);
		}
	});
}

test('les onglets mènent à leur page', async ({ page }) => {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	// app neuve : les questions de la première ouverture se proposent d'abord ; « Plus tard » ouvre l'app comme chaque jour
	await page.getByRole('button', { name: 'Plus tard' }).click();
	// l'écran d'accueil masque la barre d'onglets jusqu'à « Entrer au jardin »
	await page.getByRole('button', { name: 'Entrer au jardin' }).click();
	for (const { nom, chemin } of PAGES.slice(1, 5)) {
		await page.getByRole('link', { name: nom, exact: true }).first().click();
		await expect(page).toHaveURL(new RegExp(`${chemin}$`));
	}
});
