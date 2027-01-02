// Pratiques ajustées (décisions du 25 déc. 2026) : le salut des plaies cinq fois par jour ; les dates corrigées du plan
// arrivent sur un appareil déjà installé, sans toucher à ce que l'utilisateur a modifié. Depuis le 28 déc. : les premiers
// vendredis et samedis continuent après la série comptée.
import { expect, test, type Page } from '@playwright/test';

test('salut des plaies : cinq récitations, comptées une à une', async ({ page }) => {
	const adresse = '/pratique/' + encodeURIComponent('prog:salut-plaies') + '?date=2027-01-12';
	await page.goto(adresse);
	await expect(page.getByText('5 fois par jour', { exact: true })).toBeVisible();
	await expect(page.getByText('pour ces roses du divin amour')).toBeVisible();
	for (let k = 0; k < 4; k++) {
		await expect(page.getByText(`Récitations faites : ${k} sur 5`)).toBeVisible();
		await page.getByRole('checkbox', { name: /Salut à toutes les plaies.*: fait/ }).click();
	}
	await expect(page.getByText('Récitations faites : 4 sur 5')).toBeVisible();
	await page.goto('/?date=2027-01-12');
	const ligne = page.locator('[id="ligne-prog:salut-plaies"]');
	await expect(ligne).not.toHaveClass(/fini/);
	await ligne.getByRole('button', { name: /^4 sur 5/ }).click();
	await expect(ligne).toHaveClass(/fini/);
});

