// Livraison des textes sourcés (seed.ts › amorcerSources, reviser) : au premier lancement, chaque pièce de
// data/prieres/sources.json est livrée une fois ; une correction livrée (`revision`) remplace un texte que l'utilisateur
// n'a pas touché, jamais un texte qu'il a modifié. Lit et écrit directement la base IndexedDB de l'app.
import { expect, test, type Page } from '@playwright/test';

type Piece = { id: string; corps: string; revision?: number };

/** Exécute `corps` dans la page avec la base « hebdomada » ouverte (IndexedDB brut, sans Dexie). */
function base<T>(page: Page, corps: string, arg?: unknown): Promise<T> {
	return page.evaluate(
		async ({ corps, arg }) => {
			// ne jamais ouvrir (donc créer, vide) la base avant l'app : elle ne pourrait plus la mettre en place
			if (!(await indexedDB.databases()).some((d) => d.name === 'hebdomada' && (d.version ?? 0) > 1)) return null;
			const db: IDBDatabase = await new Promise((ok, ko) => {
				const r = indexedDB.open('hebdomada');
				r.onsuccess = () => ok(r.result);
				r.onerror = () => ko(r.error);
			});
			const req = <R>(r: IDBRequest<R>) =>
				new Promise<R>((ok, ko) => ((r.onsuccess = () => ok(r.result)), (r.onerror = () => ko(r.error))));
			const fn = new Function('db', 'req', 'arg', `return (async () => { ${corps} })()`);
			try {
				return await fn(db, req, arg);
			} finally {
				db.close();
			}
		},
		{ corps, arg }
	) as Promise<T>;
}

const LIVRES = `const m = await req(db.transaction('meta').objectStore('meta').get('sources')); return m ? m.valeur.length : 0;`;

test('les textes sourcés sont livrés une fois, et une révision épargne le texte modifié', async ({ page }) => {
	test.setTimeout(120_000);
	const lire = async <T>(f: string) => (await (await page.request.get(`/data/prieres/${f}.json`)).json()) as T;
	const { lot } = await lire<{ lot: Record<string, string> }>('sources-manifeste');
	const lots = [...new Set(Object.values(lot))];
	const pieces = (await Promise.all(lots.map((n) => lire<{ pieces: Piece[] }>(`textes/${n}`)))).flatMap((l) => l.pieces);
	expect(pieces).toHaveLength(Object.keys(lot).length);
	const revises = pieces.filter((p) => (p.revision ?? 0) >= 2).slice(0, 2);
	expect(revises).toHaveLength(2);
	const [touche, intact] = revises;

	// la page ne s'affiche qu'une fois amorcer() achevé (+layout.svelte › pret) : avant, l'app écrit encore dans la base
	// (meta « revisions » notamment) et pourrait effacer ce que le test y change
	await page.goto('/prieres');
	await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 60_000 });
	expect(await base<number>(page, LIVRES)).toBe(pieces.length);
	const ids = pieces.map((p) => p.id);
	const presents = await base<number>(
		page,
		`const s = db.transaction('textes').objectStore('textes'); let n = 0; for (const id of arg) if (await req(s.get(id))) n++; return n;`,
		ids
	);
	expect(presents).toBe(pieces.length);

	// l'utilisateur modifie l'un ; l'autre est altéré sans être « modifié » (date de départ) ; les deux révisions sont
	// ramenées en arrière pour qu'elles soient appliquées de nouveau au lancement suivant
	await base(
		page,
		`const t = db.transaction(['textes', 'meta'], 'readwrite');
		const textes = t.objectStore('textes'), meta = t.objectStore('meta');
		const a = await req(textes.get(arg.touche)); a.corps = 'Ma version.'; a.modifieLe = new Date().toISOString(); await req(textes.put(a));
		const b = await req(textes.get(arg.intact)); b.corps = 'Altéré.'; await req(textes.put(b));
		const r = await req(meta.get('revisions')); r.valeur[arg.touche] = 1; r.valeur[arg.intact] = 1; await req(meta.put(r));`,
		{ touche: touche.id, intact: intact.id }
	);
	await page.reload();
	await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 60_000 });
	const lireCorps = (id: string) =>
		base<string>(page, `return (await req(db.transaction('textes').objectStore('textes').get(arg))).corps;`, id);
	expect(await lireCorps(intact.id)).toBe(intact.corps);
	expect(await lireCorps(touche.id)).toBe('Ma version.');
	// rien n'a été livré deux fois
	expect(await base<number>(page, LIVRES)).toBe(pieces.length);
});
