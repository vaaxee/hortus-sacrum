/**
 * La prière au saint du jour telle qu'elle s'affiche (Martyrologe d'Aujourd'hui et page /saint) : la prière de sainte
 * Gertrude et l'oraison de la messe du saint, fondues en une seule (demande de l'utilisateur du 26 déc. 2026). Composée à
 * l'affichage : les textes livrés restent entiers. Oraison en français (Hugueny ; feuillet de Bruges les 22 et 26 avril), en latin à la même place s'il manque.
 */
import { avecLeNom, fondre } from './gertrude.ts';
import { oraisonEnFrancais, type OraisonsFr } from './office/oraisons-fr.ts';
import type { Texte } from './types.ts';

export interface PriereComposee {
	titre: string;
	corps: string;
	/** L'oraison latine, à déplier ; null quand elle est déjà dans la prière, ou qu'il n'y en a pas. */
	latin: string | null;
	/** L'oraison est dans la prière (en français ou en latin). */
	oraison: 'fr' | 'la' | null;
	/** La prière de sainte Gertrude, pour sa source et son lien. */
	gertrude: Texte | null;
	/** Où l'oraison est imprimée en français ; traducteur nommé s'il est connu. */
	francais: {
		traducteur?: string;
		ouvrage: string;
		edition: string;
		volume: string;
		page: string;
		url: string;
		nom?: string;
		accord?: string;
	} | null;
}

export function composerPriere(
	gertrude: Texte | null | undefined,
	nom: string,
	latin: string | null,
	francais: OraisonsFr | null
): PriereComposee | null {
	const f = latin && francais ? oraisonEnFrancais(francais, latin) : null;
	const texte = f?.corps ?? latin;
	if (!gertrude && !texte) return null;
	const priere = gertrude ? avecLeNom(gertrude.corps, nom) : '';
	const volume = f && francais!.source.volumes[f.source];
	return {
		titre: gertrude?.titre ?? 'Oraison de la messe',
		corps: gertrude ? (texte ? fondre(priere, texte) : priere) : f ? `${f.corps} Ainsi soit-il.` : texte!,
		latin: f ? latin : null,
		oraison: f ? 'fr' : latin ? 'la' : null,
		gertrude: gertrude ?? null,
		francais:
			f && volume
				? {
						...(volume.ouvrage
							? { ouvrage: volume.ouvrage, edition: volume.edition! }
							: {
									traducteur: 'P. Hugueny, O. P.',
									ouvrage: 'Le Bréviaire romain, textes latins et français',
									edition: 'Paris, Labergerie, 1934'
								}),
						volume: volume.titre,
						page: f.page,
						url: volume.url,
						...(f.nom && { nom: f.nom }),
						...(f.accord && { accord: f.accord })
					}
				: null
	};
}
