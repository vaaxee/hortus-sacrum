// Compte : créer, se connecter, mot de passe oublié, code de secours, réinstallation, autre compte. Le serveur est simulé
// dans la page : aucune requête ne part vers Supabase, aucun courriel n'est envoyé.
import { expect, test, type BrowserContext, type Page, type Route } from '@playwright/test';

const COURRIEL = 'essai@exemple.invalid';
const MDP = 'jardin-clos-1';

interface Doc {
	collection: string;
	id: string;
	contenu: Record<string, unknown>;
	modifie_le: string;
	efface: boolean;
	maj_serveur: string;
}
/** Un serveur pour tout un essai : comptes et documents survivent à un appareil neuf. */
class Serveur {
	comptes = new Map<string, { id: string; mdp?: string }>();
	docs = new Map<string, Doc>();
	demandes: string[] = [];
	confirmer = false;
	private n = 0;

	private session(email: string) {
		const { id } = this.comptes.get(email)!;
		const expires_at = Math.floor(Date.now() / 1000) + 3600;
		return {
			access_token: `t.${id}.s`,
			refresh_token: 'r',
			token_type: 'bearer',
			expires_in: 3600,
			expires_at,
			user: { id, email, aud: 'authenticated' }
		};
	}
	private async repondre(route: Route) {
		const req = route.request();
		const url = new URL(req.url());
		const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
		const dire = (json: unknown, status = 200) => route.fulfill({ status, headers: cors, json });
		const refuser = (code: string, status = 400) => dire({ code, error_code: code, msg: code }, status);
		if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors });
		const chemin = url.pathname.replace('/auth/v1', '');
		const corps = (req.postData() ? req.postDataJSON() : {}) as Record<string, string> & Doc[];
		if (url.pathname.startsWith('/rest/v1/documents')) {
			const uid = (req.headers().authorization ?? '').split('.')[1];
			if (req.method() === 'GET') {
				const depuis = Date.parse(url.searchParams.get('maj_serveur')!.replace('gte.', ''));
				const de = Number(url.searchParams.get('offset') ?? 0);
				const tous = [...this.docs].filter(([k, d]) => k.startsWith(`${uid}/`) && Date.parse(d.maj_serveur) >= depuis).map(([, d]) => d);
				return dire(tous.sort((a, b) => a.maj_serveur.localeCompare(b.maj_serveur)).slice(de, de + 500));
			}
			if (req.method() === 'DELETE') {
				for (const k of [...this.docs.keys()]) if (k.startsWith(`${uid}/`)) this.docs.delete(k);
				return route.fulfill({ status: 204, headers: cors });
			}
			for (const d of corps)
				this.docs.set(`${uid}/${d.collection}:${d.id}`, { ...d, maj_serveur: new Date(Date.now() + this.n++).toISOString() });
			return route.fulfill({ status: 201, headers: cors });
		}
		this.demandes.push(chemin);
		if (chemin === '/signup') {
			if (this.comptes.has(corps.email)) return refuser('user_already_exists', 422);
			this.comptes.set(corps.email, { id: `u${this.comptes.size + 1}`, mdp: corps.password });
			return dire(this.confirmer ? { id: 'u', email: corps.email, identities: [{}] } : this.session(corps.email));
		}
		if (chemin === '/token') {
			const c = this.comptes.get(corps.email);
			return c?.mdp && c.mdp === corps.password ? dire(this.session(corps.email)) : refuser('invalid_credentials');
		}
		if (chemin === '/recover') return dire({});
		if (chemin === '/otp') return this.comptes.has(corps.email) ? dire({}) : refuser('otp_disabled', 422);
		if (chemin === '/verify') return corps.token === '12345678' ? dire(this.session(corps.email)) : refuser('otp_expired', 403);
		if (chemin === '/user') {
			const [email, c] = [...this.comptes].find(([, x]) => (req.headers().authorization ?? '').includes(`.${x.id}.`))!;
			if (req.method() === 'PUT') c.mdp = corps.password;
			return dire({ id: c.id, email });
		}
		return route.fulfill({ status: 204, headers: cors });
	}
	async brancher(contexte: BrowserContext) {
		await contexte.route(/supabase\.co\//, (r) => this.repondre(r));
	}
}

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
	await a.goto('/profil');
	await a.getByLabel('Baptême', { exact: true }).fill('2001-03-19');
	await a.getByLabel('Baptême', { exact: true }).blur();
	await a.getByRole('button', { name: 'Grecque, outremer et cobalt' }).click();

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
	await expect(avis).toHaveCount(0);
	// seulement ce qui a été changé : une date et un réglage
	expect([...serveur.docs.values()].map((d) => d.collection).sort()).toEqual(['fetes', 'reglages']);
	await premier.close();

	// l'icône supprimée puis remise : une app neuve
	const second = await browser.newContext();
	await serveur.brancher(second);
	const b = await second.newPage();
	await b.goto('/');
	await b.getByRole('button', { name: 'Retrouver mes données' }).click({ timeout: 60_000 });
	await expect(bloc(b).getByLabel('Mot de passe', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
	await connecter(b, COURRIEL, 'autre-chose');
	await expect(bloc(b).getByRole('alert')).toContainText('Adresse ou mot de passe incorrect');
	await connecter(b);
	await garde(b);
	await expect(b.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await expect(b.locator('html')).toHaveAttribute('data-da', 'grecque');
	expect(serveur.docs.size).toBe(2);

	// au lancement suivant sans réseau : toujours connecté ; puis déconnexion, tout reste
	await b.reload();
	await garde(b);
	await bloc(b).getByRole('button', { name: 'Se déconnecter' }).click();
	await expect(bloc(b).getByText('Vos données restent sur cet appareil.')).toBeVisible();
	await expect(b.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await second.close();
});

test('compte ouvert par code, sans mot de passe : oubli, code, nouveau mot de passe', async ({ page, context }) => {
	const serveur = new Serveur();
	serveur.comptes.set(COURRIEL, { id: 'ancien' });
	await serveur.brancher(context);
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
	await page.goto('/profil');
	await page.getByLabel('Baptême', { exact: true }).fill('2001-03-19');
	await page.getByRole('button', { name: 'J’ai compris' }).click();
	await expect(page.getByRole('note').filter({ hasText: 'l’icône' })).toHaveCount(0);
	await page.reload();
	await expect(page.getByLabel('Baptême', { exact: true })).toHaveValue('2001-03-19');
	await expect(page.getByRole('note').filter({ hasText: 'l’icône' })).toHaveCount(0);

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

test('autre compte sur le même appareil : rien ne se mélange sans qu’on l’ait choisi', async ({ page, context }) => {
	const serveur = new Serveur();
	serveur.comptes.set(COURRIEL, { id: 'u-un', mdp: MDP });
	serveur.comptes.set('autre@exemple.invalid', { id: 'u-deux', mdp: MDP });
	await serveur.brancher(context);
	await page.goto('/profil?compte=connexion');
	await connecter(page);
	await garde(page);
	await page.getByLabel('Baptême', { exact: true }).fill('2001-03-19');
	await expect.poll(() => serveur.docs.size, { timeout: 30_000 }).toBe(1);
	await bloc(page).getByRole('button', { name: 'Se déconnecter' }).click();
	await bloc(page).getByRole('button', { name: 'Se connecter' }).click();
	await connecter(page, 'autre@exemple.invalid');
	await expect(bloc(page).getByText('les données d’un autre compte')).toBeVisible();
	expect(serveur.docs.size).toBe(1);
	await bloc(page).getByRole('button', { name: 'Ouvrir seulement ce compte' }).click();
	await garde(page);
	await expect(page.getByLabel('Baptême', { exact: true })).toHaveValue('');
	expect([...serveur.docs.keys()].map((k) => k.split(':')[0])).toEqual(['u-un/fetes']);
});
