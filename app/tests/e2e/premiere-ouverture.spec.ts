// Parcours de première ouverture (docs/conception/QUESTIONNAIRE_2027-01.md) : il ne s'ouvre que sur une app neuve ;
// le temps, puis les prières à cocher ; « Passer » et « Plus tard » laissent les quatre prières seules ; l'utilisateur actuel
// n'est pas dérangé.
// Téléphone, en clair et en sombre selon le projet. Dates fictives.
import { expect, test, type Page } from '@playwright/test';
import { Serveur } from './serveur-simule.ts';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

// un jeudi de Carême sans rien de particulier
const JOUR = '2027-02-25T09:00:00+01:00';
const parcours = (page: Page) => page.getByRole('dialog', { name: 'Première ouverture' });
/** L'écran en cours : celui qui s'en va (inerte, 140 ms) ne compte pas. */
const ecran = (page: Page) => parcours(page).locator('.pas:not([inert])');
const accueil = (page: Page) => page.getByRole('dialog', { name: 'Accueil' });
const titre = (page: Page, nom: string | RegExp) => ecran(page).getByRole('heading', { level: 1, name: nom });
/** Les gestes sont en bas, hors de l'écran qui change ; quelques-uns sont dans la page. */
const bouton = (page: Page, nom: string) =>
	parcours(page).locator('.bas, .pas:not([inert])').getByRole('button', { name: nom, exact: true });
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const segments = (page: Page) => parcours(page).locator('svg.da-latine .rameau.la');
const caseDe = (page: Page, nom: string | RegExp) => ecran(page).getByRole('checkbox', { name: nom });
/** Ce qui attend derrière « En voir d'autres ». */
const enVoirDAutres = (page: Page) => ecran(page).getByText('En voir d’autres').click();
const duree = (page: Page) => parcours(page).locator('.bas .duree b');
/** Ce que l'appareil garde : réponses, dates du profil, temps de chaque jour. */
const garde = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<{
				profil?: { vu?: boolean; etape?: number; reponses: Record<string, { v: string }> };
				fetes: Record<string, unknown>[];
				seuil: string | null;
			}>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const tx = o.result.transaction(['meta', 'fetes']);
					const meta = tx.objectStore('meta').get('profil-reponses');
					const fetes = tx.objectStore('fetes').getAll();
					tx.oncomplete = () => {
						o.result.close();
						ok({ profil: meta.result?.valeur, fetes: fetes.result, seuil: localStorage.getItem('seuil-habituel') });
					};
				};
			})
	);
const reponses = async (page: Page) =>
	Object.fromEntries(Object.entries((await garde(page)).profil?.reponses ?? {}).flatMap(([k, r]) => (r.v ? [[k, r.v]] : [])));
function surveiller(page: Page) {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	return erreurs;
}
async function ouvrir(page: Page) {
	await page.clock.setFixedTime(new Date(JOUR));
	await page.goto('/');
	await expect(titre(page, 'Bienvenue dans Hortus Sacrum')).toBeVisible({ timeout: 90_000 });
}
/** Une nouvelle ouverture de l'app, le même appareil. */
async function rouvrir(page: Page) {
	await page.evaluate(() => sessionStorage.clear());
	await page.goto('/');
}
const CHAPELET = 'prog:chapelet';
const BRIGITTE = 'prog:brigitte';
const ligne = (page: Page, id: string) => page.locator(`[id="ligne-${id}"]`);
const TEMPS = 'Combien de temps voulez-vous donner à la prière ?';
const GROUPES = ['Des prières de chaque jour ?', 'Et au fil de l’année ?', 'De petites prières, des lectures ?'];
const QUESTIONS = [
	'Portez-vous l’un de ces objets bénits ?',
	'Faites-vous partie de l’une d’elles ?',
	'Quand avez-vous été baptisé ?',
	'Et vos autres sacrements ?'
];
/** Les lignes de la liste du jour, sans leurs rotations. */
const lignes = (page: Page) => page.locator('[id^="ligne-"]').evaluateAll((e) => e.map((x) => x.id.slice(6)));
const LES_QUATRE = ['prog:priere-du-matin', 'prog:angelus', 'prog:chapelet', 'prog:priere-du-soir'];

