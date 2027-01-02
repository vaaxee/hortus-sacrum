// « Vos réponses » dans le Profil (docs/conception/PREMIERE_OUVERTURE.md, lots 1 et 2) : rien n'est renseigné d'avance,
// un « non » retire la ligne à partir du jour de la réponse, et tout s'efface d'un geste ; à côté, « Choisir mes prières »
// règle le temps et les cases. Téléphone, en clair et en sombre selon le projet.
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

const ligne = (page: Page, id: string) => page.locator(`a[href*="${encodeURIComponent(id)}"]`).first();
const deborde = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const CORDON = 'prog:cordon-gloria';
const PURETE = 'prog:purete-saint-joseph';
const SUPPLIQUE = 'prog:supplique-medaille-miraculeuse';
const COURONNE = 'prog:petite-couronne';
const BRIGITTE = 'prog:brigitte';
// un samedi 27 : le cordon (pas un mercredi) et la supplique sont là pour tous
const LE_27 = '/?date=2027-02-27';
// l'horloge est arrêtée avant ce 27 : une réponse vaut à partir de son jour, et l'essai donne le même résultat chaque jour
const MAINTENANT = '2027-01-14T10:00:00+01:00';
const LA_SEMAINE_PASSEE = '/?date=2027-01-07';

/**
 * Une réponse, lue dans la base hors de Dexie. Une case cochée à l'écran ne prouve pas que l'écriture est finie : quitter la
 * page avant perdait la réponse, et l'essai échouait de temps en temps. On attend donc ce qui est écrit.
 */
const reponseEcrite = (page: Page, cle: string) =>
	page.evaluate(
		(c) =>
			new Promise<string | null>((ok, non) => {
				const o = indexedDB.open('hebdomada');
				o.onerror = () => non(o.error);
				o.onsuccess = () => {
					const q = o.result.transaction('meta', 'readonly').objectStore('meta').get('profil-reponses');
					q.onerror = () => (o.result.close(), non(q.error));
					q.onsuccess = () => (o.result.close(), ok(q.result?.valeur?.reponses?.[c]?.v || null));
				};
			}),
		cle
	);

