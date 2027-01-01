// Compte : créer, se connecter, mot de passe oublié, code de secours, réinstallation, autre compte. Le serveur est simulé
// dans la page : aucune requête ne part vers Supabase, aucun courriel n'est envoyé.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { Serveur } from './serveur-simule.ts';

// L'app telle qu'elle est livrée : la bascule éteinte de playwright.config.ts serait un réglage changé, envoyé au compte.
// Ces tests comptent les documents gardés : allumée d'office, la bascule n'en ajoute aucun.
test.use({ storageState: { cookies: [], origins: [] } });

const COURRIEL = 'essai@exemple.invalid';
const MDP = 'jardin-clos-1';

const bloc = (page: Page) => page.locator('#compte');
const garde = (page: Page) =>
	expect(bloc(page).getByText(/^Tout est gardé, dernière fois à \d\d:\d\d\.$/)).toBeVisible({ timeout: 30_000 });
/** Page sans erreur ni défilement de côté. */
function surveiller(page: Page) {
	const fautes: string[] = [];
	page.on('pageerror', (e) => fautes.push(String(e)));
	return async () => {
		expect(fautes).toEqual([]);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
	};
}
const COMPTE = '/profil/application/compte';
/** « Mes sacrements » : aucune date donnée, les champs attendent derrière « Ajouter une date ». */
async function donnerLeBapteme(page: Page) {
	await page.goto('/profil/moi/sacrements');
	await page.getByRole('button', { name: 'Ajouter une date' }).click({ timeout: 60_000 });
	const champ = page.getByLabel('Baptême', { exact: true });
	await champ.fill('2001-03-19');
	await champ.blur();
	await expect(page.getByText(/^il y a \d+ ans$/)).toBeVisible();
}
/** Comme si le serveur savait envoyer des courriels (static/secours.json) ; sans service worker, qui garde ce fichier. */
async function avecCourriel(context: BrowserContext) {
	await context.route('**/secours.json', (r) => r.fulfill({ json: { courriel: true } }));
}
async function connecter(page: Page, courriel = COURRIEL, mdp = MDP) {
	await bloc(page).getByLabel('Adresse de courriel').fill(courriel);
	await bloc(page).getByLabel('Mot de passe', { exact: true }).fill(mdp);
	await bloc(page).getByRole('button', { name: 'Se connecter', exact: true }).click();
}