test('app neuve : la bienvenue ; « Plus tard » ouvre l’app comme chaque jour, et rien ne se rouvre seul', async ({ page }) => {
	const erreurs = surveiller(page);
	await ouvrir(page);
	// l'arche est nue, l'œuvre est créditée, la barre d'onglets attend
	await expect(segments(page)).toHaveCount(0);
	await expect(parcours(page).locator('.vitre img')).toBeVisible();
	await expect(parcours(page).locator('.credit')).toContainText('Hans Memling');
	await expect(ecran(page).getByText('Vos réponses restent sur cet appareil.')).toBeVisible();
	await expect(ecran(page).getByText('Sur iPhone')).toHaveCount(0);
	await expect(page.locator('html')).toHaveClass(/accueil-ouvert/);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	for (const nom of ['Commencer', 'J’ai déjà un compte', 'Plus tard']) await expect(bouton(page, nom)).toBeInViewport({ ratio: 1 });

	await bouton(page, 'Plus tard').click();
	await expect(parcours(page)).toHaveCount(0);
	// l'app s'ouvre comme chaque jour ; le parcours se propose en petit, sans s'imposer
	await expect(accueil(page).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible();
	await expect(accueil(page).getByRole('button', { name: 'Choisir mes prières' })).toBeVisible();
	const g = await garde(page);
	expect(g.profil?.vu).toBe(true);
	expect(g.profil?.reponses).toEqual({});
	expect(g.fetes).toEqual([]);
	expect(g.seuil).toBeNull();

	await rouvrir(page);
	await expect(accueil(page)).toBeVisible({ timeout: 60_000 });
	await expect(parcours(page)).toHaveCount(0);
	// refermée, la proposition ne revient plus
	await accueil(page).getByRole('button', { name: 'Ne plus proposer' }).click();
	await expect(accueil(page).getByRole('button', { name: 'Choisir mes prières' })).toHaveCount(0);
	await rouvrir(page);
	await expect(accueil(page).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible({ timeout: 60_000 });
	await expect(accueil(page).getByRole('button', { name: 'Choisir mes prières' })).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('« Passer » au temps : les quatre prières seules ; aucune réponse n’est écrite, le reste à un geste', async ({ page }) => {
	const erreurs = surveiller(page);
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await expect(titre(page, TEMPS)).toBeVisible();
	await expect(parcours(page).getByText('1 sur 4', { exact: true })).toBeVisible();
	// les quatre prières sont déjà dans l'arche ; trois temps, chacun avec sa durée d'aujourd'hui
	await expect(segments(page)).toHaveCount(4);
	await expect(ecran(page).getByRole('radio')).toHaveCount(3);
	await expect(ecran(page).locator('.option small')).toHaveText([/^\d+ min$/, /^(\d h \d\d|\d+ min)$/, /^\d h \d\d$/]);
	await expect(ecran(page).getByText('Toujours là : la prière du matin, l’Angélus, le chapelet et la prière du soir.')).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await bouton(page, 'Passer').click();
	await expect(titre(page, 'Votre journée')).toBeVisible();
	await expect(ecran(page).getByText(/Aujourd’hui, jeudi 25 février\s: 4 lignes à cocher\./)).toBeVisible();
	await expect(ecran(page).locator('.recap li')).toHaveCount(4);
	await bouton(page, 'Entrer au jardin').click();
	await expect(parcours(page)).toHaveCount(0);
	await expect(accueil(page)).toHaveCount(0);
	await expect(page.locator('html')).not.toHaveClass(/accueil-ouvert/);
	// quatre lignes, et rien d'autre ; le reste se propose sans être compté comme laissé
	await expect.poll(() => lignes(page)).toEqual(LES_QUATRE);
	await expect(page.locator('.laissees')).toContainText('D’autres prières se proposent aussi.');
	await expect(page.locator('.laissees')).not.toContainText('laissée');
	const g = await garde(page);
	expect(g.profil).toMatchObject({ vu: true, etape: 7, reponses: {} });
	expect(g.fetes).toEqual([]);
	expect(g.seuil).toBeNull();
	// le parcours fini ne se propose plus
	await rouvrir(page);
	await expect(accueil(page).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible({ timeout: 60_000 });
	await expect(accueil(page).getByRole('button', { name: 'Choisir mes prières' })).toHaveCount(0);
	// et les quatre pages sont seules, elles aussi : aucune petite prière au milieu
	await page.goto('/pratique/prog%3Achapelet');
	await expect(page.locator('main h1').first()).toBeVisible({ timeout: 60_000 });
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('le temps coche, on ajoute et on retire : la durée, l’arche, « Votre journée » et la liste suivent ; le Profil dit de même', async ({
	page
}) => {
	test.setTimeout(240_000);
	const erreurs = surveiller(page);
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await ecran(page)
		.getByRole('radio', { name: /^Un peu plus/ })
		.check();
	await expect.poll(async () => (await garde(page)).seuil).toBe('pia');
	await bouton(page, 'Mes prières').click();
	await expect(titre(page, GROUPES[0])).toBeVisible();
	await expect(parcours(page).getByText('2 sur 4', { exact: true })).toBeVisible();
	const avant = await duree(page).innerText();
	const n = await segments(page).count();
	// les prières plus particulières attendent derrière une ligne, sous le nom de qui l'on prie, et rien n'y est coché d'avance
	const plaies = caseDe(page, /Salut à toutes les plaies/);
	await expect(plaies).toHaveCount(0);
	await enVoirDAutres(page);
	await expect(ecran(page).getByRole('heading', { level: 3 })).toHaveText(['Jésus', 'Marie', 'Les saints', 'Vos proches et l’Église']);
	await expect(ecran(page).getByRole('checkbox', { checked: true })).toHaveCount(0);
	// une case change la durée, l'arche et l'œuvre ; la ligne à déplier dit ce qui est pris
	await plaies.check();
	await expect(duree(page)).not.toHaveText(avant);
	await expect(segments(page)).toHaveCount(n + 1);
	await expect(ecran(page).locator('summary')).toContainText('12, dont 1 prise');
	await expect(parcours(page).locator('.credit').last()).not.toContainText('Lochner');
	await plaies.uncheck();
	await expect(duree(page)).toHaveText(avant);
	await expect(segments(page)).toHaveCount(n);
	await caseDe(page, /Petite couronne/).check();
	await bouton(page, 'Continuer').click();

	await expect(titre(page, GROUPES[1])).toBeVisible();
	await caseDe(page, /La dévotion du jour/).uncheck();
	// le retour du téléphone recule d'un écran, sans quitter l'app ; les cases y sont
	await page.goBack();
	await expect(titre(page, GROUPES[0])).toBeVisible();
	await enVoirDAutres(page);
	await expect(caseDe(page, /Petite couronne/)).toBeChecked();
	await bouton(page, 'Continuer').click();
	await expect(caseDe(page, /La dévotion du jour/)).not.toBeChecked();
	await bouton(page, 'Continuer').click();

	await expect(titre(page, GROUPES[2])).toBeVisible();
	await expect(caseDe(page, /^Les petites prières/)).toBeChecked();
	await enVoirDAutres(page);
	await expect(caseDe(page, /moins connues/)).not.toBeChecked();
	await expect(caseDe(page, /Somme théologique/)).not.toBeChecked();
	await caseDe(page, /Somme théologique/).check();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	const fin = await duree(page).innerText();
	await bouton(page, 'Continuer').click();

	await expect(titre(page, 'Votre journée')).toBeVisible();
	await expect(duree(page)).toHaveText(fin);
	await expect(ecran(page).getByText(/À lire : .*Somme théologique/)).toBeVisible();
	await expect(ecran(page).locator('.recap')).not.toContainText(['plaies de Jésus']);
	const lignesDites = Number((await ecran(page).locator('.chapo').innerText()).match(/: (\d+) lignes/)![1]);
	await bouton(page, 'Entrer au jardin').click();
	await expect(parcours(page)).toHaveCount(0);
	await expect(ligne(page, CHAPELET)).toBeVisible();
	expect(await lignes(page)).not.toContain('prog:salut-plaies');
	await expect(page.getByText(new RegExp(`0 / ${lignesDites}(?!\\d)`)).first()).toBeAttached();
	expect(await reponses(page)).toEqual({
		'choix:petite-couronne': 'oui',
		'choix:joseph': 'non',
		'choix:plaies': 'non',
		'choix:longues': 'non',
		'choix:particulieres': 'non',
		'choix:semaine': 'non',
		'choix:saint': 'non',
		'choix:breviaire': 'non',
		'choix:temps': 'plus'
	});

	// le Profil : les mêmes cases ; un autre temps les remplace
	await page.goto('/profil/prieres/choisir');
	const prieres = page.locator('#prieres');
	await expect(prieres.getByRole('radio', { name: /^Un peu plus/ })).toBeChecked({ timeout: 60_000 });
	for (const d of await prieres.getByText('En voir d’autres').all()) await d.click();
	await expect(prieres.getByRole('checkbox', { name: /Salut à toutes les plaies/ })).not.toBeChecked();
	await expect(prieres.getByRole('checkbox', { name: /Somme théologique/ })).toBeChecked();
	await prieres.getByRole('radio', { name: /^Tout/ }).check();
	// « Tout » coche tout, sauf les prières qu'on ajoute soi-même
	await expect(prieres.getByRole('checkbox', { name: /Salut à toutes les plaies/ })).toBeChecked();
	await expect(prieres.getByRole('checkbox', { name: /Quinze oraisons/ })).toBeChecked();
	await expect(prieres.getByRole('checkbox', { checked: false })).toHaveCount(12);
	await expect.poll(() => reponses(page)).toEqual({ 'choix:temps': 'tout' });
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('« Me parler de vous » : chaque réponse est gardée aussitôt, « Votre journée » dit ce qu’elles changent, la liste suit', async ({
	page
}) => {
	test.setTimeout(240_000);
	const erreurs = surveiller(page);
	await ouvrir(page);
	await bouton(page, 'Commencer').click();

	await ecran(page)
		.getByRole('radio', { name: /^L’essentiel/ })
		.check();
	await bouton(page, 'Mes prières').click();
	await enVoirDAutres(page);
	await caseDe(page, /Petite couronne/).check();
	for (const g of GROUPES) {
		await expect(titre(page, g)).toBeVisible();
		await bouton(page, 'Continuer').click();
	}
	await expect(titre(page, 'Votre journée')).toBeVisible();
	await bouton(page, 'Me parler de vous (facultatif)').click();

	// 1 : ce que l'on porte, en une seule question ; une case n'écrit que « oui », décocher efface
	await expect(titre(page, QUESTIONS[0])).toBeVisible();
	await expect(parcours(page).getByText('1 sur 4', { exact: true })).toBeVisible();
	await expect(ecran(page).getByRole('checkbox')).toHaveCount(4);
	await enVoirDAutres(page);
	await expect(ecran(page).getByRole('checkbox')).toHaveCount(8);
	await expect(ecran(page).getByRole('checkbox', { checked: true })).toHaveCount(0);
	await caseDe(page, 'Cordon de saint Joseph').check();
	await expect.poll(() => reponses(page)).toMatchObject({ 'cordon-saint-joseph': 'oui' });
	await caseDe(page, 'Cordon de saint Joseph').uncheck();
	await expect.poll(async () => (await reponses(page))['cordon-saint-joseph']).toBeUndefined();
	await caseDe(page, 'Scapulaire de saint Michel').check();
	await expect(ecran(page).getByRole('status')).toContainText('C’est un choix, non une obligation ; elle n’a pas d’indulgence.');
	await caseDe(page, 'Scapulaire de saint Michel').uncheck();
	// scapulaire brun, imposé ; la sous-question de l'Office suit, sous le même rang
	await caseDe(page, 'Scapulaire brun du Mont-Carmel').check();
	await expect.poll(() => reponses(page)).toMatchObject({ 'scapulaire-carmel': 'porte' });
	await expect(ecran(page).getByRole('status')).toContainText('Demandez l’imposition à un prêtre.');
	await caseDe(page, 'Un prêtre me l’a imposé').check();
	await expect(ecran(page).getByRole('status')).toContainText('Reine, parure du Carmel, priez pour nous');
	await expect(ecran(page).getByRole('status')).toContainText('conseillée, non obligatoire');
	await expect(ecran(page).getByRole('status')).toContainText(
		'Le 16 juillet, la prière de saint Simon Stock, Flos Carmeli, s’ajoute à la prière du matin.'
	);
	await expect.poll(() => reponses(page)).toMatchObject({ 'scapulaire-carmel': 'impose' });
	await ecran(page).getByText('Ce que c’est, et d’où cela vient').click();
	await expect(ecran(page).getByText('Beringer, Les Indulgences, 1925, t. II, n° 239')).toBeVisible();
	await caseDe(page, 'Médaille miraculeuse').check();
	await caseDe(page, 'Scapulaire de saint Michel').check();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await bouton(page, 'Continuer').click();
	await expect(titre(page, /Un prêtre a-t-il changé pour vous le petit Office/)).toBeVisible();
	await expect(parcours(page).getByText('1 sur 4', { exact: true })).toBeVisible();
	await ecran(page).getByText('Oui, en chapelet').click();
	await bouton(page, 'Continuer').click();

	// le retour du téléphone recule d'une question, sans quitter l'app ; la réponse y est
	await expect(titre(page, QUESTIONS[1])).toBeVisible();
	await expect(parcours(page).getByText('2 sur 4', { exact: true })).toBeVisible();
	await expect(ecran(page).getByText('Sinon, passez : rien ne vous est demandé.')).toBeVisible();
	await page.goBack();
	await expect(titre(page, /petit Office/)).toBeVisible();
	await expect(ecran(page).getByRole('radio', { name: 'Oui, en chapelet' })).toBeChecked();
	await bouton(page, 'Continuer').click();
	// 2 : une confrérie dit ce qu'elle ajoute ; on passe ou on coche
	await expect(bouton(page, 'Passer')).toBeVisible();
	await caseDe(page, /Apostolat de la prière/).check();
	await expect(ecran(page).getByRole('status')).toContainText('l’offrande du P. Ramière');
	await expect.poll(() => reponses(page)).toMatchObject({ 'apostolat-de-la-priere': 'oui' });
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await bouton(page, 'Continuer').click();

	// 3 : baptême, jour et mois seulement ; la neuvaine est proposée, à cocher
	const bapteme = ecran(page).getByRole('group', { name: 'Date de votre baptême' });
	await expect(ecran(page).getByRole('checkbox')).toHaveCount(0);
	await bapteme.getByLabel('Jour').fill('31');
	await bapteme.getByLabel('Mois').fill('4');
	await expect(bapteme.getByRole('alert')).toContainText('Cette date n’existe pas');
	expect((await garde(page)).fetes).toEqual([]);
	await bapteme.getByLabel('Jour').fill('20');
	await bapteme.getByLabel('Mois').fill('5');
	const neuvaine = ecran(page).getByRole('checkbox', { name: /Me proposer la neuvaine avant cet anniversaire/ });
	await expect(neuvaine).not.toBeChecked();
	await expect(ecran(page).getByText('L’anniversaire du 20 mai sera rappelé, sans neuvaine.')).toBeVisible();
	await expect.poll(async () => (await reponses(page))['neuvaine-bapteme']).toBe('non');
	await neuvaine.check();
	await expect(ecran(page).getByText('La neuvaine ira du 11 mai au 19 mai')).toBeVisible();
	await expect.poll(async () => (await reponses(page))['neuvaine-bapteme']).toBe('oui');
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await bouton(page, 'Continuer').click();

	// 4 : confirmation, avec l'année
	await expect(titre(page, QUESTIONS[3])).toBeVisible();
	const confirmation = ecran(page).getByRole('group', { name: 'Confirmation' });
	await confirmation.getByLabel('Jour').fill('7');
	await confirmation.getByLabel('Mois').fill('6');
	await confirmation.getByLabel(/Année/).fill('1998');
	await expect(bouton(page, 'Continuer')).toBeVisible();
	await bouton(page, 'Continuer').click();

	// « Votre journée », d'après la journée calculée
	await expect(titre(page, 'Votre journée')).toBeVisible();
	const recap = ecran(page).locator('.soi');
	await expect(recap).toContainText('Vous portez le scapulaire brun : à la fin du chapelet, une fois, l’invocation à la Reine du Carmel.');
	await expect(recap).toContainText('Vous portez le scapulaire de saint Michel : chaque soir, une courte prière à l’archange.');
	await expect(recap).toContainText('Le 20 mai');
	await expect(recap).toContainText('la neuvaine le précède, du 11 mai au 19 mai');
	await expect(recap).toContainText('Le 7 juin');
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	// le compte se propose, sans s'imposer
	await bouton(page, 'Garder mes choix dans un compte').click();
	await expect(titre(page, 'Garder vos réponses')).toBeVisible();
	await expect(ecran(page).getByText('C’est facultatif.')).toBeVisible();
	await bouton(page, 'Retour').click();
	await bouton(page, 'Entrer au jardin').click();
	await expect(parcours(page)).toHaveCount(0);

	// ce que l'appareil garde : par les chemins de « Vos réponses » et du Profil, rien d'autre
	const g = await garde(page);
	const dites = await reponses(page);
	expect(Object.fromEntries(Object.entries(dites).filter(([k]) => !k.startsWith('choix:')))).toEqual({
		'apostolat-de-la-priere': 'oui',
		'scapulaire-carmel': 'impose',
		'carmel-office': 'chapelet',
		'medaille-miraculeuse': 'oui',
		'scapulaire-saint-michel': 'oui',
		'neuvaine-bapteme': 'oui'
	});
	expect(g.profil).toMatchObject({ vu: true, etape: 7 });
	expect(dites['choix:petite-couronne']).toBe('oui');
	expect(g.seuil).toBe('praecipua');
	expect(g.fetes.map((f) => [f.profil, f.jour, f.mois, f.annee]).sort()).toEqual([
		['bapteme', 20, 5, undefined],
		['confirmation', 7, 6, 1998]
	]);
	// la liste suit aussitôt : l'essentiel et la petite couronne
	const ligne = (id: string) => page.locator(`a[href*="${encodeURIComponent(id)}"]`).first();
	await expect(ligne('prog:chapelet')).toBeVisible();
	await expect(ligne('prog:petite-couronne')).toBeVisible();
	await expect(ligne('prog:purete-saint-joseph')).toHaveCount(0);
	await expect(ligne('prog:cordon-gloria')).toHaveCount(0);
	await expect(ligne('prog:brigitte')).toHaveCount(0);
	// et les prières ajoutées sont dans leurs pages
	await page.goto('/pratique/prog%3Achapelet');
	await expect(page.getByText('Regina decor Carmeli, ora pro nobis.')).toBeVisible({ timeout: 60_000 });
	// le Profil montre les mêmes réponses et les mêmes dates
	await page.goto('/profil/moi/reponses');
	await expect(page.locator('#reponses').getByLabel('Portez-vous le scapulaire de saint Michel')).toHaveValue('oui');
	await expect(page.locator('#reponses').getByLabel(/Voulez-vous la neuvaine avant l’anniversaire de votre baptême/)).toHaveValue('oui');
	await page.goto('/profil/moi/sacrements');
	await expect(page.getByLabel('Confirmation', { exact: true })).toHaveValue('1998-06-07');
	await expect(page.getByText('le 20 mai (année non dite)')).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('reprise : l’app fermée au milieu se rouvre comme chaque jour, et propose de choisir ; les cases y sont', async ({ page }) => {
	const erreurs = surveiller(page);
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await ecran(page)
		.getByRole('radio', { name: /^L’essentiel/ })
		.check();
	await bouton(page, 'Mes prières').click();
	await enVoirDAutres(page);
	await caseDe(page, /Quinze oraisons/).check();
	await expect.poll(async () => (await reponses(page))['choix:brigitte']).toBe('oui');

	await rouvrir(page);
	await expect(accueil(page)).toBeVisible({ timeout: 60_000 });
	await expect(parcours(page)).toHaveCount(0);
	await accueil(page).getByRole('button', { name: 'Choisir mes prières' }).click();
	await expect(titre(page, TEMPS)).toBeVisible();
	await expect(ecran(page).getByRole('radio', { name: /^L’essentiel/ })).toBeChecked();
	// ce qui était poussé est là d'emblée, sans rejouer
	await expect(segments(page)).toHaveCount(5);
	expect(await parcours(page).evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
	await bouton(page, 'Mes prières').click();
	await expect(ecran(page).locator('summary')).toContainText('dont 1 prise');
	await enVoirDAutres(page);
	await expect(caseDe(page, /Quinze oraisons/)).toBeChecked();
	// le temps, puis la bienvenue, puis « Plus tard » : l'accueil du jour, et la même proposition
	await bouton(page, 'Retour').click();
	await expect(titre(page, TEMPS)).toBeVisible();
	await bouton(page, 'Retour').click();
	await expect(titre(page, 'Bienvenue dans Hortus Sacrum')).toBeVisible();
	await bouton(page, 'Plus tard').click();
	await expect(accueil(page).getByRole('button', { name: 'Choisir mes prières' })).toBeVisible();
	await accueil(page).getByRole('button', { name: 'Entrer au jardin' }).click();
	await expect(ligne(page, BRIGITTE)).toBeVisible();
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});

test('« Plus tard » : les quatre prières, puis « Tout » dans le Profil tient', async ({ page }) => {
	await ouvrir(page);
	await bouton(page, 'Plus tard').click();
	await accueil(page).getByRole('button', { name: 'Entrer au jardin' }).click();
	await expect(ligne(page, CHAPELET)).toBeVisible();
	await expect.poll(() => lignes(page)).toEqual(LES_QUATRE);
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await page.locator('.laissees').getByRole('link', { name: 'Choisir mes prières' }).click();
	const prieres = page.locator('#prieres');
	await prieres.getByText('En voir d’autres').first().click({ timeout: 60_000 });
	await expect(prieres.getByRole('checkbox', { name: /Chapelet de saint Michel/ })).toBeVisible();
	await expect(prieres.getByRole('radio', { checked: true })).toHaveCount(0);
	await expect(prieres.getByRole('checkbox', { checked: true })).toHaveCount(0);
	await prieres.getByRole('radio', { name: /^Tout/ }).check();
	await expect.poll(async () => (await garde(page)).seuil).toBe('supererogatoria');
	await rouvrir(page);
	await accueil(page).getByRole('button', { name: 'Entrer au jardin' }).click({ timeout: 60_000 });
	await expect(ligne(page, BRIGITTE)).toBeVisible();
	await expect(page.locator('.laissees')).toHaveCount(0);
});

test('les quatre prières dites : « Mon année » les compte toutes, et rien de facultatif', async ({ page }) => {
	test.setTimeout(120_000);
	await ouvrir(page);
	await bouton(page, 'Plus tard').click();
	await accueil(page).getByRole('button', { name: 'Entrer au jardin' }).click();
	await expect.poll(() => lignes(page)).toEqual(LES_QUATRE);
	// les quatre, dites la veille et aujourd'hui (l'Angélus trois fois)
	await page.evaluate(
		(ids) =>
			new Promise<void>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onsuccess = () => {
					const tx = o.result.transaction('coches', 'readwrite');
					for (const date of ['2027-02-24', '2027-02-25'])
						for (const elementId of ids) tx.objectStore('coches').add({ date, elementId, heure: '09:00' });
					tx.oncomplete = () => (o.result.close(), ok());
					tx.onerror = () => non(tx.error);
				};
			}),
		[...LES_QUATRE, 'prog:angelus', 'prog:angelus']
	);
	await page.goto('/historique');
	await expect(page.locator('main')).toContainText('vous avez prié 2 jours', { timeout: 60_000 });
	await expect(page.locator('.dites li')).toHaveCount(4, { timeout: 60_000 });
	await expect(page.locator('main')).not.toContainText(/manqu/i);
});

test('utilisateur actuel : rien ne s’ouvre ; un lien discret vers « Vos réponses », qui se referme', async ({ page }) => {
	const erreurs = surveiller(page);
	await page.clock.setFixedTime(new Date(JOUR));
	// une app déjà utilisée : une prière cochée, sans compte ni réponse
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/');
	const case1 = page.locator('.liste input[type="checkbox"], .liste button[role="checkbox"]').first();
	await expect(case1).toBeVisible({ timeout: 90_000 });
	await case1.click();
	await expect
		.poll(() =>
			page.evaluate(
				() =>
					new Promise<number>((ok) => {
						const o = indexedDB.open('hebdomada');
						o.onsuccess = () => {
							const n = o.result.transaction('coches').objectStore('coches').count();
							n.onsuccess = () => (o.result.close(), ok(n.result));
						};
					})
			)
		)
		.toBeGreaterThan(0);

	const autre = await page.context().newPage();
	const erreurs2 = surveiller(autre);
	await autre.clock.setFixedTime(new Date(JOUR));
	await autre.goto('/');
	await expect(accueil(autre).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible({ timeout: 60_000 });
	await expect(parcours(autre)).toHaveCount(0);
	await expect(accueil(autre).getByRole('button', { name: 'Retrouver mes données' })).toHaveCount(0);
	// sans avoir jamais répondu, sa liste reste entière
	await expect(ligne(page, BRIGITTE)).toBeVisible();
	expect(await autre.evaluate(() => localStorage.getItem('seuil-depart'))).toBeNull();
	const lien = accueil(autre).getByRole('button', { name: 'Dites-nous ce que vous portez' });
	await expect(lien).toBeVisible();
	expect(await deborde(autre)).toBeLessThanOrEqual(0);
	await lien.click();
	await expect(autre).toHaveURL(/\/profil\/moi\/reponses$/);
	await expect(autre.getByRole('heading', { name: 'Vos réponses' })).toBeVisible();
	// ouvert une fois, le lien ne revient plus ; rien n'a été écrit
	await autre.evaluate(() => sessionStorage.clear());
	await autre.goto('/');
	await expect(accueil(autre).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible({ timeout: 60_000 });
	await expect(accueil(autre).getByRole('button', { name: 'Dites-nous ce que vous portez' })).toHaveCount(0);
	expect((await garde(autre)).profil).toBeUndefined();
	expect([...erreurs, ...erreurs2], [...erreurs, ...erreurs2].join('\n')).toEqual([]);
});

test('appareil déjà réglé : rien ne bouge, ni à l’ouverture, ni au Profil, ni en reprenant les questions ; ses réponses restent', async ({
	page
}) => {
	test.setTimeout(180_000);
	const erreurs = surveiller(page);
	await page.clock.setFixedTime(new Date(JOUR));
	await page.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await page.goto('/');
	await expect(ligne(page, CHAPELET)).toBeVisible({ timeout: 90_000 });
	// « Tout », choisi avant la coupure des petites prières, un « non » au cordon, et un parcours laissé en chemin
	const le = '2027-01-01T10:00:00.000Z';
	const avant = { 'choix:temps': 'tout', 'choix:semaine': 'non', 'cordon-saint-joseph': 'non', 'scapulaire-carmel': 'impose' };
	await page.evaluate(
		([reponses, le]) =>
			new Promise<void>((ok, non) => {
				localStorage.setItem('seuil-depart', 'quatre');
				localStorage.setItem('seuil-habituel', 'supererogatoria');
				const o = indexedDB.open('hebdomada');
				o.onsuccess = () => {
					const tx = o.result.transaction('meta', 'readwrite');
					tx.objectStore('meta').put({
						cle: 'profil-reponses',
						valeur: { date: le, vu: true, reponses: Object.fromEntries(Object.entries(reponses).map(([k, v]) => [k, { v, le }])) }
					});
					tx.oncomplete = () => (o.result.close(), ok());
					tx.onerror = () => non(tx.error);
				};
			}),
		[avant, le] as const
	);
	await page.reload();
	await expect(ligne(page, BRIGITTE)).toBeVisible({ timeout: 60_000 });
	const liste = await lignes(page);
	expect(liste).toContain('prog:salut-plaies');

	// le Profil montre ses cases, celles de derrière comprises
	await page.goto('/profil/prieres/choisir');
	const prieres = page.locator('#prieres');
	await expect(prieres.locator('summary').last()).toContainText('3, dont 3 prises', { timeout: 60_000 });
	await expect(prieres.locator('summary').first()).toContainText('12, dont 5 prises');

	// les questions reprises d'un bout à l'autre, sans rien toucher
	const suite = await page.context().newPage();
	const erreurs2 = surveiller(suite);
	await suite.clock.setFixedTime(new Date(JOUR));
	await suite.goto('/');
	await accueil(suite).getByRole('button', { name: 'Choisir mes prières' }).click({ timeout: 60_000 });
	await expect(ecran(suite).getByRole('radio', { name: /^Tout/ })).toBeChecked();
	await bouton(suite, 'Mes prières').click();
	for (const g of GROUPES) {
		await expect(titre(suite, g)).toBeVisible();
		await bouton(suite, 'Continuer').click();
	}
	await bouton(suite, 'Me parler de vous (facultatif)').click();
	await expect(caseDe(suite, 'Scapulaire brun du Mont-Carmel')).toBeChecked();
	await expect(caseDe(suite, 'Cordon de saint Joseph')).not.toBeChecked();
	// un toucher par erreur, puis l'inverse : le « non » et l'imposition reviennent
	for (const [nom, cle] of [
		['Cordon de saint Joseph', 'cordon-saint-joseph'],
		['Scapulaire brun du Mont-Carmel', 'scapulaire-carmel']
	] as const) {
		const la = await caseDe(suite, nom).isChecked();
		await caseDe(suite, nom).click();
		await expect.poll(async () => (await reponses(suite))[cle]).not.toBe(avant[cle]);
		await caseDe(suite, nom).setChecked(la);
		await expect.poll(async () => (await reponses(suite))[cle]).toBe(avant[cle]);
	}
	await bouton(suite, 'Terminer').click();
	await bouton(suite, 'Entrer au jardin').click();
	await expect(parcours(suite)).toHaveCount(0);
	expect(await reponses(suite)).toEqual(avant);
	await expect.poll(() => lignes(suite)).toEqual(liste);
	expect([...erreurs, ...erreurs2], [...erreurs, ...erreurs2].join('\n')).toEqual([]);
});

test('« J’ai déjà un compte » : les réponses reviennent, on entre sans questions ; un compte sans réponse les commence', async ({
	browser
}) => {
	test.setTimeout(300_000);
	const COURRIEL = 'essai@exemple.invalid';
	const MDP = 'jardin-clos-1';
	const serveur = new Serveur();
	const bloc = (p: Page) => p.locator('#compte');
	const connecter = async (p: Page, courriel = COURRIEL) => {
		await bloc(p).getByLabel('Adresse de courriel').fill(courriel);
		await bloc(p).getByLabel('Mot de passe', { exact: true }).fill(MDP);
		await bloc(p).getByRole('button', { name: 'Se connecter', exact: true }).click();
	};

	// premier appareil : un compte, et une réponse donnée dans le Profil
	const premier = await browser.newContext();
	await serveur.brancher(premier);
	const a = await premier.newPage();
	await a.addInitScript(() => sessionStorage.setItem('accueil-vu', '1'));
	await a.goto('/profil/application/compte');
	await bloc(a).getByRole('button', { name: 'Créer mon compte' }).click();
	await bloc(a).getByLabel('Adresse de courriel').fill(COURRIEL);
	await bloc(a).getByLabel('Mot de passe', { exact: true }).fill(MDP);
	await bloc(a).getByLabel('Mot de passe', { exact: true }).press('Enter');
	await expect(bloc(a).getByText(/^Tout est gardé/)).toBeVisible({ timeout: 60_000 });
	await a.goto('/profil/moi/reponses');
	await a.locator('#reponses').getByLabel('Portez-vous le cordon de saint Joseph').selectOption('non');
	await expect.poll(() => JSON.stringify([...serveur.docs.values()]), { timeout: 60_000 }).toContain('cordon-saint-joseph');
	// et un temps choisi au Profil : toutes ses prières, sainte Brigitte et la Flèche d'or comprises
	await a.goto('/profil/prieres/choisir');
	await a.locator('#prieres').getByRole('radio', { name: /^Tout/ }).check();
	await expect.poll(() => JSON.stringify([...serveur.docs.values()]), { timeout: 60_000 }).toContain('choix:temps');
	await premier.close();

	// l'icône supprimée puis remise : une app neuve, la bienvenue, « J'ai déjà un compte »
	const second = await browser.newContext();
	await serveur.brancher(second);
	const b = await second.newPage();
	const erreurs = surveiller(b);
	await b.goto('/');
	await bouton(b, 'J’ai déjà un compte').click({ timeout: 90_000 });
	await expect(titre(b, 'Retrouver vos données')).toBeVisible();
	await expect(bloc(b).getByLabel('Mot de passe', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
	await connecter(b);
	// les réponses reviennent : on entre aussitôt, sans questions
	await expect(parcours(b)).toHaveCount(0, { timeout: 60_000 });
	await expect(accueil(b)).toHaveCount(0);
	await expect(b.locator('.liste a.titre').first()).toBeVisible();
	expect(await reponses(b)).toEqual({ 'cordon-saint-joseph': 'non', 'choix:temps': 'tout' });
	await expect(ligne(b, BRIGITTE)).toBeVisible();
	await b.evaluate(() => sessionStorage.clear());
	await b.goto('/');
	await expect(accueil(b).getByRole('button', { name: 'Entrer au jardin' })).toBeVisible({ timeout: 60_000 });
	await expect(parcours(b)).toHaveCount(0);
	expect(erreurs, erreurs.join('\n')).toEqual([]);
	await second.close();

	// un compte sans réponse : après la connexion, les questions commencent
	serveur.comptes.set('autre@exemple.invalid', { id: 'vide', mdp: MDP });
	const troisieme = await browser.newContext();
	await serveur.brancher(troisieme);
	const c = await troisieme.newPage();
	await c.goto('/');
	await bouton(c, 'J’ai déjà un compte').click({ timeout: 90_000 });
	await connecter(c, 'autre@exemple.invalid');
	await expect(titre(c, TEMPS)).toBeVisible({ timeout: 60_000 });
	// déjà connecté : à la fin, on ne redemande pas de compte
	await bouton(c, 'Passer').click();
	await expect(titre(c, 'Votre journée')).toBeVisible();
	await expect(bouton(c, 'Garder mes choix dans un compte')).toHaveCount(0);
	await troisieme.close();
});

test('mouvement réduit : mêmes écrans, aucun déplacement', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await ecran(page).getByRole('radio', { name: /^Tout/ }).check();
	// l'arche entière et sa croix sont là, sans glissement : tout ce que « Tout » coche pour un nouveau
	await expect(segments(page)).toHaveCount(16);
	await expect(parcours(page).locator('.cle')).toHaveCSS('opacity', '1');
	await bouton(page, 'Mes prières').click();
	await enVoirDAutres(page);
	await caseDe(page, /Chapelet de saint Michel/).uncheck();
	await expect(segments(page)).toHaveCount(15);
	expect(await parcours(page).evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
	for (let i = 0; i < 3; i++) await bouton(page, 'Continuer').click();
	await bouton(page, 'Entrer au jardin').click();
	await expect(parcours(page)).toHaveCount(0, { timeout: 1000 });
});

test('le mouvement : les rameaux poussent, puis tout s’arrête ; « Entrer au jardin » laisse passer le toucher', async ({ page }) => {
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await ecran(page)
		.getByRole('radio', { name: /^Un peu plus/ })
		.check();
	// rien qui fasse recalculer la page : opacité, transformation, découpe
	const animees = await parcours(page).evaluate((e) =>
		e
			.getAnimations({ subtree: true })
			.filter((a) => !(a instanceof CSSTransition))
			.flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k)))
	);
	expect(
		animees.filter(
			(p) => !['opacity', 'transform', 'clipPath', 'strokeDashoffset', 'offset', 'easing', 'composite', 'computedOffset'].includes(p)
		)
	).toEqual([]);
	await expect
		.poll(() => parcours(page).evaluate((e) => e.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length))
		.toBe(0);
	await bouton(page, 'Garder ainsi').click();
	// l'ouverture dure moins d'une seconde : relevée image par image dans la page, et non guettée d'ici, où elle peut se manquer
	const pendant = parcours(page).evaluate(
		(e) =>
			new Promise<string[]>((ok) => {
				const vus: string[] = [];
				const voir = () => {
					if (!e.isConnected) return ok(vus);
					vus.push(getComputedStyle(e).pointerEvents);
					requestAnimationFrame(voir);
				};
				voir();
			})
	);
	await bouton(page, 'Entrer au jardin').click();
	// pendant que l'arche s'ouvre, la liste est dessous et répond déjà
	expect((await pendant).at(-1)).toBe('none');
	await expect(page.locator('html')).not.toHaveClass(/accueil-ouvert/);
	await expect(parcours(page)).toHaveCount(0);
	await expect(page).toHaveURL(/\/$/);
	await expect(titre(page, 'Bienvenue dans Hortus Sacrum')).toHaveCount(0);
});

test.describe('iPhone, dans Safari', () => {
	test.use({
		viewport: { width: 320, height: 568 },
		userAgent:
			'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
	});
	test('petit écran : conseil d’installer d’abord ; rien ne déborde, les gestes restent sous le pouce', async ({ page }) => {
		await ouvrir(page);
		await expect(ecran(page).getByText('Sur iPhone, ajoutez d’abord l’app à l’écran d’accueil')).toBeVisible();
		expect(await deborde(page)).toBeLessThanOrEqual(0);
		const auDessusDeLaBarre = async (quoi: ReturnType<typeof ecran>) => {
			const barre = () => parcours(page).locator('.bas').boundingBox();
			await expect.poll(async () => (await barre())!.y - ((b) => b!.y + b!.height)(await quoi.boundingBox())).toBeGreaterThanOrEqual(0);
		};
		await auDessusDeLaBarre(ecran(page).locator('.iphone'));
		await bouton(page, 'Continuer quand même').click();
		await expect(titre(page, TEMPS)).toBeVisible();
		await auDessusDeLaBarre(ecran(page).locator('.option').last());
		await expect(bouton(page, 'Passer')).toBeInViewport({ ratio: 1 });
		await ecran(page).getByRole('radio', { name: /^Tout/ }).check();
		await expect(bouton(page, 'Mes prières')).toBeInViewport({ ratio: 1 });
		expect(await deborde(page)).toBeLessThanOrEqual(0);
		await bouton(page, 'Mes prières').click();
		for (const g of GROUPES) {
			await expect(titre(page, g)).toBeVisible();
			expect(await deborde(page)).toBeLessThanOrEqual(0);
			// la dernière case se touche au-dessus de la barre, même dépliée
			if (await ecran(page).getByText('En voir d’autres').count()) await enVoirDAutres(page);
			expect(await deborde(page)).toBeLessThanOrEqual(0);
			const derniere = ecran(page).locator('.option').last();
			await derniere.scrollIntoViewIfNeeded();
			await derniere.click({ trial: true });
			await expect(bouton(page, 'Continuer')).toBeInViewport({ ratio: 1 });
			await bouton(page, 'Continuer').click();
		}
		await bouton(page, 'Me parler de vous (facultatif)').click();
		await expect(titre(page, QUESTIONS[0])).toBeVisible();
		expect(await deborde(page)).toBeLessThanOrEqual(0);
		await bouton(page, 'Passer').click();
		await expect(titre(page, QUESTIONS[1])).toBeVisible();
		// les champs de date : 16 px au moins, sinon Safari agrandit la page
		await bouton(page, 'Passer').click();
		const jour = ecran(page).getByRole('group', { name: 'Date de votre baptême' }).getByLabel('Jour');
		expect(parseFloat(await jour.evaluate((e) => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(16);
		await expect(jour).toHaveAttribute('inputmode', 'numeric');
		expect(await deborde(page)).toBeLessThanOrEqual(0);
		await expect(bouton(page, 'Passer')).toBeInViewport({ ratio: 1 });
	});
});

test('une prière ajoutée, et elle seule : dans sa page, sans ligne de plus ; changer de temps la garde, décocher l’ôte', async ({
	page
}) => {
	const erreurs = surveiller(page);
	await ouvrir(page);
	await bouton(page, 'Commencer').click();
	await ecran(page)
		.getByRole('radio', { name: /^L’essentiel/ })
		.check();
	await bouton(page, 'Mes prières').click();
	const avant = await duree(page).innerText();
	await expect(ecran(page).getByRole('checkbox', { checked: true })).toHaveCount(0);
	await caseDe(page, /Pour vos défunts/).check();
	await expect(duree(page)).not.toHaveText(avant);
	await bouton(page, 'Continuer').click();
	await caseDe(page, /chemin de la Croix/).check();
	await bouton(page, 'Continuer').click();
	await bouton(page, 'Continuer').click();
	await expect(ecran(page).getByText('Au milieu des quatre : Pour vos défunts.')).toBeVisible();
	await bouton(page, 'Entrer au jardin').click();
	// un jeudi : le chemin de la Croix n'est que du vendredi
	await expect(ligne(page, CHAPELET)).toBeVisible();
	expect(await lignes(page)).toEqual(LES_QUATRE);
	await page.goto('/pratique/prog%3Apriere-du-soir');
	await expect(
		page
			.getByText('De profúndis', { exact: false })
			.or(page.getByText('De profundis', { exact: false }))
			.first()
	).toBeAttached({
		timeout: 60_000
	});
	// « Régler le programme » la montre ; les autres n'y paraissent pas
	await page.goto('/programme');
	await expect(page.getByText('Pour vos défunts', { exact: true })).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Pour un malade', { exact: true })).toHaveCount(0);
	await page.goto('/profil/prieres/choisir');
	const prieres = page.locator('#prieres');
	await prieres.getByRole('radio', { name: /^Un peu plus/ }).check({ timeout: 60_000 });
	await expect(prieres.getByRole('checkbox', { name: /Pour vos défunts/ })).toBeChecked();
	await prieres.getByRole('checkbox', { name: /Pour vos défunts/ }).uncheck();
	await expect.poll(async () => (await reponses(page))['choix:defunts']).toBeUndefined();
	expect((await reponses(page))['choix:chemin-de-croix']).toBe('oui');
	expect(erreurs, erreurs.join('\n')).toEqual([]);
});
