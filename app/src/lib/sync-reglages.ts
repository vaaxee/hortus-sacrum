/**
 * Ce que l'app garde hors des tables : clés de `meta` (IndexedDB) et de `localStorage`. Chaque clé est rangée ici, soit
 * avec les réglages de l'utilisateur (collection « reglages » du compte), soit avec ce qui ne vaut que pour l'appareil ;
 * le test sync-reglages.test.ts refuse une clé oubliée.
 */

/** Clés de `meta` gardées dans le compte (document « meta:<clé> »). `rappels` : sans `actif`, propre à l'appareil. */
export const META_DU_COMPTE = [
	'rappels',
	'couronnes-vues',
	'communion-intentions',
	/** Lignes d'anciennes notes qu'on ne veut plus voir proposées (intentions.ts). */
	'intentions-ecartees',
	'recueils-masques',
	'marque-somme',
	/** Marque-pages de la grande bibliothèque (livres.ts) : réunis livre par livre, le plus récent l'emporte. */
	'marque-livres',
	'passage-livre',
	'programme-v1',
	/** « Vos réponses » (reponses.ts) : réunies réponse par réponse, la plus récente l'emporte. */
	'profil-reponses',
	/** « Mon jardin » (jardin.ts) : réuni de la même façon, geste par geste. */
	'jardin',
	'liste-v1-archive'
] as const;
/** Listes : à la première connexion, celles de l'appareil et du compte se réunissent. */
export const META_LISTES: readonly string[] = ['couronnes-vues', 'communion-intentions', 'intentions-ecartees', 'recueils-masques'];

/** Suivi des livraisons (seed.ts, roues.ts) : dit ce que cette base-ci a reçu, donc propre à l'appareil. */
export const META_LIVRAISON = [
	'amorce',
	'sources',
	'revisions',
	'sources-rangs',
	'sources-entieres',
	'roues',
	'roues-champs',
	'roues-litanies',
	'devotions-textes',
	'dimensions-etiquettes',
	'pages-composees-retirees',
	'doublons-liguori1841-retires',
	'profil-rappels',
	'roue-chapelets-retiree',
	'plan-dates-2026-12-28'
] as const;
/**
 * Identité de l'appareil, abonnement aux notifications, état de la synchronisation ; date de naissance et exercice en heures
 * de la récollection (recollection-heures.ts) : personnels, ils ne quittent pas l'appareil.
 */
export const META_APPAREIL = ['appareil', 'rappels-etat', 'rappels-propose', 'recollection-naissance', 'recollection-heures'] as const;
/** Propre à une personne : ôté quand un autre compte s'ouvre sur l'appareil (sync.ts). */
export const META_PERSONNE: readonly string[] = ['recollection-naissance', 'recollection-heures'];
export const propreALAppareil = (cle: string): boolean => (META_APPAREIL as readonly string[]).includes(cle) || cle.startsWith('sync-');

/** Clés de `localStorage` gardées dans le compte (document « local:<clé> »), avec ce que vaut leur absence. */
export const LOCAL_DU_COMPTE: Record<string, string | null> = {
	'hs-theme': 'auto',
	/** Clair ou sombre selon l'heure (theme-heure.ts) : allumée d'office, sombre à 17 h, clair à 7 h. */
	'hs-theme-heure': 'oui',
	'hs-theme-soir': '17:00',
	'hs-theme-matin': '07:00',
	/** Instant du dernier thème choisi à la main : il vaut jusqu'à la bascule suivante, sur tous les appareils. */
	'hs-theme-choisi': null,
	'hs-da': 'latine',
	'hs-eglise': 'non',
	/** Habit des grandes fêtes (habits.ts) : allumé d'office. */
	'hs-habits': 'oui',
	/** Fêtes propres à la France par-dessus le calendrier universel (propre-de-france.ts) : allumées d'office. */
	'calendrier-france': 'oui',
	/** Siège apostolique tenu pour vacant : versets, litanies et communion s’y règlent (siege-vacant.ts) ; allumé d'office. */
	'siege-vacant': 'oui',
	/** Le samedi, une ligne d'Aujourd'hui vers la messe du lendemain (messe.ts) : éteinte d'office. */
	'messe-samedi': 'non',
	/** Sommaire de Hamon la veille au soir, bouquet spirituel à l'Angélus (oraison.ts) : éteints d'office. */
	'oraison-preparee': 'non',
	/** Une carte le jour où une couronne est reçue (couronnes.ts) : allumée d'office. */
	'couronnes-cartes': 'oui',
	'accueil-image': 'jour',
	'somme-latin': '0',
	'breviaire-francais': '1',
	'ecriture-latin': '0',
	'annee-vue': 'frise',
	'annee-couleur': 'temps',
	'chapelet-grains': null,
	'reprise-lecture': null,
	/** « Combien de temps chaque jour » (seuil.ts) : rang affiché d'habitude, quand le jour n'a pas son propre choix. */
	'seuil-habituel': null,
	/** Installation nouvelle, sans réponse : l'essentiel d'abord (seuil.ts). Ne se donne jamais à qui servait déjà (sync.ts). */
	'seuil-depart': null,
	/** Rangs affichés aujourd'hui : « AAAA-MM-JJ|rang » ; un par jour dans localStorage (`seuil:<date>`). */
	seuil: null
};
/** Clés de `localStorage` sans intérêt au-delà de l'appareil, ou trop intimes pour le quitter (intime.ts). */
export const LOCAL_APPAREIL = [
	'jour-leve',
	'jaculatoire-derniere',
	/** Jour de la dernière carte de couronne : une au plus par jour. */
	'couronne-carte',
	'invite-reponses',
	'hs-grandes-images',
	'langues-depliees',
	'sync-a-noter',
	'note-attente:',
	'marque-attente',
	'treves',
	'graces',
	'confession-notes',
	'confession-derniere',
	'intime-de-cote:',
	'intention-attente',
	'prieres-ouvertes',
	'prieres-favorites'
] as const;

/** Valeur actuelle d'un réglage local, ou ce que vaut son absence. */
export function lireLocal(cle: string, aujourdhui: string): string | null {
	try {
		if (cle === 'seuil') {
			const r = localStorage.getItem(`seuil:${aujourdhui}`);
			return r && `${aujourdhui}|${r}`;
		}
		return localStorage.getItem(cle) ?? LOCAL_DU_COMPTE[cle];
	} catch {
		return LOCAL_DU_COMPTE[cle];
	}
}

export function poserLocal(cle: string, valeur: string | null): void {
	try {
		if (cle === 'seuil') {
			const [date, rang] = (valeur ?? '').split('|');
			if (date && rang) localStorage.setItem(`seuil:${date}`, rang);
			else for (const k of Object.keys(localStorage).filter((x) => x.startsWith('seuil:'))) localStorage.removeItem(k);
		} else if (valeur === null || valeur === LOCAL_DU_COMPTE[cle]) localStorage.removeItem(cle);
		else localStorage.setItem(cle, valeur);
	} catch {
		/* stockage indisponible */
	}
}
