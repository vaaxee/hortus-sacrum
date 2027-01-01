/**
 * Ce qu'écrivent les cases de « Choisir mes prières » (choix.ts), à la première ouverture et au Profil : le seuil habituel,
 * des réponses `choix:*`, et rien d'autre. Le compte et les rappels déjà préparés suivent.
 */
import { basculer, cleDuChoix, ECARTES, estUnChoix, rangDuNiveau, type Choix, type Niveau } from './choix.ts';
import { db } from './db.ts';
import { iso } from './calendrier.ts';
import { chargerProgramme } from './programme/charger.ts';
import { duDepart, lireReponses, repondreTout, reponsesDu } from './reponses.ts';
import { poserSeuilHabituel, seuilSansChoixDuJour } from './seuil.ts';
import { suiteDesReponses } from './vos-reponses.ts';

const GARDEES = ['prog:petite-couronne', 'prog:couronne-angelique', 'prog:brigitte'];

/** Un geste après l'autre : deux cases touchées vite ne se lisent pas l'une l'autre à moitié écrites. */
let file: Promise<unknown> = Promise.resolve();
function aLaSuite(faire: () => Promise<void>): Promise<void> {
	const suite = file.then(faire);
	file = suite.catch(() => {});
	return suite;
}

/** Le temps de chaque jour : ses cases remplacent celles d'avant. Les réglages faits à la main restent. */
export const choisirNiveau = (n: Niveau): Promise<void> =>
	aLaSuite(async () => {
		const p = await lireReponses();
		const avant = Object.keys(p?.reponses ?? {}).filter(estUnChoix);
		poserSeuilHabituel(rangDuNiveau(n));
		await repondreTout({ ...Object.fromEntries(avant.map((k) => [k, null])), ...ECARTES[n] });
		// « l'essentiel et ce que je choisis » (avant janvier 2027) gardait ces lignes par leur rang : les cases le disent désormais
		for (const r of await db.programme.bulkGet(GARDEES)) if (r?.rang === 'praecipua') await oublier(r.id, ['rang']);
		await suiteDesReponses();
	});

export const cocher = (c: Choix, oui: boolean): Promise<void> =>
	aLaSuite(async () => {
		const programme = await chargerProgramme();
		if (!programme) return;
		const reponses = reponsesDu(await lireReponses(), iso(new Date()));
		const depart = duDepart();
		const etat = { programme, reglages: await db.programme.toArray(), reponses: { ...depart, ...reponses }, seuil: seuilSansChoixDuJour() };
		const { reponse, aOublier } = basculer(c, oui, etat, depart);
		for (const r of aOublier) await oublier(r.id, ['actif', 'rang']);
		await repondreTout({ [cleDuChoix(c.id)]: reponse });
		await suiteDesReponses();
	});

/** Retire des champs d'un réglage ; devenu vide, il disparaît. */
async function oublier(id: string, champs: ('actif' | 'rang')[]) {
	const r = await db.programme.get(id);
	if (!r) return;
	const reste = Object.fromEntries(Object.entries(r).filter(([k, v]) => v !== undefined && !champs.includes(k as 'actif'))) as typeof r;
	if (Object.keys(reste).some((k) => k !== 'id' && k !== 'modifieLe'))
		await db.programme.put({ ...reste, modifieLe: new Date().toISOString() });
	else await db.programme.delete(id);
}