test('créer un compte, perdre l’app, tout retrouver', async ({ browser }) => {
	test.setTimeout(240_000);
	const serveur = new Serveur();
	const premier = await browser.newContext();
	await serveur.brancher(premier);
	const a = await premier.newPage();
	const sain = surveiller(a);
	await a.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await a.goto('/profil/application/apparence');
	await a.getByRole('button', { name: 'Grecque, outremer et cobalt' }).click({ timeout: 60_000 });
	await donnerLeBapteme(a);

	// sans compte : le rappel, puis le formulaire
	const avis = a.getByRole('note').filter({ hasText: 'Si vous supprimez l’icône' });
	await expect(avis).toBeVisible();
	await avis.getByRole('button', { name: 'Créer mon compte' }).click();
	const adresse = bloc(a).getByLabel('Adresse de courriel');
	const mdp = bloc(a).getByLabel('Mot de passe', { exact: true });
	await expect(adresse).toBeFocused();
	await expect(adresse).toHaveAttribute('autocomplete', 'username');
	await expect(mdp).toHaveAttribute('autocomplete', 'new-password');
	await adresse.fill(COURRIEL);
	await mdp.fill('court');
	await mdp.press('Enter');
	await expect(bloc(a).getByRole('alert')).toHaveText('Le mot de passe doit avoir au moins 8 caractères.');
	expect(serveur.demandes).not.toContain('/signup');
	await mdp.fill(MDP);
	await bloc(a).getByRole('button', { name: 'Voir le mot de passe' }).click();
	await expect(mdp).toHaveAttribute('type', 'text');
	await sain();
	await mdp.press('Enter');
	await garde(a);
	await a.goto('/profil/moi/sacrements');
	await expect(a.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await expect(avis).toHaveCount(0);
	// seulement ce qui a été changé : une date et un réglage
	expect([...serveur.docs.values()].map((d) => d.collection).sort()).toEqual(['fetes', 'reglages']);
	await premier.close();

	// l'icône supprimée puis remise : une app neuve
	const second = await browser.newContext();
	await serveur.brancher(second);
	const b = await second.newPage();
	await b.goto('/');
	// les questions de la première ouverture se proposent (premiere-ouverture.spec.ts) ; remises, l'accueil garde son bouton
	await b.getByRole('button', { name: 'Plus tard' }).click({ timeout: 60_000 });
	await b.getByRole('button', { name: 'Retrouver mes données' }).click({ timeout: 60_000 });
	await expect(bloc(b).getByLabel('Mot de passe', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
	await connecter(b, COURRIEL, 'autre-chose');
	await expect(bloc(b).getByRole('alert')).toContainText('Adresse ou mot de passe incorrect');
	await connecter(b);
	await garde(b);
	await b.goto('/profil/moi/sacrements');
	await expect(b.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await expect(b.locator('html')).toHaveAttribute('data-da', 'grecque');
	// la date, l'apparence, et les questions de la première ouverture remises à plus tard sur cet appareil
	expect(serveur.docs.size).toBe(3);
	expect([...serveur.docs.keys()].filter((k) => k.endsWith(':profil-reponses'))).toHaveLength(1);

	// au lancement suivant sans réseau : toujours connecté ; puis déconnexion, tout reste
	await b.goto(COMPTE);
	await garde(b);
	await bloc(b).getByRole('button', { name: 'Se déconnecter' }).click();
	await expect(bloc(b).getByText('Vos données restent sur cet appareil.')).toBeVisible();
	await b.goto('/profil/moi/sacrements');
	await expect(b.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await second.close();
});

test.describe('quand le serveur envoie des courriels', () => {
	test.use({ serviceWorkers: 'block' });

	test('compte ouvert par code, sans mot de passe : oubli, code, nouveau mot de passe', async ({ page, context }) => {
		const serveur = new Serveur();
		serveur.comptes.set(COURRIEL, { id: 'ancien' });
		await serveur.brancher(context);
		await avecCourriel(context);
		const sain = surveiller(page);
		await page.goto('/profil?compte=connexion');
		await connecter(page);
		await expect(bloc(page).getByRole('alert')).toContainText('Mot de passe oublié');
		await bloc(page).getByRole('button', { name: 'Mot de passe oublié' }).click();
		await bloc(page).getByRole('button', { name: 'Recevoir un code' }).click();
		const code = bloc(page).getByLabel('Code reçu');
		await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
		await code.fill('0000 0000');
		await code.press('Enter');
		await expect(bloc(page).getByRole('alert')).toContainText('expiré');
		await code.fill('1234 5678');
		await sain();
		await code.press('Enter');
		const nouveau = bloc(page).getByLabel('Nouveau mot de passe');
		await expect(nouveau).toBeFocused();
		await nouveau.fill(MDP);
		await bloc(page).getByRole('button', { name: 'Enregistrer', exact: true }).click();
		await expect(bloc(page).getByText('Votre mot de passe est enregistré.')).toBeVisible();
		await garde(page);
		expect(serveur.comptes.get(COURRIEL)?.mdp).toBe(MDP);
		expect(serveur.demandes).toContain('/recover');
		await sain();
	});

	test('connexion de secours par code ; adresse inconnue refusée ; avis fermé pour de bon', async ({ page, context }) => {
		const serveur = new Serveur();
		serveur.comptes.set(COURRIEL, { id: 'ancien' });
		await serveur.brancher(context);
		await avecCourriel(context);
		await donnerLeBapteme(page);
		await page.getByRole('button', { name: 'J’ai compris' }).click();
		await expect(page.getByRole('note').filter({ hasText: 'l’icône' })).toHaveCount(0);
		await page.reload();
		await expect(page.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
		await expect(page.getByRole('note').filter({ hasText: 'l’icône' })).toHaveCount(0);

		await page.goto(COMPTE);
		await bloc(page).getByRole('button', { name: 'Se connecter' }).click();
		await bloc(page).getByRole('button', { name: 'Se connecter avec un code' }).click();
		const adresse = bloc(page).getByLabel('Adresse de courriel');
		await adresse.fill('inconnu@exemple.invalid');
		await adresse.press('Enter');
		await expect(bloc(page).getByRole('alert')).toContainText('Aucun compte n’existe');
		await adresse.fill(COURRIEL);
		await adresse.press('Enter');
		await bloc(page).getByLabel('Code reçu').fill('12345678');
		await bloc(page).getByRole('button', { name: 'Valider le code' }).click();
		await bloc(page).getByRole('button', { name: 'Plus tard' }).click();
		await garde(page);
	});
});

test('sans envoi de courriel : l’app le dit, et ne propose aucun code', async ({ page, context }) => {
	const serveur = new Serveur();
	serveur.comptes.set(COURRIEL, { id: 'u', mdp: MDP });
	await serveur.brancher(context);
	const sain = surveiller(page);
	await page.goto('/profil?compte=creer#compte');
	await expect(bloc(page).getByText('l’app ne peut pas le remplacer')).toBeVisible();
	await bloc(page).getByRole('button', { name: 'J’ai déjà un compte' }).click();
	await expect(bloc(page).getByRole('button', { name: 'Se connecter avec un code' })).toHaveCount(0);
	await connecter(page, COURRIEL, 'autre-chose');
	await expect(bloc(page).getByRole('alert')).toHaveText('Adresse ou mot de passe incorrect. Vérifiez les deux, puis recommencez.');
	await bloc(page).getByRole('button', { name: 'Mot de passe oublié' }).click();
	await expect(bloc(page).getByText('elle ne peut pas remplacer un mot de passe oublié')).toBeVisible();
	await sain();
	await bloc(page).getByRole('button', { name: 'Revenir à la connexion' }).click();
	await connecter(page);
	await garde(page);
	expect(serveur.demandes).not.toContain('/recover');
});

test('autre compte sur le même appareil : rien ne se mélange sans qu’on l’ait choisi', async ({ page, context }) => {
	const serveur = new Serveur();
	serveur.comptes.set(COURRIEL, { id: 'u-un', mdp: MDP });
	serveur.comptes.set('autre@exemple.invalid', { id: 'u-deux', mdp: MDP });
	await serveur.brancher(context);
	await page.goto('/profil?compte=connexion');
	await connecter(page);
	await garde(page);
	await donnerLeBapteme(page);
	await expect.poll(() => serveur.docs.size, { timeout: 30_000 }).toBe(1);
	await page.goto(COMPTE);
	await bloc(page).getByRole('button', { name: 'Se déconnecter' }).click();
	await bloc(page).getByRole('button', { name: 'Se connecter' }).click();
	await connecter(page, 'autre@exemple.invalid');
	await expect(bloc(page).getByText('les données d’un autre compte')).toBeVisible();
	expect(serveur.docs.size).toBe(1);
	await bloc(page).getByRole('button', { name: 'Ouvrir seulement ce compte' }).click();
	await garde(page);
	await page.goto('/profil/moi/sacrements');
	await page.getByRole('button', { name: 'Ajouter une date' }).click({ timeout: 60_000 });
	await expect(page.getByLabel('Baptême', { exact: true })).toHaveValue('');
	expect([...serveur.docs.keys()].map((k) => k.split(':')[0])).toEqual(['u-un/fetes']);
});
