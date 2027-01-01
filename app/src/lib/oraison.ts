/**
 * L'oraison à ses heures, les jours où Hamon est le livre du jour : le sommaire du lendemain à la fin de la prière du soir,
 * le bouquet spirituel du jour à l'Angélus. Les mots sont ceux du livre, sans rien d'ajouté ; rien n'est coché ni compté.
 */
import { anneeLiturgique, iso, jourDu } from './calendrier.ts';
import { chargerRecueil, choisirAvecMois, recueilDuMois, moisDuLivre, type EntreeRecueil, type Recueil } from './meditations.ts';
import { avecSurcharges, recueilDuMoisPerso, recueilsMasques, recueilsPerso, toutesLesMeditations } from './recueils-perso.ts';

const CLE = 'oraison-preparee';
/** L'oraison à la prière du soir et à l'Angélus : seulement si on l'a demandé (case au bas de la page Méditation). */
export function oraisonPreparee(): boolean {
	try {
		return localStorage.getItem(CLE) === 'oui';
	} catch {
		return false;
	}
}
export function reglerOraisonPreparee(oui: boolean): void {
	try {
		if (oui) localStorage.setItem(CLE, 'oui');
		else localStorage.removeItem(CLE);
	} catch {
		/* stockage indisponible */
	}
}

export const lendemainDe = (date: string) => iso(new Date(new Date(date + 'T12:00:00').getTime() + 864e5));

/** La phrase du bouquet spirituel, jusqu'à la fin du sommaire ; le sommaire entier quand le livre n'en nomme pas. */
export function bouquetDe(sommaire: string): string {
	const k = sommaire.search(/bouquet/);
	if (k < 0) return sommaire;
	const debuts = [0, ...[...sommaire.slice(0, k).matchAll(/(?:[.!?»]|—)\s+(?=[«A-ZÀÉÈÊÔ])/g)].map((m) => m.index + m[0].length)];
	let n = debuts.length - 1;
	// « Ces paroles nous serviront de bouquet » : les paroles sont dans la phrase d'avant
	while (n > 0 && /^(Ce|Cet|Cette|Ces|Les trois mots)\s/.test(sommaire.slice(debuts[n]))) n--;
	return sommaire.slice(debuts[n]);
}

/**
 * La méditation de Hamon qui ouvre la page Méditation ce jour-là ; null si un autre livre y passe d'abord, ou s'il est masqué.
 * Les titres viennent des tables des livres, légères ; `lire` va chercher le livre entier, au toucher.
 */
export async function oraisonDeHamon(date: string): Promise<{ titre: string; lire: () => Promise<EntreeRecueil | null> } | null> {
	const an = Number(date.slice(0, 4));
	const [jour, avant, apres, perso, meds, masques] = await Promise.all([
		jourDu(date),
		anneeLiturgique(an - 1),
		anneeLiturgique(an),
		recueilsPerso(),
		toutesLesMeditations(),
		recueilsMasques()
	]);
	const table = async (id: string | null): Promise<Recueil | null> => {
		if (!id || masques.includes(id)) return null;
		const r = await chargerRecueil(`index/${id}`);
		return r && { ...r, id };
	};
	// un recueil de l'utilisateur affecté au mois passe devant : la page Méditation l'ouvre d'abord
	if (recueilDuMoisPerso(perso, Number(date.slice(5, 7)))) return null;
	const remplace = recueilDuMoisPerso(perso, moisDuLivre(date));
	const [hamon, chaignon, mois] = await Promise.all([
		table('hamon'),
		table('chaignon'),
		table(remplace ? null : (recueilDuMois(date) ?? null))
	]);
	if (!hamon) return null;
	const annee = [avant, apres].find((a) => a?.some((x) => x.date === date)) ?? [];
	const premier = choisirAvecMois(date, jour, annee, hamon, chaignon, mois)[0];
	if (premier?.recueil !== hamon) return null;
	const rang = hamon.entrees.indexOf(premier.entree);
	return {
		titre: premier.entree.titre,
		lire: async () => {
			const livre = await chargerRecueil('hamon');
			return (livre && avecSurcharges(livre, meds).entrees[rang]) ?? null;
		}
	};
}