test('« Vos réponses » : non renseigné d’abord, un « non » retire la ligne, le temps et les cases règlent la journée', async ({
	page
}, info) => {
	test.setTimeout(240_000);
	await page.clock.setFixedTime(new Date(MAINTENANT));
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') erreurs.push(`console : ${m.text()}`);
	});
	const capture = async (nom: string) => {
		if (!process.env.CAPTURES) return;
		const section = page.locator('#reponses');
		await section.scrollIntoViewIfNeeded();
		await section.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-${nom}.png` });
	};
	const attendre = () => expect(ligne(page, 'prog:chapelet')).toBeVisible({ timeout: 60_000 });

	// sans réponse : la journée de tous
	await page.goto(LE_27);
	await attendre();
	await expect(ligne(page, CORDON)).toBeVisible();
	await expect(ligne(page, SUPPLIQUE)).toBeVisible();
	await expect(ligne(page, COURONNE)).toBeVisible();
	await expect(ligne(page, PURETE)).toHaveCount(0);

	await page.goto('/profil/moi/reponses');
	const section = page.locator('#reponses');
	await expect(section.getByRole('heading', { name: 'Vos réponses' })).toBeVisible();
	const questions = [
		'Portez-vous le scapulaire brun du Mont-Carmel',
		'Portez-vous la médaille miraculeuse',
		'Portez-vous le scapulaire de saint Michel',
		'Portez-vous le cordon de saint Joseph'
	];
	for (const q of questions) await expect(section.getByLabel(q)).toHaveValue('');
	await expect(section.getByRole('button', { name: 'Effacer mes réponses' })).toHaveCount(0);
	await capture('vide');

	// scapulaire brun : la sous-question ne paraît que pour un scapulaire imposé ; aucune ligne de plus, une invocation au chapelet
	await expect(section.getByLabel(/petit Office de la sainte Vierge/)).toHaveCount(0);
	await section.getByLabel(questions[0]).selectOption('impose');
	await section.getByLabel(/petit Office de la sainte Vierge/).selectOption('non');
	await expect(section.getByText('Le chapelet seul ne le remplace pas.')).toBeVisible();
	await expect(
		section.getByText('À la fin du chapelet, avant les litanies, une invocation s’ajoute, une fois', { exact: false })
	).toBeVisible();
	await expect(
		section.getByText('Le 16 juillet, jour de Notre-Dame du Mont-Carmel, la prière de saint Simon Stock', { exact: false })
	).toBeVisible();
	await section.getByLabel(questions[2]).selectOption('oui');
	await expect(section.getByText('une courte prière à saint Michel s’ajoute', { exact: false })).toBeVisible();
	await expect(section.getByText('Rien ne change encore', { exact: false })).toHaveCount(0);
	await section.getByLabel(questions[1]).selectOption('non');
	await expect(section.getByText('La supplique du 27 et son rappel de 17 h 30 ne vous sont plus proposés.')).toBeVisible();
	await section.getByLabel(questions[3]).selectOption('non');
	await expect(section.getByText('une courte prière pour la pureté prend leur place.', { exact: false })).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	await capture('reponses');

	await page.goto(LE_27);
	await attendre();
	await expect(ligne(page, CORDON)).toHaveCount(0);
	await expect(ligne(page, SUPPLIQUE)).toHaveCount(0);
	await expect(ligne(page, PURETE)).toBeVisible();
	await expect(ligne(page, COURONNE)).toBeVisible();
	await page.goto(`/pratique/${encodeURIComponent(PURETE)}?date=2027-02-27`);
	await expect(page.getByRole('heading', { name: 'À saint Joseph, pour la pureté' }).first()).toBeVisible({ timeout: 60_000 });
	expect(await deborde(page)).toBeLessThanOrEqual(0);

	// lot 3 : l'invocation à la Reine du Carmel à la fin du chapelet, la courte prière à saint Michel à la fin du soir
	await page.goto(`/pratique/${encodeURIComponent('prog:chapelet')}?date=2027-02-27`);
	const regina = page.getByText('Regina decor Carmeli, ora pro nobis.', { exact: true });
	await expect(regina).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Reine, parure du Carmel, priez pour nous.', { exact: true })).toBeVisible();
	await expect(page.getByText('À Notre-Dame du Mont-Carmel').first()).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) {
		await regina.scrollIntoViewIfNeeded();
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-chapelet-carmel.png` });
	}
	// le Flos Carmeli, le 16 juillet seulement, à la fin de la prière du matin : latin du missel des Carmes, puis le français
	await page.goto(`/pratique/${encodeURIComponent('prog:priere-du-matin')}?date=2027-07-16`);
	const flos = page.getByText('Fleur du Carmel, Vigne fleurie, Splendeur du Ciel', { exact: false });
	// le latin d'abord ; le français se déplie sous le bouton de cette prière
	await expect(page.getByText('Da privilégia', { exact: false })).toBeVisible({ timeout: 60_000 });
	await expect(flos).toBeHidden();
	await page.locator('button.langue[data-langue="carmes1953:flos-carmeli"]').click();
	await expect(flos).toBeVisible();
	await expect(page.getByRole('heading', { name: 'À Notre-Dame du Mont-Carmel' })).toBeVisible();
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) {
		await flos.scrollIntoViewIfNeeded();
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-matin-flos-carmeli.png` });
	}
	await page.goto(`/pratique/${encodeURIComponent('prog:priere-du-matin')}?date=2027-07-15`);
	await expect(page.getByText('Formons la résolution', { exact: false }).first()).toBeAttached({ timeout: 60_000 });
	await expect(page.getByText('Fleur du Carmel, Vigne fleurie', { exact: false })).toHaveCount(0);
	await page.goto(`/pratique/${encodeURIComponent('prog:priere-du-soir')}?date=2027-02-27`);
	const michel = page.getByText('Saint Michel archange, de votre lumière, éclairez-nous', { exact: false });
	await expect(michel).toBeVisible({ timeout: 60_000 });
	expect(await deborde(page)).toBeLessThanOrEqual(0);
	if (process.env.CAPTURES) {
		await michel.scrollIntoViewIfNeeded();
		await page.screenshot({ path: `${process.env.CAPTURES}/${info.project.name}-soir-saint-michel.png` });
	}

	// une réponse ne vaut qu'à partir de son jour : la semaine passée garde sa journée (un jeudi : le cordon y est)
	await page.goto(LA_SEMAINE_PASSEE);
	await attendre();
	await expect(ligne(page, CORDON)).toBeVisible();
	await expect(ligne(page, PURETE)).toHaveCount(0);

	// les réponses sont gardées ; « Régler le programme » dit ce qui en dépend
	await page.goto('/programme');
	await expect(page.getByRole('link', { name: 'vos réponses' }).first()).toBeVisible({ timeout: 60_000 });
	await page.goto('/profil/moi/reponses');
	await expect(section.getByLabel(questions[3])).toHaveValue('non');
	await expect(section.getByLabel(questions[0])).toHaveValue('impose');

	// le temps et les prières ont leur page (l'ancien lien « ?temps » y mène) : l'essentiel, et la petite couronne
	await page.goto('/profil/moi/reponses?temps');
	await expect(page).toHaveURL(/\/profil\/prieres\/choisir$/);
	const prieres = page.locator('#prieres');
	await expect(prieres.locator('.niveaux small').first()).toBeVisible({ timeout: 60_000 });
	await expect(prieres.getByRole('radio', { checked: true })).toHaveCount(0);
	await prieres.getByText('En voir d’autres').first().click();
	await expect(prieres.getByRole('checkbox', { name: /Petite couronne/ })).toBeChecked();
	await prieres.getByRole('radio', { name: /^L’essentiel/ }).check();
	await expect(prieres.getByRole('checkbox', { name: /Petite couronne/ })).not.toBeChecked();
	await prieres.getByRole('checkbox', { name: /Petite couronne/ }).check();
	await expect.poll(() => reponseEcrite(page, 'choix:petite-couronne')).toBe('oui');
	await capture('temps');
	await page.goto(LE_27);
	await attendre();
	await expect(ligne(page, COURONNE)).toBeVisible();
	await expect(ligne(page, BRIGITTE)).toHaveCount(0);
	await expect(ligne(page, PURETE)).toHaveCount(0);

	// « Effacer mes réponses » ne touche ni au temps ni aux prières cochées
	await page.goto('/profil/moi/reponses');
	await section.getByRole('button', { name: 'Effacer mes réponses' }).click();
	await section.getByRole('button', { name: 'Effacer', exact: true }).click();
	// la question se ferme quand tout est effacé dans la base, et pas avant
	await expect(section.getByRole('button', { name: 'Effacer', exact: true })).toHaveCount(0);
	await expect.poll(() => reponseEcrite(page, 'cordon-saint-joseph')).toBeNull();
	expect(await reponseEcrite(page, 'choix:petite-couronne')).toBe('oui');
	for (const q of questions) await expect(section.getByLabel(q)).toHaveValue('');
	await page.goto('/profil/prieres/choisir');
	await expect(prieres.getByRole('radio', { name: /^L’essentiel/ })).toBeChecked({ timeout: 60_000 });
	// « Tout » : la journée de tous revient
	await prieres.getByRole('radio', { name: /^Tout/ }).check();
	await expect.poll(() => reponseEcrite(page, 'choix:petite-couronne')).toBeNull();
	await page.goto(LE_27);
	await attendre();
	await expect(ligne(page, CORDON)).toBeVisible();
	await expect(ligne(page, SUPPLIQUE)).toBeVisible();
	await expect(ligne(page, BRIGITTE)).toBeVisible();
	await expect(ligne(page, PURETE)).toHaveCount(0);
	await page.goto(`/pratique/${encodeURIComponent('prog:chapelet')}?date=2027-02-27`);
	await expect(page.getByText('Litanies du jour').locator('visible=true').first()).toBeVisible({ timeout: 60_000 });
	await expect(page.getByText('Regina decor Carmeli, ora pro nobis.', { exact: true })).toHaveCount(0);
	await page.goto(`/pratique/${encodeURIComponent('prog:priere-du-matin')}?date=2027-07-16`);
	await expect(page.getByText('Formons la résolution', { exact: false }).first()).toBeAttached({ timeout: 60_000 });
	await expect(page.getByText('Fleur du Carmel, Vigne fleurie', { exact: false })).toHaveCount(0);
	expect(erreurs).toEqual([]);
});