test('Angélus : après une récitation, la page dit qu’elle est notée et l’heure de la suivante', async ({ page }) => {
	await page.goto('/pratique/' + encodeURIComponent('prog:angelus') + '?date=2027-01-12');
	const coche = page.getByRole('checkbox', { name: 'Angélus : fait' });
	await expect(page.getByText('Récitations faites : 0 sur 3')).toBeVisible();
	await expect(page.getByText('C’est noté.', { exact: false })).toHaveCount(0);
	await coche.click();
	await expect(page.getByText('C’est noté. La suivante : 12:00')).toBeVisible();
	await coche.click();
	await expect(page.getByText('C’est noté. La suivante : 18:00')).toBeVisible();
	await coche.click();
	await expect(page).toHaveURL(/#ligne-prog:angelus$/);
	// rien n'est encore fait ailleurs : une journée neuve compte « 0 min », non « < 1 min »
	await page.goto('/?date=2027-01-13');
	await page.getByText('Bilan du jour').click();
	await expect(page.locator('.temps .chiffres-alignes')).toHaveText(/^0 min \/ /);
});

test('« Marquer comme fait » : toute la ligne répond, au doigt comme au clavier, et une seule fois', async ({ page }) => {
	const angelus = '/pratique/' + encodeURIComponent('prog:angelus') + '?date=2027-01-12';
	await page.goto(angelus);
	const ligne = page.locator('.fait label');
	const compte = (f: number) => expect(page.getByText(`Récitations faites : ${f} sur 3`)).toBeVisible();
	await compte(0);
	// l'étiquette garde le texte courant, non les petites capitales des formulaires
	await expect(ligne.locator('> span')).toHaveCSS('font-variant-caps', 'normal');
	const cadre = (await ligne.boundingBox())!;
	expect(cadre.height).toBeGreaterThanOrEqual(48);
	// le bout de la ligne, loin de la case, puis le texte, puis la case au clavier : un toucher, une récitation
	await ligne.click({ position: { x: cadre.width - 6, y: cadre.height - 4 } });
	await compte(1);
	await page.getByRole('checkbox', { name: 'Angélus : fait' }).focus();
	await page.keyboard.press('Space');
	await compte(2);
	await page.getByText('Récitations faites : 2 sur 3').click();
	await expect(page).toHaveURL(/#ligne-prog:angelus$/);
	await page.goto('/pratique/' + encodeURIComponent('prog:priere-du-matin') + '?date=2027-01-12');
	await page.getByText('Marquer comme fait').click();
	await expect(page).toHaveURL(/#ligne-prog:priere-du-matin$/);
	await expect(page.locator('[id="ligne-prog:priere-du-matin"]')).toHaveClass(/fini/);
});

/** Remet l'ancienne règle des samedis de la Merci et de la neuvaine à saint Joseph, comme avant la mise à jour. */
const remettreAnciennesDates = (page: Page, modifiee: boolean) =>
	page.evaluate(async (modifiee) => {
		const db = await new Promise<IDBDatabase>((ok, non) => {
			const r = indexedDB.open('hebdomada');
			r.onsuccess = () => ok(r.result);
			r.onerror = () => non(r.error);
		});
		const t = db.transaction(['pratiques', 'meta'], 'readwrite');
		const table = t.objectStore('pratiques');
		const lire = (id: string) =>
			new Promise<Record<string, unknown>>((ok) => {
				const r = table.get(id);
				r.onsuccess = () => ok(r.result);
			});
		const merci = await lire('plan:2026:sept-samedis-de-n-d-de-la-merci');
		merci.regle = { genre: 'consecutifs', nombre: 7, jourSemaine: 6, debut: '2027-07-31' };
		if (modifiee) merci.modifieLe = '2026-12-01T00:00:00.000Z';
		table.put(merci);
		const joseph = await lire('plan:neuvaine-a-s-joseph');
		joseph.regle = { genre: 'avant_fete', nombre: 9, jourSemaine: null, mois: 3, jour: 19 };
		table.put(joseph);
		// premiers vendredis : la règle d'avant le 28 déc., sans les mois qui suivent la série comptée
		const vendredi = await lire('plan:2026:premier-vendredi-du-mois');
		vendredi.regle = { genre: 'mensuel', rang: 1, jourSemaine: 5, nombre: 9, debut: '2026-12-04' };
		table.put(vendredi);
		t.objectStore('meta').delete('plan-dates-2026-12-28');
		await new Promise((ok) => (t.oncomplete = ok));
		db.close();
	}, modifiee);

for (const modifiee of [false, true])
	test(`dates du plan déjà importé : ${modifiee ? 'une pratique modifiée garde les siennes' : 'corrigées au lancement'}`, async ({
		page
	}) => {
		await page.clock.setFixedTime(new Date('2026-12-26T09:00:00'));
		await page.goto('/devotions');
		// « Toutes les dévotions », repliée : la règle se lit sans l'ouvrir
		const merci = page.locator(`.toutes a[href="/devotions/${encodeURIComponent('plan:2026:sept-samedis-de-n-d-de-la-merci')}"]`);
		await expect(merci).toContainText('à partir du 7 août 2027');
		const vendredi = page.locator(`.toutes a[href="/devotions/${encodeURIComponent('plan:2026:premier-vendredi-du-mois')}"]`);
		await expect(vendredi).toContainText('puis chaque mois jusqu’en novembre 2027');
		await remettreAnciennesDates(page, modifiee);
		await page.reload();
		await expect(vendredi).toContainText('9 mois de suite à partir de décembre 2026, puis chaque mois jusqu’en novembre 2027');
		await expect(page.locator(`.toutes a[href="/devotions/${encodeURIComponent('plan:neuvaine-a-s-joseph')}"]`)).toContainText(
			'les années paires'
		);
		await expect(merci).toContainText(modifiee ? 'à partir du 31 juillet 2027' : 'à partir du 7 août 2027');
	});

test('premiers vendredis et samedis : encore là après la série comptée (28 déc. 2026)', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-28T09:00:00'));
	// 3 septembre 2027 : dixième premier vendredi du plan, sans compteur
	await page.goto('/?date=2027-09-03');
	const ligne = page.locator('[id="ligne-plan:2026:premier-vendredi-du-mois"]');
	// premier lancement : la base se remplit et le plan s'importe avant que la ligne paraisse
	await expect(ligne).toContainText('Neuf premiers vendredis du mois', { timeout: 20_000 });
	await expect(ligne).not.toContainText('/9');
	// 1er mai 2027 : sixième premier samedi, sa ligne à lui, sans compteur
	await page.goto('/?date=2027-05-01');
	const samedi = page.locator('[id="ligne-plan:2026:premier-samedi-du-mois"]');
	await expect(samedi).toContainText('Cinq premiers samedis du mois');
	await expect(samedi).not.toContainText('/5');
	// 2 janvier 2027 : le deuxième, et sa page s'ouvre sur la demande de Notre-Dame
	await page.goto('/?date=2027-01-02');
	await expect(samedi).toContainText('Cinq premiers samedis du mois — 2/5');
	await samedi.getByRole('link').first().click();
	await expect(page.locator('main')).toContainText('un quart d’heure de méditation sur les mystères du Rosaire');
	await expect(page.locator('main')).toContainText('Toi, du moins, tâche de me consoler');
	// ses prières : réparation, consécration, et le quart d'heure replié sous son titre
	await expect(page.getByText('tant de langues impies et blasphématrices')).toBeVisible();
	await expect(page.getByText('Prosterné devant vous, Cœur sacré de la Mère de miséricorde')).toBeVisible();
	const quart = page.getByText("on contemple comment la Sainte Vierge reçut de l'archange Gabriel");
	await expect(quart).toBeHidden();
	await page.locator('summary', { hasText: 'Le quart d’heure' }).click();
	await expect(quart).toBeVisible();
});

/** Remet les roues de litanies d'avant le 31 déc. : quatre le vendredi ; celle du samedi retouchée, sans la roue nouvelle. */
const remettreAnciennesRoues = (page: Page, retouchee: boolean) =>
	page.evaluate(async (retouchee) => {
		const db = await new Promise<IDBDatabase>((ok, non) => {
			const r = indexedDB.open('hebdomada');
			r.onsuccess = () => ok(r.result);
			r.onerror = () => non(r.error);
		});
		const t = db.transaction(['pratiques', 'meta'], 'readwrite');
		const table = t.objectStore('pratiques');
		const lire = <T>(o: IDBObjectStore, id: string) =>
			new Promise<T>((ok) => {
				const r = o.get(id);
				r.onsuccess = () => ok(r.result);
			});
		const avec = (r: Record<string, unknown>, textes: string[]) => ({
			...r,
			textes,
			elements: textes.map((texte) => ({ fr: texte, texte }))
		});
		const roue = await lire<Record<string, unknown>>(table, 'roue:litanies-5');
		const anciennes = [
			'beringer:litanies-sacre-coeur',
			'jardin:litanies-de-notre-dame-des-sept-douleurs',
			'lefebvre1870:litanies-de-la-passion',
			'lefebvre1870:litanies-notre-dame-des-sept-douleurs'
		];
		const livree = avec(JSON.parse(roue.original as string), anciennes);
		table.put({ ...avec(roue, anciennes), original: JSON.stringify(livree), ...(retouchee && { notes: 'à moi' }) });
		// l'ancienne roue du samedi, retouchée par l'utilisateur : elle ne doit pas revenir dans le chapelet
		table.put({ ...avec(roue, ['beringer:litanies-saint-joseph']), id: 'roue:litanies-6', titre: 'Litanies du samedi' });
		table.delete('roue:litanies-samedi');
		const meta = t.objectStore('meta');
		const livrees = await lire<{ cle: string; valeur: string[] }>(meta, 'roues-litanies');
		meta.put({ ...livrees, valeur: [...livrees.valeur.filter((x) => x !== 'roue:litanies-samedi'), 'roue:litanies-6'] });
		await new Promise((ok) => (t.oncomplete = ok));
		db.close();
	}, retouchee);

for (const retouchee of [false, true])
	test(`litanies, appareil déjà installé : ${retouchee ? 'une roue retouchée reste la sienne' : 'les roues livrées suivent'}`, async ({
		page
	}) => {
		const chapelet = (date: string) => page.goto('/pratique/' + encodeURIComponent('prog:chapelet') + `?date=${date}`);
		const litanies = (titre: string) => page.getByText(titre, { exact: true }).first();
		await chapelet('2027-01-22');
		await expect(litanies('Litanies de la Passion de Notre-Seigneur Jésus-Christ')).toBeVisible({ timeout: 60_000 });
		await remettreAnciennesRoues(page, retouchee);
		await page.reload();
		await expect(
			litanies(
				retouchee
					? 'Litanies de Notre-Dame des Sept Douleurs (attribuées à Pie VII)'
					: 'Litanies de la Passion de Notre-Seigneur Jésus-Christ'
			)
		).toBeVisible({ timeout: 60_000 });
		await chapelet('2027-01-23');
		await expect(litanies('Litanies de Notre-Dame des Sept Douleurs (attribuées à Pie VII)')).toBeVisible({ timeout: 60_000 });
		await expect(litanies('Litanies de saint Joseph')).toHaveCount(0);
	});

test('litanies et Chaignon, appareil déjà installé : réglages, corrections et historique intacts', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2027-01-22T09:00:00'));
	await page.goto('/meditation?date=2027-01-22');
	await expect(page.getByRole('group', { name: 'Méditations de ce jour' }).getByRole('button').first()).toBeVisible({ timeout: 60_000 });
	// une méditation de Chaignon corrigée, une ligne réglée, une prière faite : par l'app elle-même ou dans ses tables
	await remettreAnciennesRoues(page, true);
	/** Tout ce que l'appareil garde de l'utilisateur ; `poser` y met d'abord ses réglages et son historique. */
	const aLUtilisateur = (poser: boolean) =>
		page.evaluate(async (poser) => {
			const db = await new Promise<IDBDatabase>((ok, non) => {
				const r = indexedDB.open('hebdomada');
				r.onsuccess = () => ok(r.result);
				r.onerror = () => non(r.error);
			});
			const noms = ['programme', 'meditations', 'coches', 'faits', 'meta', 'pratiques'];
			const t = db.transaction(noms, 'readwrite');
			if (poser) {
				const le = '2026-12-20T08:00:00.000Z';
				t.objectStore('programme').put({ id: 'prog:chapelet', heures: ['16:45'], rang: 'optionnel', modifieLe: le });
				t.objectStore('meditations').put({
					id: 'surcharge:chaignon:0',
					recueilId: 'chaignon',
					rang: 0,
					titre: 'Mon titre',
					corps: 'Ma correction.',
					creeLe: le,
					modifieLe: le
				});
				for (const date of ['2026-12-18', '2026-12-19']) {
					t.objectStore('coches').put({ date, elementId: 'prog:chapelet', rang: 0, horodatage: le });
					t.objectStore('faits').put({ pratiqueId: 'prog:chapelet', date, horodatage: le });
				}
				t.objectStore('meta').put({ cle: 'recueils-masques', valeur: ['mois-precieux-sang'] });
			}
			const lire = (nom: string) =>
				new Promise<Record<string, unknown>[]>((ok) => {
					const r = t.objectStore(nom).getAll();
					r.onsuccess = () => ok(r.result);
				});
			const [programme, meditations, coches, faits, meta, pratiques] = await Promise.all(noms.map(lire));
			db.close();
			return {
				programme,
				meditations,
				coches,
				faits,
				masques: meta.filter((m) => m.cle === 'recueils-masques'),
				roues: pratiques.filter((p) => ['roue:litanies-5', 'roue:litanies-6'].includes(p.id as string))
			};
		}, poser);
	const avant = await aLUtilisateur(true);
	expect(avant.coches).toHaveLength(2);
	await page.goto('/pratique/' + encodeURIComponent('prog:chapelet') + '?date=2027-01-23');
	// la mise à jour : la roue nouvelle du samedi est livrée, et la journée la suit
	await expect(page.getByText('Litanies de Notre-Dame des Sept Douleurs (attribuées à Pie VII)', { exact: true }).first()).toBeVisible({
		timeout: 60_000
	});
	expect(await aLUtilisateur(false)).toEqual(avant);
	// la première du parcours garde sa correction ; en juillet, le livre masqué reste masqué
	await page.goto('/meditation?date=2027-01-14');
	const choix = page.getByRole('group', { name: 'Méditations de ce jour' }).getByRole('button');
	await expect(choix.first()).toHaveText('Chaignon · Mon titre', { timeout: 60_000 });
	await page.goto('/meditation?date=2027-07-30');
	await expect(choix.last()).toContainText('Chaignon', { timeout: 60_000 });
	await expect(choix.filter({ hasText: 'Précieux Sang' })).toHaveCount(0);
});

test('au-delà du calendrier livré : aucune méditation du parcours, et la journée le dit', async ({ page }) => {
	const erreurs: string[] = [];
	page.on('pageerror', (e) => erreurs.push(e.message));
	await page.goto('/meditation?date=2031-11-29');
	await expect(page.getByRole('heading', { level: 1 })).not.toBeEmpty({ timeout: 60_000 });
	await page.goto('/meditation?date=2031-12-02');
	await expect(page.locator('main')).toContainText('2 décembre', { timeout: 60_000 });
	await expect(page.getByText('Chaignon ·')).toHaveCount(0);
	await page.goto('/?date=2031-12-02');
	await expect(page.getByText('Ce jour n’y est pas.')).toBeVisible({ timeout: 60_000 });
	expect(erreurs).toEqual([]);
});
