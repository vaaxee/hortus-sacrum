import { expect, it } from 'vitest';
import sources from '../../../data/prieres/sources.json' with { type: 'json' };
import { paragraphes } from './regard.ts';
import { PRIERE_EN_FAMILLE, reperes } from './reperes.ts';

const corps = sources.pieces.find((p) => p.id === PRIERE_EN_FAMILLE)!.corps;

it('le lecteur et tous, là où la voix change, selon la rubrique du livre', () => {
	const p = paragraphes(corps);
	const suite = [...reperes(PRIERE_EN_FAMILLE, p)].map(([k, v]) => `${v} : ${p[k].replaceAll('*', '').slice(0, 26)}`);
	expect(suite).toMatchInlineSnapshot(`
		[
		  "Le lecteur : Veni sancte Spiritus,",
		  "Tous : Reple tuorum corda fideliu",
		  "Le lecteur : Emitte spiritum tuum et cr",
		  "Tous : Et renovabis faciem terræ ",
		  "Le lecteur : Oremus. Deus, qui corda fi",
		  "Le lecteur : Souvenons-nous que nous so",
		  "Le lecteur : Adorons Dieu et le remerci",
		  "Tous : O grand Dieu, je vous ador",
		  "Le lecteur : Adorons Jésus-Christ comme",
		  "Tous : O mon Seigneur Jésus, je v",
		  "Le lecteur : Examinons-nous pour reconn",
		  "Le lecteur : Demandons à Dieu la contri",
		  "Tous : O mon Dieu, je désire main",
		  "Le lecteur : Tâchons de produire un act",
		  "Tous : O mon Dieu, je vous demand",
		  "Le lecteur : Offrons-nous à la très sai",
		  "Tous : O Vierge sainte, Mère de m",
		  "Le lecteur : Offrons le repos que nous ",
		  "Tous : O mon Jésus, je vous offre",
		  "Le lecteur : Disons le Pater et l'Ave M",
		  "Le lecteur : Deus ineffabilis misericor",
		  "Le lecteur : ℣. Ora pro nobis, beatissi",
		  "Tous : ℟. Ut digni efficiamur pro",
		  "Le lecteur : Sanctissimæ Genitricis tuæ",
		  "Le lecteur : En se couchant, il faut fa",
		  "Tous : « Pater, in manus tuas com",
		  "Le lecteur : Les dernières paroles que ",
		  "Tous : Jesus Maria !",
		  "Le lecteur : Enfin, souvenons-nous qu'i",
		  "Tous : O Jésus, ô Marie Mère de J",
		]
	`);
});

it('aucune autre prière n’est marquée', () => {
	expect(reperes('eudes1906:exercice-du-matin', paragraphes(corps)).size).toBe(0);
});
